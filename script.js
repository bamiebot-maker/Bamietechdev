const STATUS_META = {
    live: {
        label: 'Live',
        className: 'status-live'
    },
    building: {
        label: 'Building',
        className: 'status-building'
    },
    pilot: {
        label: 'Pilot',
        className: 'status-pilot'
    }
};

const PROJECT_PRIORITY_ORDER = [
    'rorder',
    'echoed',
    'mims',
    'servant',
    'kweze',
    'ogalandlord',
    'ipin',
    'kofu',
    'kpay',
    'hierkey',
    'p-zeh',
    'yosu',
    'mynavio',
    'bamiedata',
    'abovert',
    'cholerai',
    'mindpal',
    'logie-app'
];

const PROJECT_PRIORITY_MAP = PROJECT_PRIORITY_ORDER.reduce((map, id, index) => {
    map.set(id, index);
    return map;
}, new Map());

let allProjects = [];
let activeFilter = 'all';
let projectsExpanded = false;
let achievementsExpanded = false;
let isProjectsToggleBound = false;
let viewportRerenderTimer = null;
let latestContent = null;

document.addEventListener('DOMContentLoaded', () => {
    const contentStore = window.PortfolioContentStore;
    const content = contentStore ? contentStore.getContent() : null;

    if (!content) {
        console.error('PortfolioContentStore is not available.');
        return;
    }

    renderPortfolio(content);
    bindNavigation();
    bindProjectFilters();
    bindBackToTop();
    bindContactForm(content.contact.email);
    bindGithubChartFallback();
    updateYear();
    bindViewportRerender();
});

function renderPortfolio(content) {
    latestContent = content;
    achievementsExpanded = false;

    renderBrand(content.profile.brandName);
    renderHero(content.profile, content.contact.resumeUrl);
    renderAbout(content.profile.aboutParagraphs);
    initializeProjects(content.projects);
    renderStatus(allProjects, content.availability);
    renderExperience(content.experience);
    renderEducation(content.education);
    renderAchievements(content.achievements);
    renderContact(content.contact);
}

function orderProjectsForDisplay(projects) {
    return projects
        .map((project, index) => {
            const key = String(project.id || '').toLowerCase();
            return {
                project,
                index,
                priority: PROJECT_PRIORITY_MAP.has(key) ? PROJECT_PRIORITY_MAP.get(key) : Number.MAX_SAFE_INTEGER
            };
        })
        .sort((a, b) => (a.priority !== b.priority ? a.priority - b.priority : a.index - b.index))
        .map((item) => item.project);
}

function initializeProjects(projects) {
    allProjects = orderProjectsForDisplay(Array.isArray(projects) ? projects : []);
    projectsExpanded = false;
    bindProjectsToggle();
    renderProjects();
}

function bindProjectsToggle() {
    if (isProjectsToggleBound) {
        return;
    }

    const toggleButton = document.getElementById('projects-toggle');
    if (!toggleButton) {
        return;
    }

    toggleButton.addEventListener('click', () => {
        projectsExpanded = !projectsExpanded;
        renderProjects();
    });

    isProjectsToggleBound = true;
}

function bindProjectFilters() {
    const container = document.getElementById('project-filters');
    if (!container) {
        return;
    }

    container.addEventListener('click', (event) => {
        const button = event.target.closest('.filter-pill');
        if (!button) {
            return;
        }

        const nextFilter = button.dataset.filter || 'all';
        if (nextFilter === activeFilter) {
            return;
        }

        activeFilter = nextFilter;
        projectsExpanded = nextFilter !== 'all';

        container.querySelectorAll('.filter-pill').forEach((pill) => {
            const isSelected = pill === button;
            pill.classList.toggle('active', isSelected);
            pill.setAttribute('aria-selected', String(isSelected));
        });

        renderProjects();
    });
}

function bindViewportRerender() {
    window.addEventListener('resize', () => {
        if (!latestContent) {
            return;
        }

        window.clearTimeout(viewportRerenderTimer);
        viewportRerenderTimer = window.setTimeout(() => {
            renderProjects();
            renderAchievements(latestContent.achievements || []);
        }, 140);
    });
}

