import { createClientFromRequest } from 'npm:@base44/sdk@0.8.20';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);

        // Fetch SEO pages
        const seoPages = await base44.asServiceRole.entities.SEO.filter({ is_active: true });

        // CANONICAL base URL — all URLs must use this exact format
        const baseUrl = 'https://www.seedofdoubtmovie.com';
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

        // Static public pages
        const staticPages = [
            { path: '/BuyTicket', priority: '0.9', changefreq: 'weekly' },
            { path: '/Merchandise', priority: '0.8', changefreq: 'weekly' },
            { path: '/WatchFilm', priority: '0.7', changefreq: 'monthly' },
        ];

        for (const page of staticPages) {
            sitemap += `  <url>\n`;
            sitemap += `    <loc>${baseUrl}${page.path}</loc>\n`;
            sitemap += `    <lastmod>${currentDate}</lastmod>\n`;
            sitemap += `    <changefreq>${page.changefreq}</changefreq>\n`;
            sitemap += `    <priority>${page.priority}</priority>\n`;
            sitemap += `  </url>\n`;
        }

        // Add other pages from SEO entity (skip /Home since already added)
        for (const page of seoPages) {
            if (page.page_path === '/Home') continue;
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