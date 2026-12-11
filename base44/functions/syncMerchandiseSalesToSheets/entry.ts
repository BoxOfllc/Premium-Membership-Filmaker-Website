// WHAT: Exports all merchandise purchase records to a Google Sheet (master sales log)
// WHY: Gives filmmaker a complete, filterable view of merch orders across Stripe and Shopify
//      in one spreadsheet — grouped by source (stripe / shopify / bloxoffice)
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

        // WHAT: Fetch all merchandise purchase records sorted by newest first
        const purchases = await base44.asServiceRole.entities.MerchandisePurchase.list('-created_date');

        const exportDate = new Date().toISOString().split('T')[0];
        const spreadsheetTitle = `${filmTitle} — Merchandise Sales`;

        // WHAT: Create a new Google Spreadsheet
        const createRes = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                properties: { title: spreadsheetTitle },
                sheets: [{ properties: { title: 'Merchandise Sales' } }]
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
        const totalRevenue = purchases.reduce((sum, p) => sum + (p.total_price || 0), 0);
        const stripeCount = purchases.filter(p => p.source === 'stripe').length;
        const shopifyCount = purchases.filter(p => p.source === 'shopify').length;
        const bloxCount = purchases.filter(p => p.source === 'bloxoffice').length;

        // WHAT: Build rows — summary header first, then column headers, then data
        const rows = [
            [`${filmTitle} — Merchandise Sales Master Sheet`],
            [`Export Date: ${exportDate}`, `Total Orders: ${purchases.length}`, `Total Revenue: $${totalRevenue.toFixed(2)}`],
            [`Stripe Orders: ${stripeCount}`, `Shopify Orders: ${shopifyCount}`, `BLOXoffice Orders: ${bloxCount}`],
            [],
            ['Order Date', 'Order ID', 'Source', 'Customer Name', 'Customer Email', 'Product', 'SKU', 'Qty', 'Unit Price', 'Total Price', 'Currency', 'Status', 'Fulfillment', 'Shopify Order #']
        ];

        for (const p of purchases) {
            rows.push([
                p.created_date ? new Date(p.created_date).toLocaleDateString() : '',
                p.order_id || '',
                p.source || '',
                p.customer_name || '',
                p.customer_email || '',
                p.product_title || '',
                p.product_sku || '',
                p.quantity || 1,
                p.unit_price || '',
                p.total_price || 0,
                p.currency || 'USD',
                p.status || '',
                p.fulfillment_status || '',
                p.shopify_order_number || ''
            ]);
        }

        // WHAT: Write all data to the spreadsheet
        const writeRes = await fetch(
            `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/Merchandise Sales!A1:append?valueInputOption=USER_ENTERED`,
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
            orders_exported: purchases.length,
            total_revenue: totalRevenue,
            shared_with: sharedWith,
            message: sharedWith
                ? `${purchases.length} merchandise orders exported and shared with ${sharedWith}`
                : `${purchases.length} merchandise orders exported to Google Sheets`
        });

    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});