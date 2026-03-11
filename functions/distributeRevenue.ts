// WHAT: Attributes filmmaker revenue from completed transactions against
//       waterfall tiers in priority order. Creates audit trail in RevenueDistributionLog.
// WHY: This is the core of the automated revenue distribution system.
//      It processes undistributed Transaction records and tracks where every
//      dollar of filmmaker revenue goes (expenses, investors, profit shares).
// ⚠️ TRACKING ONLY: This function NEVER initiates payments or moves money.
//    Actual payouts are handled by BLOXoffice via Stripe Connect.
// AUTH: Admin only
// SDK: @base44/sdk@0.8.20
// Last verified: March 2026

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.20';

// WHAT: Revenue split constants — NEVER change without explicit owner approval
// WHY: These match the BLOXoffice platform revenue split for filmmaker sites
// 🔒 SACRED: 90% of gross goes to filmmaker, 10% goes to BLOXoffice
const FILMMAKER_REVENUE_SHARE = 0.90;
const PLATFORM_REVENUE_SHARE = 0.10;

Deno.serve(async (req) => {
  try {
    // WHAT: Verify admin authentication
    // WHY: Only admins can trigger revenue distribution — touches financial data
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Unauthorized: Admin access required' }, { status: 401 });
    }

    // WHAT: Fetch all undistributed transactions
    // WHY: is_distributed: false means this transaction has not yet been
    //      attributed to the waterfall tiers — this is the idempotency lock
    const undistributedTransactions = await base44.asServiceRole
      .entities.Transaction.filter({ is_distributed: false });

    if (!undistributedTransactions || undistributedTransactions.length === 0) {
      return Response.json({
        success: true,
        message: 'No undistributed transactions found. All revenue is current.',
        transactions_processed: 0,
        total_attributed: 0,
        newly_recouped_tiers: [],
        errors: []
      });
    }

    // WHAT: Fetch waterfall tiers sorted by priority
    // WHY: Lower tier_order number = higher priority = gets funded first
    //      Example: tier_order 1 = expenses, 2 = investors, 3 = profit share
    const waterfallTiers = await base44.asServiceRole
      .entities.WaterfallTier.list('tier_order');

    // WHAT: Filter to only non-recouped tiers (still need funding)
    // WHY: Fully recouped tiers should not receive additional attribution
    const tiersInOrder = waterfallTiers.filter(t => !t.is_recouped);

    // WHAT: Process each transaction against the waterfall
    let transactionsProcessed = 0;
    let totalAttributed = 0;
    let newlyRecoupedTiers = [];
    let errors = [];

    for (const transaction of undistributedTransactions) {
      try {
        // WHAT: Calculate how much of this transaction belongs to the filmmaker
        // WHY: The other 10% went to BLOXoffice already via Stripe
        const filmmakerShare = transaction.filmmaker_share 
          || (transaction.gross_amount * FILMMAKER_REVENUE_SHARE);
        let remainingToAttribute = filmmakerShare;

        // WHAT: Attribute against tiers in priority order
        // WHY: Until the filmmaker share for this transaction is fully allocated
        for (const tier of tiersInOrder) {
          if (remainingToAttribute <= 0) break;

          let amountToAttribute;
          let isNowRecouped;
          let newAmountPaid;

          // WHAT: Handle profit_share tiers differently from capped tiers
          // WHY: Profit share tiers have no total_amount cap — they receive
          //      a percentage of the filmmaker share indefinitely. Capped tiers
          //      (deferred, investor, expense) have a total_amount and can be recouped.
          if (tier.tier_type === 'profit_share' && !tier.total_amount) {
            // WHAT: Calculate percentage-based attribution
            // WHY: This tier gets its percentage_share of the filmmaker share
            //      from every transaction, forever (never recouped)
            const pctShare = (tier.percentage_share || 0) / 100;
            amountToAttribute = filmmakerShare * pctShare;
            newAmountPaid = (tier.amount_paid || 0) + amountToAttribute;
            isNowRecouped = false; // Profit share tiers never fully recoup
            // NOTE: remainingToAttribute is NOT reduced for percentage-based tiers
            //       because multiple profit share tiers can each take their percentage
          } else {
            // WHAT: Capped tier — attribute up to the remaining obligation
            const tierRemaining = (tier.total_amount || 0) - (tier.amount_paid || 0);
            if (tierRemaining <= 0) continue;

            // WHAT: Attribute the smaller of: remaining transaction amount or tier need
            amountToAttribute = Math.min(remainingToAttribute, tierRemaining);
            newAmountPaid = (tier.amount_paid || 0) + amountToAttribute;
            isNowRecouped = newAmountPaid >= (tier.total_amount || 0);

            // WHAT: Reduce remaining amount only for capped tiers
            // WHY: Once a capped tier takes its share, that money is spoken for.
            //      Profit share tiers do not reduce the pool — they take from the gross.
            remainingToAttribute -= amountToAttribute;
          }

          await base44.asServiceRole.entities.WaterfallTier.update(
            tier.id,
            {
              amount_paid: newAmountPaid,
              is_recouped: isNowRecouped
            }
          );

          // WHAT: Create permanent audit record in RevenueDistributionLog
          // WHY: This creates an immutable history of where every dollar went.
          //      Denormalized fields (tier_name, tier_order) preserve the snapshot
          //      at time of distribution, even if the tier is later renamed.
          await base44.asServiceRole.entities.RevenueDistributionLog.create({
            transaction_id: transaction.transaction_id,
            transaction_date: transaction.transaction_date,
            gross_amount: transaction.gross_amount,
            filmmaker_share: filmmakerShare,
            tier_id: tier.id,
            tier_name: tier.tier_name,
            tier_order: tier.tier_order,
            amount_attributed: amountToAttribute,
            notes: `Auto-distributed on ${new Date().toISOString()}`
          });

          // WHAT: Track newly recouped tiers for admin notification
          if (isNowRecouped && !tier.is_recouped) {
            newlyRecoupedTiers.push(tier.tier_name);
          }

          totalAttributed += amountToAttribute;

          // WHAT: Update local tier object so subsequent transactions in this
          //       batch see the updated amount_paid, not the stale fetched value
          tier.amount_paid = newAmountPaid;
          tier.is_recouped = isNowRecouped;
        }

        // WHAT: Mark transaction as distributed — this is the idempotency lock
        // WHY: Once set to true, this transaction will never be processed again,
        //      even if distributeRevenue is run multiple times
        await base44.asServiceRole.entities.Transaction.update(
          transaction.id,
          { is_distributed: true }
        );

        transactionsProcessed++;

      } catch (err) {
        // WHAT: Log the error but continue processing other transactions
        // WHY: One failure should not block the rest
        errors.push({
          transaction_id: transaction.transaction_id,
          error: err.message
        });
      }
    }

    // WHAT: Return comprehensive result for the admin UI
    return Response.json({
      success: true,
      transactions_processed: transactionsProcessed,
      total_attributed: parseFloat(totalAttributed.toFixed(2)),
      newly_recouped_tiers: newlyRecoupedTiers,
      errors: errors,
      message: `Processed ${transactionsProcessed} transactions. ` +
               `$${totalAttributed.toFixed(2)} attributed to waterfall tiers.` +
               (newlyRecoupedTiers.length > 0
                 ? ` Newly recouped: ${newlyRecoupedTiers.join(', ')}.`
                 : '')
    });

  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});