function renderBrand(brandName) {
    const value = (brandName || '').trim() || 'BamietechDev';
    const parts = splitSuffix(value, 'Dev');

    setBrandNode(document.getElementById('nav-brand'), parts);
    setBrandNode(document.getElementById('footer-brand'), parts);
}

function splitSuffix(value, suffix) {
    if (value.endsWith(suffix) && value.length > suffix.length) {
        return { lead: value.slice(0, -suffix.length), tail: suffix };
    }
    return { lead: value, tail: '' };
}

function setBrandNode(node, parts) {
    if (!node) {
        return;
    }
    node.textContent = '';
    node.append(document.createTextNode(parts.lead));
    if (parts.tail) {
        const span = document.createElement('span');
        span.textContent = parts.tail;
        node.append(span);
    }
}

function renderHero(profile, resumeUrl) {
    const heroRoleLine = document.getElementById('hero-role-line');
    const heroTitle = document.getElementById('hero-title');
    const heroDescription = document.getElementById('hero-description');
    const heroMetrics = document.getElementById('hero-metrics');
    const heroResumeLink = document.getElementById('hero-resume-link');

    if (heroRoleLine) {
        heroRoleLine.textContent = '';
        const dot = document.createElement('span');
        dot.className = 'live-dot';
        dot.setAttribute('aria-hidden', 'true');
        const text = document.createElement('span');
        text.textContent = profile.roleLine || 'Software Engineer · AI Builder & Tinkerer';
        heroRoleLine.append(dot, text);
    }

    if (heroTitle) {
        const headline = (profile.heroHeadline || 'I build real products with AI & code.').trim();
        const marker = 'AI & code.';
        heroTitle.textContent = '';
        if (headline.includes(marker)) {
            const idx = headline.indexOf(marker);
            heroTitle.append(document.createTextNode(headline.slice(0, idx)));
            const span = document.createElement('span');
            span.textContent = marker;
            heroTitle.append(span);
            if (headline.slice(idx + marker.length)) {
                heroTitle.append(document.createTextNode(headline.slice(idx + marker.length)));
            }
        } else {
            heroTitle.textContent = headline;
        }
    }

    if (heroDescription) {
        heroDescription.textContent = profile.heroDescription || '';
    }

    if (heroResumeLink) {
        heroResumeLink.href = resumeUrl || 'assets/Ibrahim_Sobur_Bamidele_Resume.pdf';
    }

    if (heroMetrics) {
        heroMetrics.textContent = '';
        (profile.stats || []).slice(0, 3).forEach((item) => {
            const li = document.createElement('li');
            const strong = document.createElement('strong');
            strong.textContent = item.value || '';
            const span = document.createElement('span');
            span.textContent = item.label || '';
            li.append(strong, span);
            heroMetrics.append(li);
        });
    }
}

function renderAbout(aboutParagraphs) {
    const aboutText = document.getElementById('about-text');
    if (!aboutText) {
        return;
    }

    aboutText.textContent = '';
    (aboutParagraphs || []).forEach((paragraph) => {
        const p = document.createElement('p');
        p.textContent = paragraph;
        aboutText.append(p);
    });
}

function getFilteredProjects() {
    if (activeFilter === 'all') {
        return allProjects;
    }
    return allProjects.filter((project) => (project.category || 'saas') === activeFilter);
}

