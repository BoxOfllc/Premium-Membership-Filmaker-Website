import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        
        const user = await base44.auth.me();
        if (!user || user.role !== 'admin') {
            return Response.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const apiKey = Deno.env.get('BLOXOFFICE_API_KEY');
        if (!apiKey) {
            return Response.json({ error: 'BLOXoffice API key not configured' }, { status: 500 });
        }

        // Get all channels managed by BLOXoffice
        const managedChannels = await base44.entities.DistributionChannel.filter({
            managed_by_bloxoffice: true
        });

        // Prepare opt-out notice
        const optOutData = {
            filmmaker_email: user.email,
            filmmaker_name: user.full_name,
            film_title: 'Seed of Doubt',
            managed_channels: managedChannels.map(c => ({
                channel_name: c.channel_name,
                channel_type: c.channel_type,
                platform: c.platform
            })),
            opt_out_date: new Date().toISOString(),
            reason: 'Filmmaker-initiated platform exit'
        };

        // Send opt-out notice to BLOXoffice
        const response = await fetch('https://bloxoffice.net/functions/receiveOptOutNotice', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify(optOutData)
        });

        if (!response.ok) {
            throw new Error(`BLOXoffice API error: ${response.status}`);
        }

        const result = await response.json();

        // Send confirmation email to filmmaker
        await base44.integrations.Core.SendEmail({
            to: user.email,
            subject: 'BLOXoffice Opt-Out Notice Confirmation',
            body: `
                <h2>Opt-Out Notice Sent</h2>
                <p>Your opt-out notice has been successfully sent to BLOXoffice.</p>
                <p><strong>Date:</strong> ${new Date().toLocaleDateString()}</p>
                <p><strong>Managed Channels:</strong></p>
                <ul>
                    ${managedChannels.map(c => `<li>${c.channel_name} (${c.channel_type})</li>`).join('')}
                </ul>
                <p>BLOXoffice will contact you within 5 business days to discuss the transition process.</p>
            `
        });

        return Response.json({
            success: true,
            message: 'Opt-out notice sent successfully',
            channels_affected: managedChannels.length,
            bloxoffice_response: result
        });
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});