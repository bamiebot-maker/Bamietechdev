const SUPABASE_URL = process.env.SUPABASE_URL || 'https://urcjazkiwzkzjojfcahp.supabase.co';
const SUPABASE_KEY = process.env.SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_lds2L9c5no6HyhFR1wz5zQ_de5YD2jC';

function escapeHtml(value) {
    return String(value || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

// Strip dangerous HTML tags/handlers while preserving clean Quill WYSIWYG formatting
function sanitizeArticleHtml(rawHtml) {
    return String(rawHtml || '')
        .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
        .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, '')
        .replace(/<iframe[\s\S]*?>[\s\S]*?<\/iframe>/gi, '')
        .replace(/<object[\s\S]*?>[\s\S]*?<\/object>/gi, '')
        .replace(/<embed[^>]*>/gi, '')
        .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
        .replace(/(href|src)\s*=\s*(["'])\s*javascript:[^"']*\2/gi, '$1="#"')
        .replace(/&nbsp;|\u00a0/gi, ' ');
}

function toSocialOgImage(url) {
    const raw = String(url || '').trim();
    if (!raw) return 'https://bamietech.com.ng/img/bamie.jpg';
    // Auto-optimize Cloudinary cover images to 1200x630 JPEG (<300KB) so WhatsApp/X/LinkedIn always show the preview card
    if (raw.includes('res.cloudinary.com/') && raw.includes('/image/upload/') && !raw.includes('/image/upload/c_fill,')) {
        return raw.replace('/image/upload/', '/image/upload/c_fill,w_1200,h_630,g_auto,q_auto:good,f_jpg/');
    }
    return raw;
}

function formatDate(dateString) {
    if (!dateString) return '';
    const d = new Date(dateString);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

function renderNotFoundHtml() {
    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Article Not Found | BamietechDev</title>
    <link rel="icon" href="/favicon.ico" sizes="any">
    <link rel="stylesheet" href="/style.css?v=3.4">
</head>
<body>
    <header class="navbar">
        <div class="container nav-container">
            <a href="/" class="nav-logo">Bamietech<span>Dev</span></a>
            <nav class="nav-menu">
                <a href="/blog" class="nav-link active">Blog</a>
                <a href="/#projects" class="nav-link">Projects</a>
                <a href="/#contact" class="nav-cta">Hire me</a>
            </nav>
        </div>
    </header>
    <main class="section-block">
        <div class="container" style="max-width: 680px; text-align: center;">
            <p class="section-kicker">404</p>
            <h1 class="section-title">Article not found</h1>
            <p class="hero-description" style="margin: 0.75rem auto 1.5rem;">This post may have been moved or is still a draft.</p>
            <a href="/blog" class="btn btn-primary">Back to Blog</a>
        </div>
    </main>
</body>
</html>`;
}

export default async function handler(req, res) {
    const slug = String(req.query.slug || '')
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-]/g, '');

    if (!slug) {
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.status(404).send(renderNotFoundHtml());
        return;
    }

    let post = null;
    try {
        const resp = await fetch(
            `${SUPABASE_URL}/rest/v1/blog_posts?slug=eq.${encodeURIComponent(slug)}&status=eq.published&select=*&limit=1`,
            {
                headers: {
                    apikey: SUPABASE_KEY
                }
            }
        );
        if (resp.ok) {
            const rows = await resp.json();
            if (Array.isArray(rows) && rows.length) {
                post = rows[0];
            }
        }
    } catch (err) {
        console.error('post fetch error:', err);
    }

    if (!post) {
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.status(404).send(renderNotFoundHtml());
        return;
    }

    const title = String(post.title || 'Article').replace(/\s+/g, ' ').trim();
    const description = String(post.excerpt || `${title} — written by Ibrahim Sobur Bamidele (BamietechDev).`).replace(/\s+/g, ' ').trim();
    const canonical = `https://bamietech.com.ng/blog/${encodeURIComponent(post.slug)}`;
    const ogImage = toSocialOgImage(post.cover_image);
    const publishedIso = post.published_at || post.created_at || new Date().toISOString();
    const modifiedIso = post.updated_at || publishedIso;
    const dateLabel = formatDate(publishedIso);
    const readingMins = Number(post.reading_minutes) > 0 ? Number(post.reading_minutes) : 3;
    const viewsCount = Number(post.views) >= 0 ? Number(post.views) : 0;
    const tags = Array.isArray(post.tags) ? post.tags : [];
    const safeBodyHtml = sanitizeArticleHtml(post.content_html);
    const shareTitle = encodeURIComponent(title);
    const shareUrl = encodeURIComponent(canonical);
    const whatsappHref = `https://wa.me/?text=${encodeURIComponent(`${title} — ${canonical}`)}`;
    const twitterHref = `https://twitter.com/intent/tweet?text=${shareTitle}&url=${shareUrl}&via=bamietech_dev`;
    const linkedinHref = `https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}`;

    const schemaJson = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: title,
        description,
        image: [ogImage],
        datePublished: publishedIso,
        dateModified: modifiedIso,
        mainEntityOfPage: canonical,
        author: {
            '@type': 'Person',
            name: 'Ibrahim Sobur Bamidele',
            alternateName: ['BamietechDev', 'Bamietech'],
            url: 'https://bamietech.com.ng/'
        },
        publisher: {
            '@type': 'Person',
            name: 'Ibrahim Sobur Bamidele',
            url: 'https://bamietech.com.ng/'
        }
    }).replace(/</g, '\\u003c');

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${escapeHtml(title)} | Ibrahim Sobur Bamidele (BamietechDev)</title>
    <meta name="description" content="${escapeHtml(description)}">
    <meta name="author" content="Ibrahim Sobur Bamidele">
    <meta name="robots" content="index, follow, max-image-preview:large">
    <link rel="canonical" href="${escapeHtml(canonical)}">
    <link rel="shortcut icon" href="/favicon.ico">
    <link rel="icon" href="/favicon.ico" sizes="any">
    <link rel="icon" type="image/png" sizes="48x48" href="/img/favicon-48.png">
    <link rel="icon" type="image/png" sizes="96x96" href="/img/favicon-96.png">
    <link rel="icon" type="image/png" sizes="192x192" href="/img/favicon-192.png">
    <link rel="apple-touch-icon" sizes="180x180" href="/img/apple-touch-icon.png">
    <meta property="og:type" content="article">
    <meta property="og:site_name" content="BamietechDev">
    <meta property="og:url" content="${escapeHtml(canonical)}">
    <meta property="og:title" content="${escapeHtml(title)}">
    <meta property="og:description" content="${escapeHtml(description)}">
    <meta property="og:image" content="${escapeHtml(ogImage)}">
    <meta property="og:image:secure_url" content="${escapeHtml(ogImage)}">
    <meta property="og:image:type" content="image/jpeg">
    <meta property="og:image:alt" content="${escapeHtml(post.cover_alt || title)}">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:site" content="@bamietech_dev">
    <meta name="twitter:creator" content="@bamietech_dev">
    <meta name="twitter:title" content="${escapeHtml(title)}">
    <meta name="twitter:description" content="${escapeHtml(description)}">
    <meta name="twitter:image" content="${escapeHtml(ogImage)}">
    <meta name="twitter:image:alt" content="${escapeHtml(post.cover_alt || title)}">
    <script type="application/ld+json">${schemaJson}</script>
    <link rel="stylesheet" href="/style.css?v=3.6">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
</head>
<body>
    <header class="navbar" id="navbar">
        <div class="container nav-container">
            <a href="/" class="nav-logo">Bamietech<span>Dev</span></a>
            <nav class="nav-menu" id="nav-menu" aria-label="Primary navigation">
                <a href="/about" class="nav-link">About</a>
                <a href="/#projects" class="nav-link">Projects</a>
                <a href="/blog" class="nav-link active">Blog</a>
                <a href="/#experience" class="nav-link">Experience</a>
                <a href="/#contact" class="nav-link">Contact</a>
                <a href="/#contact" class="nav-cta">Hire me</a>
            </nav>
            <button type="button" class="hamburger" id="hamburger" aria-label="Open menu" aria-expanded="false" aria-controls="nav-menu">
                <span class="bar"></span><span class="bar"></span><span class="bar"></span>
            </button>
        </div>
    </header>

    <main>
        <article class="article-shell">
            <div class="container article-container">
                <nav class="breadcrumb" aria-label="Breadcrumb">
                    <a href="/">Home</a>
                    <span aria-hidden="true">/</span>
                    <a href="/blog">Blog</a>
                    <span aria-hidden="true">/</span>
                    <span>${escapeHtml(post.category || 'Article')}</span>
                </nav>

                <header class="article-header">
                    <div class="article-meta">
                        <span class="tag">${escapeHtml(post.category || 'Article')}</span>
                        ${dateLabel ? `<span><i class="far fa-calendar" aria-hidden="true"></i> ${escapeHtml(dateLabel)}</span>` : ''}
                        <span><i class="far fa-clock" aria-hidden="true"></i> ${readingMins} min read</span>
                        <span id="article-views"><i class="far fa-eye" aria-hidden="true"></i> ${viewsCount.toLocaleString()} ${viewsCount === 1 ? 'view' : 'views'}</span>
                    </div>
                    <h1 class="article-title">${escapeHtml(title)}</h1>
                    ${description ? `<p class="article-excerpt">${escapeHtml(description)}</p>` : ''}
                    ${
                        post.project_name && post.project_url
                            ? `<div class="article-project-cta"><a href="${escapeHtml(post.project_url)}" target="_blank" rel="noopener noreferrer" class="card-btn card-btn-primary"><span>View ${escapeHtml(post.project_name)}</span><i class="fas fa-arrow-up-right-from-square" aria-hidden="true"></i></a></div>`
                            : ''
                    }
                </header>

                ${
                    post.cover_image
                        ? `<figure class="article-cover"><img src="${escapeHtml(post.cover_image)}" alt="${escapeHtml(post.cover_alt || title)}" decoding="async"></figure>`
                        : ''
                }

                <div class="article-body">
                    ${safeBodyHtml}
                </div>

                ${
                    tags.length
                        ? `<div class="article-tags">${tags.map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join('')}</div>`
                        : ''
                }

                <div class="article-share-bar" aria-label="Share this article">
                    <span class="share-label"><i class="fas fa-share-nodes" aria-hidden="true"></i> Share this article</span>
                    <div class="share-buttons">
                        <a href="${escapeHtml(whatsappHref)}" target="_blank" rel="noopener noreferrer" class="share-btn" aria-label="Share on WhatsApp">
                            <i class="fab fa-whatsapp" aria-hidden="true"></i> WhatsApp
                        </a>
                        <a href="${escapeHtml(twitterHref)}" target="_blank" rel="noopener noreferrer" class="share-btn" aria-label="Share on X">
                            <i class="fab fa-x-twitter" aria-hidden="true"></i> X
                        </a>
                        <a href="${escapeHtml(linkedinHref)}" target="_blank" rel="noopener noreferrer" class="share-btn" aria-label="Share on LinkedIn">
                            <i class="fab fa-linkedin-in" aria-hidden="true"></i> LinkedIn
                        </a>
                        <button type="button" id="copy-article-link" class="share-btn" data-url="${escapeHtml(canonical)}">
                            <i class="far fa-copy" aria-hidden="true"></i> <span>Copy link</span>
                        </button>
                    </div>
                </div>

                <aside class="author-box">
                    <img src="/img/bamie.jpg" alt="Ibrahim Sobur Bamidele" class="author-box-avatar">
                    <div>
                        <p class="section-kicker" style="margin-bottom: 0.2rem;">Written by</p>
                        <h3>Ibrahim Sobur Bamidele (BamietechDev)</h3>
                        <p>Software Engineer, Web2 &amp; Web3 Developer, and AI Builder shipping practical products across Nigeria.</p>
                        <div class="author-box-links">
                            <a href="/blog" class="card-btn card-btn-ghost">All Articles</a>
                            <a href="/#contact" class="card-btn card-btn-primary">Work With Me</a>
                        </div>
                    </div>
                </aside>
            </div>
        </article>
    </main>

    <footer class="footer">
        <div class="container footer-shell">
            <div class="footer-brand-col">
                <a href="/" class="footer-logo">Bamietech<span>Dev</span></a>
                <p class="footer-tagline">Software Engineer · AI Builder &amp; Tinkerer</p>
            </div>
            <div class="footer-columns">
                <div class="footer-col">
                    <h4>Explore</h4>
                    <a href="/about">About &amp; Bio</a>
                    <a href="/#projects">Projects</a>
                    <a href="/blog">Blog</a>
                </div>
                <div class="footer-col">
                    <h4>Locations</h4>
                    <a href="/locations/ekiti">Ekiti State</a>
                    <a href="/locations/jigawa">Jigawa State</a>
                    <a href="/locations/ondo">Ondo State</a>
                </div>
            </div>
        </div>
        <div class="container footer-bottom">
            <p class="footer-copy">&copy; 2026 Ibrahim Sobur Bamidele.</p>
            <p class="footer-copy">bamietech.com.ng</p>
        </div>
    </footer>
    <script>
        const hb = document.getElementById('hamburger'), nm = document.getElementById('nav-menu');
        hb?.addEventListener('click', () => { const open = hb.classList.toggle('active'); nm?.classList.toggle('active', open); hb.setAttribute('aria-expanded', String(open)); });
        nm?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => { hb?.classList.remove('active'); nm?.classList.remove('active'); hb?.setAttribute('aria-expanded', 'false'); }));

        const copyBtn = document.getElementById('copy-article-link');
        copyBtn?.addEventListener('click', async () => {
            const url = copyBtn.getAttribute('data-url') || window.location.href;
            try {
                if (navigator.share) {
                    await navigator.share({ title: document.title, url });
                    return;
                }
                await navigator.clipboard.writeText(url);
                const label = copyBtn.querySelector('span');
                if (label) { label.textContent = 'Copied!'; setTimeout(() => { label.textContent = 'Copy link'; }, 2000); }
            } catch (_err) {
                window.prompt('Copy article link:', url);
            }
        });

        (async () => {
            const slug = ${JSON.stringify(post.slug)};
            const key = 'viewed_post_' + slug;
            if (!slug || sessionStorage.getItem(key)) return;
            sessionStorage.setItem(key, '1');
            try {
                const res = await fetch(${JSON.stringify(`${SUPABASE_URL}/rest/v1/rpc/increment_post_views`)}, {
                    method: 'POST',
                    headers: {
                        apikey: ${JSON.stringify(SUPABASE_KEY)},
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ post_slug: slug })
                });
                if (res.ok) {
                    const count = await res.json();
                    const el = document.getElementById('article-views');
                    if (el && typeof count === 'number') {
                        el.innerHTML = '<i class="far fa-eye" aria-hidden="true"></i> ' + count.toLocaleString() + (count === 1 ? ' view' : ' views');
                    }
                }
            } catch (_e) {}
        })();
    </script>
</body>
</html>`;

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=300');
    res.status(200).send(html);
}