function renderProjects() {
    const projectsGrid = document.getElementById('projects-grid');
    const projectsActions = document.getElementById('projects-actions');
    const toggleButton = document.getElementById('projects-toggle');

    if (!projectsGrid) {
        return;
    }

    projectsGrid.textContent = '';
    const filtered = getFilteredProjects();

    if (!filtered.length) {
        projectsGrid.append(createEmptyState('No projects in this category yet.'));
        if (projectsActions) {
            projectsActions.style.display = 'none';
        }
        return;
    }

    const previewCount = activeFilter === 'all' ? getPreviewCount({ desktop: 6, mobile: 4 }) : filtered.length;
    const visibleProjects = projectsExpanded ? filtered : filtered.slice(0, previewCount);

    visibleProjects.forEach((project) => {
        const card = document.createElement('article');
        card.className = 'project-card';

        const imageWrap = document.createElement('div');
        imageWrap.className = 'project-image';

        const primaryUrl = project.liveUrl || project.repoUrl || '';
        const img = document.createElement('img');
        img.className = 'project-img';
        img.src = project.imageUrl || '';
        img.alt = `${project.name || 'Project'} — ${project.track || 'Software'} built by Ibrahim Sobur Bamidele (BamietechDev)`;
        img.decoding = 'async';

        if (primaryUrl) {
            const thumbLink = document.createElement('a');
            thumbLink.className = 'project-thumb-link';
            thumbLink.href = primaryUrl;
            thumbLink.target = '_blank';
            thumbLink.rel = 'noopener noreferrer';
            thumbLink.setAttribute('aria-label', project.installApp ? `Download ${project.name} Android app` : `Open ${project.name}`);
            if (project.installApp) {
                thumbLink.setAttribute('download', '');
            }
            thumbLink.append(img);
            imageWrap.append(thumbLink);
        } else {
            imageWrap.append(img);
        }

        const status = STATUS_META[project.status] || STATUS_META.pilot;
        const chip = document.createElement('span');
        chip.className = `status-chip ${status.className}`;
        chip.textContent = status.label;
        imageWrap.append(chip);

        const contentWrap = document.createElement('div');
        contentWrap.className = 'project-content';

        const titleRow = document.createElement('div');
        titleRow.className = 'project-title-row';

        const title = document.createElement('h3');
        title.textContent = project.name || 'Untitled Project';

        const track = document.createElement('span');
        track.className = 'project-track';
        track.textContent = project.track || 'Product';

        titleRow.append(title, track);

        const description = document.createElement('p');
        description.className = 'project-description';
        description.textContent = project.description || '';

        const tags = document.createElement('div');
        tags.className = 'project-tags';
        (project.tags || []).slice(0, 3).forEach((tagValue) => {
            const tag = document.createElement('span');
            tag.className = 'tag';
            tag.textContent = tagValue;
            tags.append(tag);
        });

        const actions = document.createElement('div');
        actions.className = 'project-actions';

        if (project.installApp && project.liveUrl) {
            const installBtn = document.createElement('a');
            installBtn.className = 'card-btn card-btn-install';
            installBtn.href = project.liveUrl;
            installBtn.target = '_blank';
            installBtn.rel = 'noopener noreferrer';
            installBtn.setAttribute('download', '');
            installBtn.setAttribute('aria-label', `Install ${project.name} Android APK by BamietechDev`);
            installBtn.innerHTML = '<i class="fas fa-download" aria-hidden="true"></i><span>Install App (APK)</span>';
            actions.append(installBtn);
        } else if (project.liveUrl) {
            const liveBtn = document.createElement('a');
            liveBtn.className = 'card-btn card-btn-primary';
            liveBtn.href = project.liveUrl;
            liveBtn.target = '_blank';
            liveBtn.rel = 'noopener noreferrer';
            const label = project.status === 'building' ? 'Live Preview' : 'Visit Site';
            liveBtn.setAttribute('aria-label', `${label} for ${project.name} by Ibrahim Sobur Bamidele`);
            liveBtn.innerHTML = `<span>${label}</span><i class="fas fa-arrow-up-right-from-square" aria-hidden="true"></i>`;
            actions.append(liveBtn);
        }

        if (project.repoUrl) {
            const repoBtn = document.createElement('a');
            repoBtn.className = 'card-btn card-btn-ghost';
            repoBtn.href = project.repoUrl;
            repoBtn.target = '_blank';
            repoBtn.rel = 'noopener noreferrer';
            repoBtn.setAttribute('aria-label', `View ${project.name} source code on GitHub`);
            repoBtn.innerHTML = '<i class="fab fa-github" aria-hidden="true"></i><span>GitHub</span>';
            actions.append(repoBtn);
        }

        contentWrap.append(titleRow, description, tags);
        if (actions.children.length) {
            contentWrap.append(actions);
        }

        card.append(imageWrap, contentWrap);
        projectsGrid.append(card);
    });

    if (projectsActions && toggleButton) {
        if (activeFilter !== 'all' || filtered.length <= previewCount) {
            projectsActions.style.display = 'none';
        } else {
            projectsActions.style.display = 'flex';
            toggleButton.textContent = projectsExpanded
                ? 'Show Fewer Projects'
                : `View More Projects (${filtered.length - previewCount} more)`;
        }
    }

    bindImageFallbacks();
}

