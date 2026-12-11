// WHAT: Attempts to fetch individual transaction records from BLOXoffice and
//       create local Transaction entity records for revenue tracking
// WHY: The BLOXoffice primary checkout flow does not create a local Transaction
//      record. This function bridges that gap by pulling data from BLOXoffice.
//      If BLOXoffice does not support individual transaction endpoints yet,
//      it returns a clear message explaining the limitation.
// AUTH: Admin only — accesses financial transaction data
// SDK: @base44/sdk@0.8.20
// Last verified: March 2026

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.20';

// WHAT: Revenue split constants for local tracking
// WHY: Makes the sacred 90/10 rule visible and easy to locate
// 🔒 SACRED: Do not change these values without explicit owner approval
const FILMMAKER_REVENUE_SHARE = 0.90;
const PLATFORM_REVENUE_SHARE = 0.10;

Deno.serve(async (req) => {
  try {
    // WHAT: Authenticate and verify admin role
    // WHY: Only admins can trigger transaction sync — accesses financial data
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Unauthorized: Admin access required' }, { status: 401 });
    }

    // WHAT: Get environment-appropriate API key from SiteSettings
    // WHY: Allows filmmaker to toggle between test and live BLOXoffice environments
    const settings = await base44.asServiceRole.entities.SiteSettings.filter({
      setting_key: 'bloxoffice_environment'
    });
    const env = settings && settings.length > 0 ? settings[0].value : 'test';
    const apiKey = env === 'live'
      ? Deno.env.get('BLOXOFFICE_API_KEY')
      : Deno.env.get('BLOXOFFICE_TEST_API_KEY');

    if (!apiKey) {
      return Response.json({ 
        error: 'BLOXoffice API key not configured for current environment' 
      }, { status: 500 });
    }

    // WHAT: Attempt to fetch individual transactions from BLOXoffice
    // WHY: As of March 2026, getFilmmakerAnalytics returns aggregate data only.
    //      This step tests whether BLOXoffice has an individual transaction endpoint.
    //      If they do not, we return a clear message and skip gracefully.
    let bloxofficeTransactions = [];
    let bloxofficeSupportsLineItems = false;

    try {
      const response = await fetch(
        'https://bloxoffice.net/functions/getFilmmakerTransactions',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`
          },
          body: JSON.stringify({ include_line_items: true })
        }
      );

      if (response.ok) {
        // WHAT: Try parsing — BLOXoffice may return text/plain for valid JSON
        const bodyText = await response.text();
        let data;
        try {
          data = JSON.parse(bodyText);
        } catch {
          data = {};
        }

        if (data.transactions && Array.isArray(data.transactions)) {
          bloxofficeTransactions = data.transactions;
          bloxofficeSupportsLineItems = true;
        }
      }
    } catch (err) {
      // WHAT: BLOXoffice does not support this endpoint yet — this is expected
      // WHY: We handle the fallback below instead of crashing
      console.log('BLOXoffice individual transaction endpoint not available:', err.message);
    }

    // WHAT: If BLOXoffice returned line items, sync them to local Transaction entity
    // WHY: Ensures distributeRevenue has complete data for waterfall attribution
    let created = 0;
    let skipped = 0;
    let errors = [];

    if (bloxofficeSupportsLineItems && bloxofficeTransactions.length > 0) {
      // WHAT: Get all existing transaction_ids to avoid duplicates
      // WHY: Idempotency — running this function twice must not create duplicate records
      const existing = await base44.asServiceRole.entities.Transaction.list();
      const existingIds = new Set(existing.map(t => t.transaction_id));

      for (const tx of bloxofficeTransactions) {
        const txId = tx.id || tx.transaction_id;

        // WHAT: Skip if we already have this transaction locally
        // WHY: Prevents duplicate records when sync is run multiple times
        if (existingIds.has(txId)) {
          skipped++;
          continue;
        }

        try {
          const grossAmount = tx.amount ?? tx.gross_amount ?? 0;
          await base44.asServiceRole.entities.Transaction.create({
            transaction_id: txId,
            source: 'bloxoffice_primary',
            transaction_date: tx.date || tx.created_at || new Date().toISOString(),
            gross_amount: grossAmount,
            filmmaker_share: grossAmount * FILMMAKER_REVENUE_SHARE,
            bloxoffice_share: grossAmount * PLATFORM_REVENUE_SHARE,
            ticket_type: tx.ticket_type || 'unknown',
            buyer_email: tx.buyer_email || tx.customer_email || '',
            stripe_session_id: tx.stripe_session_id || null,
            bloxoffice_ticket_code: tx.ticket_code || tx.access_code || null,
            is_distributed: false,
            notes: 'Synced from BLOXoffice API'
          });
          created++;
        } catch (err) {
          errors.push(`Failed to create transaction ${txId}: ${err.message}`);
        }
      }
    }

    // WHAT: Return result with clear status message
    // WHY: The response tells the admin exactly what happened and what to do next
    return Response.json({
      success: true,
      bloxoffice_line_items_available: bloxofficeSupportsLineItems,
      transactions_created: created,
      transactions_skipped: skipped,
      errors: errors,
      message: bloxofficeSupportsLineItems
        ? `Sync complete. Created ${created} new transactions, skipped ${skipped} already recorded.`
        : 'BLOXoffice does not currently provide individual transaction records. ' +
          'Local Transaction records are populated from Stripe webhook events only. ' +
          'Contact BLOXoffice to request a line-item transaction endpoint.',
      next_action: bloxofficeSupportsLineItems
        ? 'Review created transactions in the Transaction admin panel.'
        : 'Future transactions will be recorded automatically via syncStripeWebhook. ' +
          'Historical BLOXoffice primary transactions cannot be backfilled until ' +
          'BLOXoffice provides an individual transaction API endpoint.'
    });

  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});