const SUPABASE_URL = process.env.SUPABASE_URL || 'https://urcjazkiwzkzjojfcahp.supabase.co';
const SUPABASE_KEY = process.env.SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_lds2L9c5no6HyhFR1wz5zQ_de5YD2jC';

const STATIC_URLS = [
    { loc: 'https://bamietech.com.ng/', changefreq: 'weekly', priority: '1.0' },
    { loc: 'https://bamietech.com.ng/about', changefreq: 'monthly', priority: '0.9' },
    { loc: 'https://bamietech.com.ng/blog', changefreq: 'weekly', priority: '0.9' },
    { loc: 'https://bamietech.com.ng/locations/ekiti', changefreq: 'monthly', priority: '0.9' },
    { loc: 'https://bamietech.com.ng/locations/jigawa', changefreq: 'monthly', priority: '0.9' },
    { loc: 'https://bamietech.com.ng/locations/ondo', changefreq: 'monthly', priority: '0.9' }
];

function escapeXml(value) {
    return String(value || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&apos;');
}

export default async function handler(req, res) {
    let postEntries = [];
    try {
        const resp = await fetch(
            `${SUPABASE_URL}/rest/v1/blog_posts?status=eq.published&select=slug,updated_at,published_at&order=published_at.desc`,
            {
                headers: {
                    apikey: SUPABASE_KEY
                }
            }
        );
        if (resp.ok) {
            const posts = await resp.json();
            if (Array.isArray(posts)) {
                postEntries = posts
                    .filter((p) => p?.slug)
                    .map((p) => ({
                        loc: `https://bamietech.com.ng/blog/${encodeURIComponent(p.slug)}`,
                        lastmod: String(p.updated_at || p.published_at || '2026-12-10').slice(0, 10),
                        changefreq: 'monthly',
                        priority: '0.85'
                    }));
            }
        }
    } catch (err) {
        console.error('sitemap fetch error:', err);
    }

    const today = new Date().toISOString().slice(0, 10);
    const urls = [
        ...STATIC_URLS.map((u) => ({ ...u, lastmod: today })),
        ...postEntries
    ];

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
    .map(
        (u) => `  <url>
    <loc>${escapeXml(u.loc)}</loc>
    <lastmod>${escapeXml(u.lastmod)}</lastmod>
    <changefreq>${escapeXml(u.changefreq)}</changefreq>
    <priority>${escapeXml(u.priority)}</priority>
  </url>`
    )
    .join('\n')}
</urlset>
`;

    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');
    res.status(200).send(xml);
}