function renderStatus(projects, availability) {
    const buildingList = document.getElementById('status-building-list');
    const availabilityList = document.getElementById('availability-list');

    if (buildingList) {
        buildingList.textContent = '';
        const activeBuilds = projects.filter((p) => p.status === 'building' || p.status === 'pilot');
        if (!activeBuilds.length) {
            buildingList.append(createEmptyState('No active building projects right now.'));
        } else {
            activeBuilds.slice(0, 5).forEach((project) => {
                const li = document.createElement('li');
                const head = document.createElement('div');
                head.className = 'status-item-head';

                const strong = document.createElement('strong');
                strong.textContent = project.name || 'Project';

                const status = STATUS_META[project.status] || STATUS_META.building;
                const badge = document.createElement('span');
                badge.className = `status-chip ${status.className}`;
                badge.style.position = 'static';
                badge.textContent = status.label;

                head.append(strong, badge);

                const p = document.createElement('p');
                p.textContent = project.description || '';

                li.append(head, p);

                const url = project.liveUrl || project.repoUrl;
                if (url) {
                    const link = document.createElement('a');
                    link.className = 'status-link';
                    link.href = url;
                    link.target = '_blank';
                    link.rel = 'noopener noreferrer';
                    link.innerHTML = `<span>${project.liveUrl ? 'Open preview' : 'View repository'}</span><i class="fas fa-arrow-up-right-from-square" aria-hidden="true"></i>`;
                    li.append(link);
                }

                buildingList.append(li);
            });
        }
    }

    if (availabilityList) {
        availabilityList.textContent = '';
        const items = Array.isArray(availability) ? availability : [];
        if (!items.length) {
            availabilityList.append(createEmptyState('Availability details will appear here.'));
        } else {
            items.forEach((item) => {
                const li = document.createElement('li');
                li.textContent = item;
                availabilityList.append(li);
            });
        }
    }
}

function renderExperience(experienceItems) {
    const timeline = document.getElementById('experience-timeline');
    if (!timeline) {
        return;
    }

    timeline.textContent = '';
    const items = Array.isArray(experienceItems) ? experienceItems : [];

    if (!items.length) {
        timeline.append(createEmptyState('No professional experience listed yet.'));
        return;
    }

    items.forEach((item) => {
        const article = document.createElement('article');
        article.className = 'timeline-item';

        const head = document.createElement('div');
        head.className = 'timeline-item-head';

        const left = document.createElement('div');
        const title = document.createElement('h4');
        title.className = 'timeline-item-title';
        title.textContent = item.role || 'Role';

        const company = document.createElement('span');
        company.className = 'timeline-item-company';
        company.textContent = item.company || '';

        left.append(title, company);

        const duration = document.createElement('span');
        duration.className = 'timeline-item-duration';
        duration.textContent = item.duration || '';

        head.append(left, duration);

        const ul = document.createElement('ul');
        ul.className = 'timeline-item-bullets';
        (item.bullets || []).forEach((text) => {
            const li = document.createElement('li');
            li.textContent = text;
            ul.append(li);
        });

        article.append(head, ul);
        timeline.append(article);
    });
}

function renderEducation(educationItems) {
    const grid = document.getElementById('education-grid');
    if (!grid) {
        return;
    }

    grid.textContent = '';
    const items = Array.isArray(educationItems) ? educationItems : [];
    if (!items.length) {
        grid.append(createEmptyState('No education items listed yet.'));
        return;
    }

    items.forEach((item) => {
        const card = document.createElement('article');
        card.className = 'education-card';

        const icon = document.createElement('i');
        icon.className = item.icon || 'fas fa-graduation-cap';
        icon.setAttribute('aria-hidden', 'true');

        const wrap = document.createElement('div');
        const title = document.createElement('h4');
        title.textContent = item.title || 'Education';

        const institution = document.createElement('p');
        institution.className = 'institution';
        institution.textContent = item.institution || '';

        const duration = document.createElement('p');
        duration.className = 'duration';
        duration.textContent = item.duration || '';

        wrap.append(title, institution, duration);
        card.append(icon, wrap);
        grid.append(card);
    });
}

