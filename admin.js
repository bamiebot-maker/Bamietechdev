import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const cfg = window.PortfolioBlogConfig || {};
const supabase = createClient(cfg.supabaseUrl, cfg.supabasePublishableKey);

let currentSession = null;
let posts = [];
let editingPostId = null;
let slugEditedManually = false;
let quill = null;

const refs = {};

document.addEventListener('DOMContentLoaded', async () => {
    bindRefs();
    initTabs();
    initQuill();
    initCoverBindings();
    initPortfolioJsonTab();
    bindActions();

    const { data } = await supabase.auth.getSession();
    if (data?.session) {
        await handleAuthenticatedSession(data.session);
    } else {
        showLogin();
    }

    supabase.auth.onAuthStateChange(async (_event, session) => {
        if (!session) {
            currentSession = null;
            showLogin();
        }
    });
});

function bindRefs() {
    const ids = [
        'admin-login-shell', 'admin-app', 'admin-login-form', 'login-email', 'login-password',
        'login-submit', 'login-message', 'logout-admin', 'admin-user-label', 'admin-message',
        'admin-post-list', 'new-post-btn', 'editor-heading', 'editor-reading-time',
        'preview-post-btn', 'view-live-post-link', 'post-title', 'post-slug', 'post-category',
        'post-excerpt', 'post-tags', 'post-status', 'post-project-name', 'post-project-url',
        'cover-file-input', 'upload-cover-btn', 'cover-upload-status', 'post-cover-image',
        'post-cover-alt', 'cover-preview-img', 'inline-image-input', 'delete-post-btn',
        'save-draft-btn', 'publish-post-btn', 'preview-modal', 'close-preview-btn',
        'preview-cover', 'preview-title', 'preview-excerpt', 'preview-body',
        'portfolio-json-preview', 'export-json', 'import-json', 'reset-defaults'
    ];
    ids.forEach((id) => {
        refs[id] = document.getElementById(id);
    });
}

function showLogin() {
    refs['admin-login-shell']?.classList.remove('is-hidden');
    refs['admin-app']?.classList.add('is-hidden');
}

function showApp() {
    refs['admin-login-shell']?.classList.add('is-hidden');
    refs['admin-app']?.classList.remove('is-hidden');
}

function setMsg(node, text, kind = '') {
    if (!node) return;
    node.textContent = text;
    node.className = `admin-message ${kind}`.trim();
}

async function verifyIsBlogAdmin(session) {
    const email = session?.user?.email?.toLowerCase();
    if (!email) return false;
    const { data, error } = await supabase
        .from('blog_admins')
        .select('email')
        .eq('email', email)
        .maybeSingle();
    if (error) {
        console.error('Admin check error:', error);
        return false;
    }
    return Boolean(data?.email);
}

async function handleAuthenticatedSession(session) {
    const isAdmin = await verifyIsBlogAdmin(session);
    if (!isAdmin) {
        await supabase.auth.signOut();
        showLogin();
        setMsg(
            refs['login-message'],
            'Access denied: this email is not listed in public.blog_admins (or run supabase/blog_schema.sql first).',
            'error'
        );
        return;
    }

    currentSession = session;
    if (refs['admin-user-label']) {
        refs['admin-user-label'].textContent = `Signed in as ${session.user.email}`;
    }
    setMsg(refs['login-message'], '', '');
    showApp();
    await loadPosts();
}

function initTabs() {
    document.querySelectorAll('.tab-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            const target = btn.dataset.tab;
            document.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
            document.getElementById('tab-blog-studio')?.classList.toggle('is-hidden', target !== 'blog-studio');
            document.getElementById('tab-portfolio-json')?.classList.toggle('is-hidden', target !== 'portfolio-json');
        });
    });
}

function initQuill() {
    if (!window.Quill) return;
    quill = new window.Quill('#quill-editor', {
        theme: 'snow',
        placeholder: 'Write your article here... Use headings, code blocks, quotes, and upload screenshots inline.',
        modules: {
            toolbar: {
                container: [
                    [{ header: [2, 3, false] }],
                    ['bold', 'italic', 'underline', 'strike'],
                    ['blockquote', 'code-block'],
                    [{ list: 'ordered' }, { list: 'bullet' }],
                    ['link', 'image'],
                    ['clean']
                ],
                handlers: {
                    image: () => {
                        refs['inline-image-input']?.click();
                    }
                }
            }
        }
    });

    quill.on('text-change', () => {
        updateReadingTime();
    });
}

