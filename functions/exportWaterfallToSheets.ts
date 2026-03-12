// WHAT: Exports waterfall tier data and revenue summary to a Google Sheet
// WHY: Gives filmmaker a live spreadsheet view of financial obligations and recoupment
//      Uses the authorized Google Sheets OAuth connector — no manual export needed
// AUTH: Admin only
// SDK: @base44/sdk@0.8.20

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.20';

Deno.serve(async (req) => {
    try {
        // WHAT: Verify admin authentication before touching financial data
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();
        if (!user || user.role !== 'admin') {
            return Response.json({ error: 'Unauthorized: Admin access required' }, { status: 401 });
        }

        // WHAT: Get Google Sheets OAuth access token from the authorized connector
        // WHY: The token allows us to write to Google Sheets on behalf of the authorized account
        const { accessToken } = await base44.asServiceRole.connectors.getConnection('googlesheets');

        // WHAT: Pull film title from SiteSettings — template must never hardcode film names
        let filmTitle = 'Film';
        try {
            const titleSettings = await base44.asServiceRole.entities.SiteSettings.filter({ setting_key: 'film_title' });
            if (titleSettings.length > 0) filmTitle = titleSettings[0].value;
        } catch { /* fallback */ }

        // WHAT: Fetch waterfall tiers in priority order
        const tiers = await base44.asServiceRole.entities.WaterfallTier.list('tier_order');

        // WHAT: Fetch revenue analytics for the summary row
        let totalRevenue = 0;
        try {
            const rev = await base44.functions.invoke('getRevenueAnalytics');
            totalRevenue = rev.data?.totalRevenue || rev.data?.summary?.totalRevenue || 0;
        } catch { /* fallback to 0 */ }

        const exportDate = new Date().toISOString().split('T')[0];
        const spreadsheetTitle = `${filmTitle} — Waterfall & Revenue`;

        // WHAT: Create a new Google Spreadsheet for this film
        // WHY: drive.file scope only allows access to files we create — this is the correct pattern
        const createRes = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                properties: { title: spreadsheetTitle },
                sheets: [{ properties: { title: 'Waterfall Tiers' } }]
            })
        });

        if (!createRes.ok) {
            const err = await createRes.text();
            return Response.json({ error: 'Failed to create spreadsheet', details: err }, { status: 500 });
        }

        const spreadsheet = await createRes.json();
        const spreadsheetId = spreadsheet.spreadsheetId;
        const spreadsheetUrl = `https://docs.google.com/spreadsheets/d/${spreadsheetId}`;

        // WHAT: Build the rows to write — header + summary + tier data
        const rows = [
            [`${filmTitle} — Waterfall & Revenue Report`],
            [`Export Date: ${exportDate}`, `Total Revenue: $${totalRevenue.toFixed(2)}`],
            [],
            ['Priority', 'Tier Name', 'Type', 'Total Obligation', 'Amount Paid', 'Remaining', '% Share', 'Recipient', 'Email', 'Recouped?']
        ];

        for (const tier of tiers) {
            const remaining = (tier.total_amount || 0) - (tier.amount_paid || 0);
            rows.push([
                tier.tier_order,
                tier.tier_name,
                tier.tier_type,
                tier.total_amount || 0,
                tier.amount_paid || 0,
                remaining,
                tier.percentage_share || '',
                tier.recipient_name || '',
                tier.recipient_email || '',
                tier.is_recouped ? 'Yes' : 'No'
            ]);
        }

        // WHAT: Write all rows to the spreadsheet in one API call
        const writeRes = await fetch(
            `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/Waterfall Tiers!A1:append?valueInputOption=USER_ENTERED`,
            {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${accessToken}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ values: rows })
            }
        );

        if (!writeRes.ok) {
            const err = await writeRes.text();
            return Response.json({ error: 'Failed to write data to spreadsheet', details: err }, { status: 500 });
        }

        // WHAT: Automatically share the sheet with the filmmaker's email (reader + copy access)
        // WHY: The sheet is owned by the BLOXoffice Google account (whoever authorized the connector).
        //      We give the filmmaker read-only access so they can view and copy but not alter the master.
        //      The filmmaker_email SiteSettings key is the only config change needed per filmmaker deployment.
        let sharedWith = null;
        try {
            const emailSetting = await base44.asServiceRole.entities.SiteSettings.filter({ setting_key: 'filmmaker_email' });
            const filmmakerEmail = emailSetting.length > 0 ? emailSetting[0].value : null;

            if (filmmakerEmail) {
                // WHAT: Use the Drive API to add a reader permission for the filmmaker's email
                // WHY: drive.file scope (already authorized) grants permission management on files we created
                const shareRes = await fetch(`https://www.googleapis.com/drive/v3/files/${spreadsheetId}/permissions`, {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${accessToken}`,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        role: 'reader',       // WHAT: Read-only — filmmaker cannot edit the master sheet
                        type: 'user',
                        emailAddress: filmmakerEmail,
                        // WHAT: sendNotificationEmail = true so filmmaker gets a Google Drive share email
                        sendNotificationEmail: true
                    })
                });
                if (shareRes.ok) sharedWith = filmmakerEmail;
            }
        } catch { /* non-fatal — sheet was still created successfully */ }

        return Response.json({
            success: true,
            spreadsheet_url: spreadsheetUrl,
            spreadsheet_id: spreadsheetId,
            rows_written: rows.length,
            shared_with: sharedWith,
            message: sharedWith
                ? `Waterfall data exported and shared with ${sharedWith}`
                : 'Waterfall data exported to Google Sheets successfully'
        });

    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});