function renderAchievements(achievements) {
    const grid = document.getElementById('achievement-grid');
    const toggleSlot = document.getElementById('achievements-toggle-slot');
    if (!grid) {
        return;
    }

    grid.textContent = '';
    if (toggleSlot) {
        toggleSlot.textContent = '';
    }

    const items = Array.isArray(achievements) ? achievements : [];
    if (!items.length) {
        grid.append(createEmptyState('No achievements listed yet.'));
        return;
    }

    const previewCount = getPreviewCount({ desktop: 6, mobile: 4 });
    const visible = achievementsExpanded ? items : items.slice(0, previewCount);

    visible.forEach((item) => {
        const card = document.createElement('article');
        card.className = 'achievement-card';

        const title = document.createElement('h3');
        title.textContent = item.title || 'Achievement';

        const desc = document.createElement('p');
        desc.textContent = item.description || '';

        card.append(title, desc);
        grid.append(card);
    });

    if (items.length > previewCount && toggleSlot) {
        const row = document.createElement('div');
        row.className = 'section-toggle-row';
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'section-see-more';
        button.textContent = achievementsExpanded ? 'Show less' : `See more (${items.length - previewCount})`;
        button.addEventListener('click', () => {
            achievementsExpanded = !achievementsExpanded;
            renderAchievements(items);
        });
        row.append(button);
        toggleSlot.append(row);
    }
}

function renderContact(contact) {
    const setLink = (id, labelId, href, label) => {
        const anchor = document.getElementById(id);
        const labelNode = labelId ? document.getElementById(labelId) : null;
        if (anchor && href) anchor.href = href;
        if (labelNode && label) labelNode.textContent = label;
    };

    setLink('contact-whatsapp', 'contact-whatsapp-label', contact.whatsapp?.url, contact.whatsapp?.label);
    setLink('contact-email', 'contact-email-label', `mailto:${contact.email || ''}`, contact.email);
    setLink('contact-twitter', 'contact-twitter-label', contact.twitter?.url, contact.twitter?.label);
    setLink('contact-github', 'contact-github-label', contact.github?.url, contact.github?.label);

    setLink('footer-whatsapp', null, contact.whatsapp?.url);
    setLink('footer-twitter', null, contact.twitter?.url);
    setLink('footer-facebook', null, contact.facebook?.url);
    setLink('footer-github', null, contact.github?.url);
}

function bindNavigation() {
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('nav-menu');
    const navbar = document.getElementById('navbar');
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('main section[id]');

    const closeMobileMenu = () => {
        if (!hamburger || !navMenu) return;
        hamburger.classList.remove('active');
        hamburger.setAttribute('aria-expanded', 'false');
        navMenu.classList.remove('active');
    };

    if (hamburger && navMenu) {
        hamburger.addEventListener('click', (event) => {
            event.stopPropagation();
            const isOpen = hamburger.classList.toggle('active');
            navMenu.classList.toggle('active', isOpen);
            hamburger.setAttribute('aria-expanded', String(isOpen));
        });

        navMenu.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', closeMobileMenu);
        });

        document.addEventListener('click', (event) => {
            if (!navbar?.contains(event.target)) {
                closeMobileMenu();
            }
        });

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') {
                closeMobileMenu();
            }
        });
    }

    const highlightNavLink = () => {
        let activeSection = '';
        const navOffset = (navbar ? navbar.offsetHeight : 64) + 36;

        sections.forEach((section) => {
            const top = section.offsetTop - navOffset;
            const bottom = top + section.offsetHeight;
            if (window.scrollY >= top && window.scrollY < bottom) {
                activeSection = section.id;
            }
        });

        navLinks.forEach((link) => {
            const href = link.getAttribute('href');
            link.classList.toggle('active', href === `#${activeSection}`);
        });
    };

    const onScroll = () => {
        if (navbar) {
            navbar.classList.toggle('scrolled', window.scrollY > 12);
        }
        highlightNavLink();
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
}