function initCoverBindings() {
    refs['upload-cover-btn']?.addEventListener('click', () => {
        refs['cover-file-input']?.click();
    });

    refs['cover-file-input']?.addEventListener('change', async (e) => {
        const file = e.target.files?.[0];
        e.target.value = '';
        if (!file) return;
        await uploadCoverFile(file);
    });

    refs['post-cover-image']?.addEventListener('input', () => {
        updateCoverPreview();
    });

    refs['inline-image-input']?.addEventListener('change', async (e) => {
        const file = e.target.files?.[0];
        e.target.value = '';
        if (!file) return;
        await uploadInlineImage(file);
    });
}

function updateCoverPreview() {
    const url = refs['post-cover-image']?.value.trim() || '';
    const img = refs['cover-preview-img'];
    if (!img) return;
    if (url) {
        img.src = url;
        img.classList.remove('is-hidden');
    } else {
        img.removeAttribute('src');
        img.classList.add('is-hidden');
    }
}

async function uploadToCloudinary(file) {
    if (!currentSession?.access_token) {
        throw new Error('You must be signed in to upload images.');
    }

    const signResp = await fetch('/api/cloudinary-sign', {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${currentSession.access_token}`
        }
    });

    const signData = await signResp.json();
    if (!signResp.ok) {
        throw new Error(signData.error || 'Could not sign Cloudinary upload.');
    }

    const form = new FormData();
    form.append('file', file);
    form.append('api_key', signData.apiKey);
    form.append('timestamp', String(signData.timestamp));
    form.append('folder', signData.folder);
    form.append('signature', signData.signature);

    const upResp = await fetch(`https://api.cloudinary.com/v1_1/${signData.cloudName}/image/upload`, {
        method: 'POST',
        body: form
    });
    const upData = await upResp.json();
    if (!upResp.ok || !upData.secure_url) {
        throw new Error(upData.error?.message || 'Cloudinary upload failed.');
    }

    return upData.secure_url;
}

async function uploadCoverFile(file) {
    const status = refs['cover-upload-status'];
    try {
        if (status) status.textContent = 'Uploading cover to Cloudinary...';
        const url = await uploadToCloudinary(file);
        if (refs['post-cover-image']) refs['post-cover-image'].value = url;
        updateCoverPreview();
        if (status) status.textContent = 'Cover uploaded!';
    } catch (err) {
        if (status) status.textContent = '';
        setMsg(refs['admin-message'], err.message || 'Cover upload failed.', 'error');
    }
}

async function uploadInlineImage(file) {
    try {
        setMsg(refs['admin-message'], 'Uploading inline image to Cloudinary...', '');
        const url = await uploadToCloudinary(file);
        const range = quill.getSelection(true) || { index: quill.getLength() };
        quill.insertEmbed(range.index, 'image', url, 'user');
        quill.setSelection(range.index + 1);
        setMsg(refs['admin-message'], 'Inline image inserted.', 'success');
    } catch (err) {
        setMsg(refs['admin-message'], err.message || 'Inline image upload failed.', 'error');
    }
}

function slugify(value) {
    return String(value || '')
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '');
}

function computeReadingMinutes() {
    const text = quill ? quill.getText().trim() : '';
    const words = text ? text.split(/\s+/).length : 0;
    return Math.max(1, Math.round(words / 200));
}

function updateReadingTime() {
    const mins = computeReadingMinutes();
    if (refs['editor-reading-time']) {
        refs['editor-reading-time'].textContent = `Estimated reading time: ${mins} min`;
    }
}

function bindActions() {
    refs['admin-login-form']?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = refs['login-email']?.value.trim() || '';
        const password = refs['login-password']?.value || '';
        if (!email || !password) return;

        refs['login-submit'].disabled = true;
        setMsg(refs['login-message'], 'Signing in...', '');

        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        refs['login-submit'].disabled = false;

        if (error || !data?.session) {
            setMsg(refs['login-message'], error?.message || 'Sign-in failed.', 'error');
            return;
        }

        if (refs['login-password']) refs['login-password'].value = '';
        await handleAuthenticatedSession(data.session);
    });

    refs['logout-admin']?.addEventListener('click', async () => {
        await supabase.auth.signOut();
        currentSession = null;
        showLogin();
        setMsg(refs['login-message'], 'Signed out.', 'success');
    });

    refs['post-title']?.addEventListener('input', () => {
        if (!editingPostId && !slugEditedManually && refs['post-slug']) {
            refs['post-slug'].value = slugify(refs['post-title'].value);
        }
    });

    refs['post-slug']?.addEventListener('input', () => {
        slugEditedManually = true;
    });

    refs['new-post-btn']?.addEventListener('click', () => {
        resetEditor();
    });

    refs['save-draft-btn']?.addEventListener('click', () => savePost('draft'));
    refs['publish-post-btn']?.addEventListener('click', () => savePost('published'));
    refs['delete-post-btn']?.addEventListener('click', deleteCurrentPost);

    refs['preview-post-btn']?.addEventListener('click', openPreview);
    refs['close-preview-btn']?.addEventListener('click', () => {
        refs['preview-modal']?.classList.add('is-hidden');
    });
    refs['preview-modal']?.addEventListener('click', (e) => {
        if (e.target === refs['preview-modal']) {
            refs['preview-modal'].classList.add('is-hidden');
        }
    });
}

