// WHAT: Formats waterfall tier data for Google Sheets export
// WHY: Gives filmmaker a spreadsheet view of financial obligations and recoupment
// STATUS: ⚠️ PARTIAL — Returns formatted data but Google Sheets OAuth not yet authorized
// AUTH: Admin only

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.20';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        
        const user = await base44.auth.me();
        if (!user || user.role !== 'admin') {
            return Response.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Get waterfall tiers
        const tiers = await base44.entities.WaterfallTier.list('tier_order');
        
        // Get revenue data
        let totalRevenue = 0;
        try {
            const revenueResponse = await base44.functions.invoke('getRevenueAnalytics');
            totalRevenue = revenueResponse.data?.totalRevenue || 0;
        } catch (error) {
            console.error('Error fetching revenue:', error);
        }

        // Prepare data for Google Sheets export
        // WHAT: Pull film title from SiteSettings instead of hardcoding
        // WHY: Template must work for any filmmaker — no film-specific strings in backend
        let filmTitle = 'Film';
        try {
            const titleSettings = await base44.asServiceRole.entities.SiteSettings.filter({ setting_key: 'film_title' });
            if (titleSettings.length > 0) filmTitle = titleSettings[0].value;
        } catch { /* fallback to 'Film' */ }

        const sheetData = {
            summary: {
                film_title: filmTitle,
                total_revenue: totalRevenue,
                total_obligations: tiers.reduce((sum, t) => sum + (t.total_amount || 0), 0),
                total_paid: tiers.reduce((sum, t) => sum + (t.amount_paid || 0), 0),
                export_date: new Date().toISOString()
            },
            tiers: tiers.map(tier => ({
                priority: tier.tier_order,
                name: tier.tier_name,
                type: tier.tier_type,
                total_obligation: tier.total_amount || 0,
                amount_paid: tier.amount_paid || 0,
                remaining: (tier.total_amount || 0) - (tier.amount_paid || 0),
                percentage_share: tier.percentage_share || '',
                recipient: tier.recipient_name || '',
                email: tier.recipient_email || '',
                is_recouped: tier.is_recouped ? 'Yes' : 'No'
            }))
        };

        // TODO: This requires Google Sheets OAuth connector
        // For now, return the formatted data that can be manually imported
        return Response.json({
            success: true,
            message: 'Data formatted for Google Sheets export',
            data: sheetData,
            instructions: 'Google Sheets integration requires OAuth authorization. Data is available for manual import.'
        });
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});