function bindBackToTop() {
    const button = document.getElementById('backToTop');
    if (!button) return;

    window.addEventListener('scroll', () => {
        button.classList.toggle('visible', window.scrollY > 360);
    }, { passive: true });

    button.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

function bindContactForm(contactEmail) {
    const contactForm = document.getElementById('contactForm');
    if (!contactForm) return;

    contactForm.addEventListener('submit', async (event) => {
        event.preventDefault();

        const submitButton = contactForm.querySelector('button[type="submit"]');
        const originalText = submitButton ? submitButton.textContent : 'Send Message';

        if (submitButton) {
            submitButton.disabled = true;
            submitButton.textContent = 'Sending...';
        }

        try {
            const response = await fetch('https://formspree.io/f/xyzbblen', {
                method: 'POST',
                body: new FormData(contactForm),
                headers: { Accept: 'application/json' }
            });

            if (!response.ok) {
                throw new Error('Formspree request failed');
            }

            showNotification('Message sent. I will get back to you shortly.', 'success');
            contactForm.reset();
        } catch (error) {
            console.error(error);
            showNotification(`Could not send message. Please email ${contactEmail || 'bamiebot@gmail.com'}.`, 'error');
        } finally {
            if (submitButton) {
                submitButton.disabled = false;
                submitButton.textContent = originalText;
            }
        }
    });
}

function showNotification(message, type) {
    document.querySelector('.form-notification')?.remove();

    const notification = document.createElement('div');
    notification.className = `form-notification ${type}`;
    notification.innerHTML = `
        <span>${escapeHtml(message)}</span>
        <button type="button" class="notification-close" aria-label="Close notification">&times;</button>
    `;

    notification.style.cssText = `
        position: fixed;
        top: 80px;
        right: 16px;
        max-width: 340px;
        z-index: 1200;
        background: ${type === 'success' ? '#00b970' : '#ff6f3c'};
        color: #ffffff;
        padding: 13px 16px;
        border-radius: 12px;
        box-shadow: 0 14px 28px rgba(4, 22, 46, 0.22);
        display: flex;
        align-items: center;
        gap: 10px;
        animation: slideInRight 0.22s ease;
    `;

    const closeBtn = notification.querySelector('.notification-close');
    closeBtn.style.cssText = 'border:none;background:transparent;color:inherit;font-size:1.15rem;cursor:pointer;margin-left:auto;';
    closeBtn.addEventListener('click', () => notification.remove());

    document.body.appendChild(notification);
    window.setTimeout(() => {
        if (notification.isConnected) notification.remove();
    }, 5000);
}

function bindImageFallbacks() {
    document.querySelectorAll('.project-img').forEach((img) => {
        img.onerror = () => {
            img.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODAwIiBoZWlnaHQ9IjUwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjNmOGZmIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJTcGFjZSBHcm90ZXNrLCBzYW5zLXNlcmlmIiBmb250LXNpemU9IjI0IiBmaWxsPSIjMmM0NDY2IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkeT0iLjNlbSI+UHJvamVjdCBQcmV2aWV3PC90ZXh0Pjwvc3ZnPg==';
        };
    });
}

function bindGithubChartFallback() {
    const img = document.getElementById('github-chart-img');
    const card = document.getElementById('github-stats-card');
    if (!img || !card) return;
    img.addEventListener('error', () => {
        const wrap = card.querySelector('.github-chart-wrapper');
        if (wrap) {
            wrap.innerHTML = '<p class="empty-state">Contribution graph unavailable right now. View live commits on GitHub.</p>';
        }
    });
}

function updateYear() {
    const yearNode = document.getElementById('year');
    if (yearNode) {
        yearNode.textContent = String(new Date().getFullYear());
    }
}

function getPreviewCount({ desktop, mobile }) {
    return window.matchMedia('(max-width: 640px)').matches ? mobile : desktop;
}

function createEmptyState(message) {
    const item = document.createElement('p');
    item.className = 'empty-state';
    item.textContent = message;
    return item;
}

function escapeHtml(value) {
    return String(value || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}