async function loadPosts() {
    const list = refs['admin-post-list'];
    if (!list) return;
    list.innerHTML = '<p class="subtitle">Loading articles...</p>';

    const { data, error } = await supabase
        .from('blog_posts')
        .select('*')
        .order('updated_at', { ascending: false });

    if (error) {
        list.innerHTML = `<p class="admin-message error">Error loading posts: ${error.message}</p>`;
        return;
    }

    posts = Array.isArray(data) ? data : [];
    renderPostList();
}

function renderPostList() {
    const list = refs['admin-post-list'];
    if (!list) return;
    list.textContent = '';

    if (!posts.length) {
        const p = document.createElement('p');
        p.className = 'subtitle';
        p.textContent = 'No articles yet. Write your first project post!';
        list.append(p);
        return;
    }

    posts.forEach((post) => {
        const item = document.createElement('div');
        item.className = `post-list-item${post.id === editingPostId ? ' active' : ''}`;

        const top = document.createElement('div');
        top.className = 'post-list-top';

        const badge = document.createElement('span');
        badge.className = `badge ${post.status === 'published' ? 'badge-published' : 'badge-draft'}`;
        badge.textContent = post.status || 'draft';

        const cat = document.createElement('span');
        cat.className = 'post-list-meta';
        cat.textContent = post.category || 'Article';

        top.append(badge, cat);

        const title = document.createElement('h4');
        title.textContent = post.title || 'Untitled';

        const slug = document.createElement('span');
        slug.className = 'post-list-meta';
        const viewsCount = Number(post.views) >= 0 ? Number(post.views) : 0;
        slug.textContent = `/blog/${post.slug} · ${viewsCount.toLocaleString()} ${viewsCount === 1 ? 'view' : 'views'}`;

        item.append(top, title, slug);
        item.addEventListener('click', () => loadIntoEditor(post));
        list.append(item);
    });
}

function resetEditor() {
    editingPostId = null;
    slugEditedManually = false;
    refs['editor-heading'].textContent = 'New Article';
    refs['post-title'].value = '';
    refs['post-slug'].value = '';
    refs['post-category'].value = 'Case Study';
    refs['post-excerpt'].value = '';
    refs['post-tags'].value = '';
    refs['post-status'].value = 'draft';
    refs['post-project-name'].value = '';
    refs['post-project-url'].value = '';
    refs['post-cover-image'].value = '';
    refs['post-cover-alt'].value = '';
    if (refs['cover-upload-status']) refs['cover-upload-status'].textContent = '';
    updateCoverPreview();
    if (quill) quill.setContents([]);
    updateReadingTime();
    refs['delete-post-btn']?.classList.add('is-hidden');
    refs['view-live-post-link']?.classList.add('is-hidden');
    renderPostList();
}

function loadIntoEditor(post) {
    editingPostId = post.id;
    slugEditedManually = true;
    refs['editor-heading'].textContent = `Editing: ${post.title || 'Article'}`;
    refs['post-title'].value = post.title || '';
    refs['post-slug'].value = post.slug || '';
    refs['post-category'].value = post.category || 'Case Study';
    refs['post-excerpt'].value = post.excerpt || '';
    refs['post-tags'].value = Array.isArray(post.tags) ? post.tags.join(', ') : '';
    refs['post-status'].value = post.status || 'draft';
    refs['post-project-name'].value = post.project_name || '';
    refs['post-project-url'].value = post.project_url || '';
    refs['post-cover-image'].value = post.cover_image || '';
    refs['post-cover-alt'].value = post.cover_alt || '';
    if (refs['cover-upload-status']) refs['cover-upload-status'].textContent = '';
    updateCoverPreview();
    if (quill) {
        quill.clipboard.dangerouslyPasteHTML(post.content_html || '');
    }
    updateReadingTime();
    refs['delete-post-btn']?.classList.remove('is-hidden');

    if (post.status === 'published' && post.slug) {
        refs['view-live-post-link'].href = `/blog/${encodeURIComponent(post.slug)}`;
        refs['view-live-post-link'].classList.remove('is-hidden');
    } else {
        refs['view-live-post-link'].classList.add('is-hidden');
    }
    renderPostList();
}

