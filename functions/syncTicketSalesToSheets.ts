// WHAT: Exports all ticket sale Transaction records to a Google Sheet
// WHY: Gives filmmaker a complete log of every ticket sold — by type, source, amount,
//      buyer email, and Stripe/BLOXoffice identifiers — for accounting and reporting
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

        // WHAT: Get Google Sheets OAuth access token
        const { accessToken } = await base44.asServiceRole.connectors.getConnection('googlesheets');

        // WHAT: Pull film title from SiteSettings — never hardcoded
        let filmTitle = 'Film';
        try {
            const s = await base44.asServiceRole.entities.SiteSettings.filter({ setting_key: 'film_title' });
            if (s.length > 0) filmTitle = s[0].value;
        } catch { /* fallback */ }

        // WHAT: Fetch all transaction records (tickets) sorted newest first
        const transactions = await base44.asServiceRole.entities.Transaction.list('-transaction_date');

        const exportDate = new Date().toISOString().split('T')[0];
        const spreadsheetTitle = `${filmTitle} — Ticket Sales Log`;

        // WHAT: Create a new Google Spreadsheet
        const createRes = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                properties: { title: spreadsheetTitle },
                sheets: [{ properties: { title: 'Ticket Sales' } }]
            })
        });

        if (!createRes.ok) {
            const err = await createRes.text();
            return Response.json({ error: 'Failed to create spreadsheet', details: err }, { status: 500 });
        }

        const spreadsheet = await createRes.json();
        const spreadsheetId = spreadsheet.spreadsheetId;
        const spreadsheetUrl = `https://docs.google.com/spreadsheets/d/${spreadsheetId}`;

        // WHAT: Calculate summary totals for the header section
        const totalGross = transactions.reduce((sum, t) => sum + (t.gross_amount || 0), 0);
        const totalFilmmakerShare = transactions.reduce((sum, t) => sum + (t.filmmaker_share || 0), 0);
        const totalBloxofficeShare = transactions.reduce((sum, t) => sum + (t.bloxoffice_share || 0), 0);

        // WHAT: Count tickets by type for summary
        const byType = {};
        for (const t of transactions) {
            const type = t.ticket_type || 'unknown';
            byType[type] = (byType[type] || 0) + 1;
        }
        const typeSummary = Object.entries(byType).map(([k, v]) => `${k}: ${v}`).join(' | ');

        // WHAT: Count by source (stripe_direct vs bloxoffice_primary)
        const stripeCount = transactions.filter(t => t.source === 'stripe_direct').length;
        const bloxCount = transactions.filter(t => t.source === 'bloxoffice_primary').length;

        // WHAT: Build rows — summary header, column headers, then one row per transaction
        const rows = [
            [`${filmTitle} — Ticket Sales Log`],
            [`Export Date: ${exportDate}`, `Total Transactions: ${transactions.length}`],
            [`Gross Revenue: $${totalGross.toFixed(2)}`, `Filmmaker Share (90%): $${totalFilmmakerShare.toFixed(2)}`, `BLOXoffice Share (10%): $${totalBloxofficeShare.toFixed(2)}`],
            [`Stripe Direct: ${stripeCount}`, `BLOXoffice Primary: ${bloxCount}`],
            [`By Ticket Type: ${typeSummary}`],
            [],
            // WHAT: Column headers matching the Transaction entity fields
            ['Sale Date', 'Transaction ID', 'Source', 'Ticket Type', 'Buyer Email', 'Gross Amount', 'Filmmaker Share (90%)', 'BLOXoffice Share (10%)', 'Stripe Session ID', 'BLOXoffice Ticket Code', 'Revenue Distributed?']
        ];

        for (const t of transactions) {
            rows.push([
                t.transaction_date ? new Date(t.transaction_date).toLocaleDateString() : '',
                t.transaction_id || '',
                // WHAT: Human-readable source label
                t.source === 'stripe_direct' ? 'Stripe (Filmmaker Direct)' : t.source === 'bloxoffice_primary' ? 'BLOXoffice' : t.source || '',
                // WHAT: Human-readable ticket type label matching the sacred ticket types
                t.ticket_type === 'forevervision' ? 'ForeverVision (Lifetime)'
                    : t.ticket_type === 'collectors_edition' ? "Collector's Edition"
                    : t.ticket_type === 'one_time' ? 'One-Time View'
                    : t.ticket_type === 'rental' ? 'Rental'
                    : t.ticket_type || 'Unknown',
                t.buyer_email || '',
                t.gross_amount || 0,
                t.filmmaker_share || 0,
                t.bloxoffice_share || 0,
                t.stripe_session_id || '',
                t.bloxoffice_ticket_code || '',
                t.is_distributed ? 'Yes' : 'No'
            ]);
        }

        // WHAT: Write all data to the spreadsheet in one API call
        const writeRes = await fetch(
            `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/Ticket Sales!A1:append?valueInputOption=USER_ENTERED`,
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
            return Response.json({ error: 'Failed to write data', details: err }, { status: 500 });
        }

        return Response.json({
            success: true,
            spreadsheet_url: spreadsheetUrl,
            spreadsheet_id: spreadsheetId,
            transactions_exported: transactions.length,
            total_gross: totalGross,
            message: `${transactions.length} ticket transactions exported to Google Sheets`
        });

    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});