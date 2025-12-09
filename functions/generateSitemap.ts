import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);

        // Fetch SEO pages
        const seoPages = await base44.asServiceRole.entities.SEO.filter({ is_active: true });

        const baseUrl = 'https://seedofdoubt.film';
        const currentDate = new Date().toISOString().split('T')[0];

        // Build sitemap XML
        let sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n';
        sitemap += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';

        // Add homepage
        sitemap += `  <url>\n`;
        sitemap += `    <loc>${baseUrl}/Home</loc>\n`;
        sitemap += `    <lastmod>${currentDate}</lastmod>\n`;
        sitemap += `    <changefreq>weekly</changefreq>\n`;
        sitemap += `    <priority>1.0</priority>\n`;
        sitemap += `  </url>\n`;

        // Add other pages from SEO entity
        for (const page of seoPages) {
            sitemap += `  <url>\n`;
            sitemap += `    <loc>${baseUrl}${page.page_path}</loc>\n`;
            sitemap += `    <lastmod>${currentDate}</lastmod>\n`;
            sitemap += `    <changefreq>monthly</changefreq>\n`;
            sitemap += `    <priority>0.8</priority>\n`;
            sitemap += `  </url>\n`;
        }

        sitemap += '</urlset>';

        return new Response(sitemap, {
            status: 200,
            headers: {
                'Content-Type': 'application/xml',
                'Cache-Control': 'public, max-age=3600'
            }
        });
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});