async function savePost(targetStatus) {
    const title = refs['post-title']?.value.trim() || '';
    const slug = slugify(refs['post-slug']?.value || title);
    if (!title || !slug) {
        setMsg(refs['admin-message'], 'Title and URL slug are required.', 'error');
        return;
    }

    const contentHtml = quill ? quill.getSemanticHTML().replace(/&nbsp;|\u00a0/gi, ' ') : '';
    const tags = (refs['post-tags']?.value || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

    const payload = {
        title,
        slug,
        excerpt: refs['post-excerpt']?.value.trim() || '',
        content_html: contentHtml,
        cover_image: refs['post-cover-image']?.value.trim() || '',
        cover_alt: refs['post-cover-alt']?.value.trim() || '',
        category: refs['post-category']?.value || 'Case Study',
        tags,
        project_name: refs['post-project-name']?.value.trim() || '',
        project_url: refs['post-project-url']?.value.trim() || '',
        reading_minutes: computeReadingMinutes(),
        status: targetStatus || refs['post-status']?.value || 'draft',
        author_id: currentSession?.user?.id || null
    };

    if (payload.status === 'published') {
        const existing = posts.find((p) => p.id === editingPostId);
        payload.published_at = existing?.published_at || new Date().toISOString();
    }

    refs['save-draft-btn'].disabled = true;
    refs['publish-post-btn'].disabled = true;
    setMsg(refs['admin-message'], 'Saving article...', '');

    let res;
    if (editingPostId) {
        res = await supabase.from('blog_posts').update(payload).eq('id', editingPostId).select().single();
    } else {
        res = await supabase.from('blog_posts').insert(payload).select().single();
    }

    refs['save-draft-btn'].disabled = false;
    refs['publish-post-btn'].disabled = false;

    if (res.error) {
        setMsg(refs['admin-message'], res.error.message || 'Could not save article.', 'error');
        return;
    }

    await loadPosts();
    if (res.data) {
        loadIntoEditor(res.data);
    }
    setMsg(
        refs['admin-message'],
        payload.status === 'published' ? `Published live at /blog/${slug}` : 'Draft saved.',
        'success'
    );
}

async function deleteCurrentPost() {
    if (!editingPostId) return;
    if (!window.confirm('Delete this article permanently?')) return;

    const { error } = await supabase.from('blog_posts').delete().eq('id', editingPostId);
    if (error) {
        setMsg(refs['admin-message'], error.message || 'Delete failed.', 'error');
        return;
    }

    resetEditor();
    await loadPosts();
    setMsg(refs['admin-message'], 'Article deleted.', 'success');
}

function openPreview() {
    const title = refs['post-title']?.value.trim() || 'Untitled Article';
    const excerpt = refs['post-excerpt']?.value.trim() || '';
    const cover = refs['post-cover-image']?.value.trim() || '';
    const rawHtml = quill ? quill.getSemanticHTML().replace(/&nbsp;|\u00a0/gi, ' ') : '';
    const cleanHtml = window.DOMPurify ? window.DOMPurify.sanitize(rawHtml) : rawHtml;

    refs['preview-title'].textContent = title;
    refs['preview-excerpt'].textContent = excerpt;
    if (cover) {
        refs['preview-cover'].src = cover;
        refs['preview-cover'].classList.remove('is-hidden');
    } else {
        refs['preview-cover'].classList.add('is-hidden');
    }
    refs['preview-body'].innerHTML = cleanHtml;
    refs['preview-modal']?.classList.remove('is-hidden');
}

function initPortfolioJsonTab() {
    const store = window.PortfolioContentStore;
    if (!store || !refs['portfolio-json-preview']) return;

    const paintJson = () => {
        refs['portfolio-json-preview'].value = JSON.stringify(store.getContent(), null, 2);
    };
    paintJson();

    refs['export-json']?.addEventListener('click', () => {
        const blob = new Blob([JSON.stringify(store.getContent(), null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'bamietech-portfolio-content.json';
        a.click();
        URL.revokeObjectURL(url);
    });

    refs['import-json']?.addEventListener('change', async (e) => {
        const file = e.target.files?.[0];
        e.target.value = '';
        if (!file) return;
        try {
            const parsed = JSON.parse(await file.text());
            store.saveContent(parsed);
            paintJson();
            setMsg(refs['admin-message'], 'Imported portfolio JSON into local cache.', 'success');
        } catch (err) {
            setMsg(refs['admin-message'], 'Invalid JSON file.', 'error');
        }
    });

    refs['reset-defaults']?.addEventListener('click', () => {
        store.resetContent();
        paintJson();
        setMsg(refs['admin-message'], 'Local portfolio cache reset to defaults.', 'success');
    });
}
