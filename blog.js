(() => {
    const config = window.PortfolioBlogConfig || {};
    const SUPABASE_URL = config.supabaseUrl || '';
    const SUPABASE_KEY = config.supabasePublishableKey || '';

    let allPosts = [];
    let activeCategory = 'all';

    document.addEventListener('DOMContentLoaded', () => {
        bindNav();
        bindFilters();
        loadPosts();
    });

    function bindNav() {
        const hb = document.getElementById('hamburger');
        const nm = document.getElementById('nav-menu');
        hb?.addEventListener('click', (e) => {
            e.stopPropagation();
            const open = hb.classList.toggle('active');
            nm?.classList.toggle('active', open);
            hb.setAttribute('aria-expanded', String(open));
        });
        nm?.querySelectorAll('a').forEach((a) => {
            a.addEventListener('click', () => {
                hb?.classList.remove('active');
                nm?.classList.remove('active');
                hb?.setAttribute('aria-expanded', 'false');
            });
        });
        document.addEventListener('click', (e) => {
            if (!document.getElementById('navbar')?.contains(e.target)) {
                hb?.classList.remove('active');
                nm?.classList.remove('active');
                hb?.setAttribute('aria-expanded', 'false');
            }
        });
    }

    function bindFilters() {
        const filters = document.getElementById('blog-filters');
        if (!filters) return;
        filters.addEventListener('click', (event) => {
            const btn = event.target.closest('.filter-pill');
            if (!btn) return;
            activeCategory = btn.dataset.category || 'all';
            filters.querySelectorAll('.filter-pill').forEach((pill) => {
                const selected = pill === btn;
                pill.classList.toggle('active', selected);
                pill.setAttribute('aria-selected', String(selected));
            });
            renderPosts();
        });
    }

    async function loadPosts() {
        const grid = document.getElementById('blog-grid');
        if (!grid) return;

        try {
            const resp = await fetch(
                `${SUPABASE_URL}/rest/v1/blog_posts?status=eq.published&select=*&order=published_at.desc`,
                {
                    headers: { apikey: SUPABASE_KEY }
                }
            );
            if (!resp.ok) {
                throw new Error(`HTTP ${resp.status}`);
            }
            const data = await resp.json();
            allPosts = Array.isArray(data) ? data : [];
            renderPosts();
        } catch (err) {
            console.error('Failed to load blog posts:', err);
            grid.innerHTML = '<p class="empty-state">No published articles yet. Check back soon!</p>';
        }
    }

    function formatDate(dateString) {
        if (!dateString) return '';
        const d = new Date(dateString);
        if (Number.isNaN(d.getTime())) return '';
        return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    }

    function renderPosts() {
        const grid = document.getElementById('blog-grid');
        if (!grid) return;
        grid.textContent = '';

        const filtered = activeCategory === 'all'
            ? allPosts
            : allPosts.filter((p) => (p.category || '').toLowerCase() === activeCategory.toLowerCase());

        if (!filtered.length) {
            const empty = document.createElement('p');
            empty.className = 'empty-state';
            empty.textContent = allPosts.length
                ? 'No articles in this category yet.'
                : 'No published articles yet — the first project story is coming soon!';
            grid.append(empty);
            return;
        }

        filtered.forEach((post) => {
            const card = document.createElement('article');
            card.className = 'project-card';

            const href = `/blog/${encodeURIComponent(post.slug)}`;

            const imageWrap = document.createElement('div');
            imageWrap.className = 'project-image';
            const thumbLink = document.createElement('a');
            thumbLink.className = 'project-thumb-link';
            thumbLink.href = href;

            const img = document.createElement('img');
            img.className = 'project-img';
            img.src = post.cover_image || '/img/projects/rorder.jpg';
            img.alt = post.cover_alt || post.title || 'Article cover';
            img.decoding = 'async';
            thumbLink.append(img);

            const chip = document.createElement('span');
            chip.className = 'status-chip status-live';
            chip.textContent = post.category || 'Article';
            imageWrap.append(thumbLink, chip);

            const content = document.createElement('div');
            content.className = 'project-content';

            const meta = document.createElement('div');
            meta.className = 'blog-card-meta';
            const dateStr = formatDate(post.published_at || post.created_at);
            const mins = Number(post.reading_minutes) > 0 ? `${post.reading_minutes} min read` : '3 min read';
            const viewsNum = Number(post.views) >= 0 ? Number(post.views) : 0;
            const viewsStr = `${viewsNum.toLocaleString()} ${viewsNum === 1 ? 'view' : 'views'}`;
            meta.textContent = dateStr ? `${dateStr} · ${mins} · ${viewsStr}` : `${mins} · ${viewsStr}`;

            const title = document.createElement('h3');
            title.className = 'blog-card-title';
            const titleLink = document.createElement('a');
            titleLink.href = href;
            titleLink.textContent = post.title || 'Untitled Article';
            title.append(titleLink);

            const excerpt = document.createElement('p');
            excerpt.className = 'project-description';
            excerpt.textContent = post.excerpt || '';

            const tagsWrap = document.createElement('div');
            tagsWrap.className = 'project-tags';
            (Array.isArray(post.tags) ? post.tags : []).slice(0, 3).forEach((t) => {
                const span = document.createElement('span');
                span.className = 'tag';
                span.textContent = t;
                tagsWrap.append(span);
            });

            const actions = document.createElement('div');
            actions.className = 'project-actions';
            const readBtn = document.createElement('a');
            readBtn.className = 'card-btn card-btn-primary';
            readBtn.href = href;
            readBtn.innerHTML = '<span>Read Article</span><i class="fas fa-arrow-right" aria-hidden="true"></i>';
            actions.append(readBtn);

            content.append(meta, title, excerpt, tagsWrap, actions);
            card.append(imageWrap, content);
            grid.append(card);
        });
    }
})();
