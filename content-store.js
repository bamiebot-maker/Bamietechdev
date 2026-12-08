(() => {
    const STORAGE_KEY = 'bamietech_portfolio_content_v7';
    const LEGACY_STORAGE_KEYS = [
        'bamietech_portfolio_content_v6',
        'bamietech_portfolio_content_v5',
        'bamietech_portfolio_content',
        'bamietech_portfolio_content_v3',
        'bamietech_portfolio_content_v2',
        'bamietech_portfolio_content_v1'
    ];

    const RETIRED_PROJECT_IDS = new Set([
        'owlvault',
        'fud-security-portal',
        'fudblo',
        'cognitivia',
        'push-or-pass',
        'silentcall',
        'kestrelpay',
        'spoovault'
    ]);

    const DEFAULT_CONTENT = {
        profile: {
            brandName: 'BamietechDev',
            fullName: 'Ibrahim Sobur Bamidele',
            heroTag: 'Open to product, AI & Web3 builds',
            roleLine: 'Software Engineer · AI Builder & Tinkerer',
            heroHeadline: 'I build real products with AI & code.',
            heroDescription: 'A software engineer and tinkerer building practical Web2 & Web3 tools with AI—turning everyday ideas into products people rely on.',
            aboutParagraphs: [
                'I am Ibrahim Sobur Bamidele, a final-year Software Engineering student from Ekiti State, Nigeria—having lived in Akure and now building out of Dutse.',
                'I love tinkering with AI tools and modern web tech to move fast from rough ideas to working products—whether that means helping restaurants take direct orders, helping schools run online, or making Web3 feel invisible to everyday users.',
                'Beyond shipping apps, I have completed a 6-month software engineering internship at Northdemy Limited, learn Product Management at IDICE StackStart, and currently serve as President of the Yoruba Students’ Union (YOSU) at Federal University Dutse.'
            ],
            stats: [
                { value: '18+', label: 'Products shipped & building' },
                { value: '3+', label: 'Years of tinkering & code' },
                { value: '6+', label: 'Hackathons & OSS sprints' }
            ]
        },
        contact: {
            whatsapp: {
                label: '+2349129324801',
                url: 'https://wa.me/2349129324801'
            },
            email: 'bamiebot@gmail.com',
            twitter: {
                label: '@bamietech_dev',
                url: 'https://x.com/bamietech_dev'
            },
            facebook: {
                label: 'Bamietech',
                url: 'https://web.facebook.com/bamietech'
            },
            github: {
                label: 'bamiebot-maker',
                url: 'https://github.com/bamiebot-maker/'
            },
            resumeUrl: 'assets/Ibrahim_Sobur_Bamidele_Resume.pdf'
        },
        availability: [
            'Freelance & Product Builds: Helping founders and businesses launch fast, reliable web apps.',
            'AI Tinkering & Rapid MVPs: Turning rough concepts into testable products in days, not months.',
            'Web3 & Startup Squads: Open to collaborative engineering, product fellowships, and hackathons.'
        ],
        projects: [
            {
                id: 'rorder',
                name: 'Rorder',
                description: 'Helps restaurants take online food orders directly from customers without losing commissions to delivery apps, while keeping the kitchen and delivery riders in sync.',
                status: 'pilot',
                category: 'saas',
                track: 'SaaS',
                imageUrl: 'img/projects/rorder.jpg',
                liveUrl: '',
                repoUrl: 'https://github.com/bits-agency/rorder',
                tags: ['Direct Ordering', 'Kitchen & Riders', 'Zero Commission']
            },
            {
                id: 'echoed',
                name: 'echoEd',
                description: 'Gives Nigerian nursery, primary, and secondary schools their own online portal for admissions, school fee receipts, report cards, and parent updates.',
                status: 'live',
                category: 'saas',
                track: 'SaaS',
                imageUrl: 'img/projects/echoed.jpg',
                liveUrl: 'https://echoed.bamietech.com.ng/',
                repoUrl: 'https://github.com/bits-agency/EchoEd',
                tags: ['School SaaS', '15-Day Trial', 'Bursary & Results']
            },
            {
                id: 'mims',
                name: 'MIMS',
                description: 'Official school website and digital portal for MSSN Islamic Model Schools Akure, helping parents and staff handle admissions, results, fees, and announcements online.',
                status: 'live',
                category: 'saas',
                track: 'EdTech',
                imageUrl: 'img/projects/mims.jpg',
                liveUrl: 'https://mims.sch.ng',
                repoUrl: '',
                tags: ['Live School', 'Admissions', 'Parent Portal']
            },
            {
                id: 'servant',
                name: 'Servant',
                description: 'Connects busy individuals and families abroad with trusted local runners for everyday errands, releasing payment safely only after delivery is confirmed.',
                status: 'building',
                category: 'saas',
                track: 'Marketplace',
                imageUrl: 'img/projects/servant.jpg',
                liveUrl: 'https://servant-errand-app.web.app',
                repoUrl: '',
                tags: ['Errands', 'Preview Live', 'In Progress']
            },
            {
                id: 'kweze',
                name: 'Kweze',
                description: 'Helps market traders and savings groups run fair, transparent group savings together using simple voice commands while protecting their money against inflation.',
                status: 'building',
                category: 'web3',
                track: 'Web3',
                imageUrl: 'img/projects/kweze.jpg',
                liveUrl: 'https://kweze.web.app',
                repoUrl: 'https://github.com/bamiebot-maker/kweze',
                tags: ['Group Savings', 'Voice-First', 'Web3']
            },
            {
                id: 'ogalandlord',
                name: 'OgaLandlord',
                description: 'Protects rental caution deposits so landlords cannot unfairly withhold refunds while tenants earn steady returns over the course of their lease.',
                status: 'live',
                category: 'web3',
                track: 'Web3',
                imageUrl: 'img/projects/ogalandlord.jpg',
                liveUrl: 'https://ogalandlord.web.app',
                repoUrl: 'https://github.com/bamiebot-maker/ogalanlod',
                tags: ['Rent Protection', 'Escrow', 'Web3']
            },
            {
                id: 'ipin',
                name: 'IPIN',
                description: 'Makes group dining stress-free by letting friends open a shared link, pick what they ordered, and pay their exact share directly without one person chasing transfers.',
                status: 'live',
                category: 'web3',
                track: 'Web3',
                imageUrl: 'img/projects/ipin.jpg',
                liveUrl: 'https://ipin.web.app',
                repoUrl: 'https://github.com/bamiebot-maker/ipin',
                tags: ['Bill Splitting', 'Receipt Check', 'Web3']
            },
            {
                id: 'kofu',
                name: 'Kofu',
                description: 'Turns everyday written promises and work agreements between two people into tracked commitments that pay out automatically once the work is delivered.',
                status: 'live',
                category: 'web3',
                track: 'Web3',
                imageUrl: 'img/projects/kofu.jpg',
                liveUrl: 'https://kofu-stellar.web.app/',
                repoUrl: 'https://github.com/spoo-vault/kofu',
                tags: ['Agreements', 'Auto Payout', 'Web3']
            },
            {
                id: 'kpay',
                name: 'Kpay',
                description: 'Lets users set simple payment rules ahead of time—such as paying on a chosen date or when fees are lowest—so transfers happen automatically.',
                status: 'live',
                category: 'web3',
                track: 'Web3',
                imageUrl: 'img/projects/kpay.jpg',
                liveUrl: 'https://kpay-stellar.web.app/',
                repoUrl: 'https://github.com/bamiebot-maker/kpay',
                tags: ['Scheduled Pay', 'Automation', 'Web3']
            },
            {
                id: 'hierkey',
                name: 'Hierkey',
                description: 'A private digital vault for important documents and assets that stays under your control while active and safely passes access to trusted family members in an emergency.',
                status: 'live',
                category: 'web3',
                track: 'Web3',
                imageUrl: 'img/projects/hierkey.jpg',
                liveUrl: 'https://hierkey.web.app',
                repoUrl: 'https://github.com/bamiebot-maker/hierkey',
                tags: ['Digital Vault', 'Inheritance', 'Web3']
            },
            {
                id: 'p-zeh',
                name: 'p-zeh',
                description: 'Brings the Nigerian party money-spraying tradition online so guests can spray from their phones and watch celebrations appear live on the venue big screen.',
                status: 'live',
                category: 'web3',
                track: 'Web3',
                imageUrl: 'img/projects/pzeh.jpg',
                liveUrl: 'https://pee-zeh.web.app',
                repoUrl: '',
                tags: ['Live Events', 'Instant Payout', 'Web3']
            },
            {
                id: 'yosu',
                name: 'YOSU Portal',
                description: 'Official student union portal for the Yoruba Students’ Union (FUD Chapter), sharing union news, constitution access, leadership directory, and member registration.',
                status: 'live',
                category: 'campus',
                track: 'Community',
                imageUrl: 'img/projects/yosu.jpg',
                liveUrl: 'https://yosufud.org.ng',
                repoUrl: 'https://github.com/bamiebot-maker/yosu',
                tags: ['Student Portal', 'Governance', 'Membership']
            },
            {
                id: 'mynavio',
                name: 'MyNavio',
                description: 'Helps university students locate buildings on campus quickly and access course handouts, study resources, and student marketplace listings in one place.',
                status: 'live',
                category: 'campus',
                track: 'Campus',
                imageUrl: 'img/projects/mynavio.jpg',
                liveUrl: 'https://mynavio.web.app',
                repoUrl: 'https://github.com/bamiebot-maker/myfudnavio',
                tags: ['Campus Map', 'Handouts', 'Student Life']
            },
            {
                id: 'bamiedata',
                name: 'Bamiedata',
                description: 'Mobile app for fast, everyday airtime top-ups, data bundles, and utility bill payments with simple customer support.',
                status: 'live',
                category: 'saas',
                track: 'Android App',
                imageUrl: 'img/projects/bamiedata.jpg',
                liveUrl: 'https://github.com/Coach-Bamie/app.bamiedata/releases/download/v1.0/Bamiedata_1_1.0.1.apk',
                repoUrl: 'https://github.com/Coach-Bamie/app.bamiedata/releases/tag/v1.0',
                installApp: true,
                tags: ['Android APK', 'Airtime & Data', 'Direct Install']
            },
            {
                id: 'abovert',
                name: 'AboVert',
                description: 'Lets farmers and gardeners snap a plant leaf to spot diseases early and get practical steps to protect their crops before damage spreads.',
                status: 'live',
                category: 'ai',
                track: 'AI & AgriTech',
                imageUrl: 'img/projects/abovert.png',
                liveUrl: 'https://abovert.web.app',
                repoUrl: 'https://github.com/bamiebot-maker/AboVert',
                tags: ['AI', 'Plant Health', 'AgriTech']
            },
            {
                id: 'cholerai',
                name: 'Cholerai',
                description: 'Early cholera risk and symptom checker built to help communities and health responders spot warning signs faster.',
                status: 'live',
                category: 'ai',
                track: 'AI & Health',
                imageUrl: 'img/projects/cholerai.png',
                liveUrl: 'https://chorai.web.app',
                repoUrl: 'https://github.com/bamiebot-maker/cholerai',
                tags: ['AI', 'HealthTech', 'Early Detection']
            },
            {
                id: 'mindpal',
                name: 'Mindpal',
                description: 'Guided mental wellness companion offering friendly check-ins and supportive daily reflections.',
                status: 'pilot',
                category: 'ai',
                track: 'AI Wellness',
                imageUrl: 'img/projects/mindpal.jpg',
                liveUrl: 'https://bit.ly/mind_pal/',
                repoUrl: '',
                tags: ['AI', 'Wellness', 'Prototype']
            },
            {
                id: 'logie-app',
                name: 'Logie App',
                description: 'Student hostel and rental apartment management platform designed to simplify room listings, rent tracking, and tenant records.',
                status: 'building',
                category: 'saas',
                track: 'PropTech',
                imageUrl: 'img/projects/logie.jpg',
                liveUrl: '',
                repoUrl: 'https://github.com/bamiebot-maker/lodgie-hostel-app',
                tags: ['Hostels', 'Rentals', 'In Progress']
            }
        ],
        achievements: [
            {
                id: 'yosu-president-fud',
                title: "President, Yoruba Students' Union (YOSU), FUD",
                description: 'Currently serving as President of the Yoruba Students’ Union at Federal University Dutse, leading student welfare, governance, and community initiatives.'
            },
            {
                id: 'ach-blockdag',
                title: 'Winner, BlockDAG Buildathon',
                description: 'First place winner in the BlockDAG ecosystem buildathon.'
            },
            {
                id: 'owner-bamiedata',
                title: 'Founder of Bamiedata',
                description: 'Built and launched an Android VTU app serving daily airtime and data users.'
            },
            {
                id: 'team-leader-eagle-devs',
                title: 'Team Leader at Eagle Devs',
                description: 'Lead student developer teams across product builds and rapid hackathon sprints.'
            },
            {
                id: 'top-devcrib-alpha',
                title: 'Top 1 (DevCrib Alpha) & Top 2 DevCrib',
                description: 'Recognized among the leading student builders in the DevCrib community at FUD.'
            },
            {
                id: 'fessu-senator',
                title: 'FESSU Senator, Federal University Dutse',
                description: 'Represented Ekiti students in student governance and leadership initiatives.'
            },
            {
                id: 'secretary-general-msso',
                title: 'Secretary General, MSSO B-Zone',
                description: 'Coordinated administration and execution across zonal student operations.'
            },
            {
                id: 'member-gdg-fud',
                title: 'Active Member, GDG FUD',
                description: 'Collaborating and mentoring peers through Google Developer Group events.'
            },
            {
                id: 'ach-se-hub',
                title: 'Software Engineering (Programming Hub)',
                description: 'Certified in software engineering fundamentals.'
            },
            {
                id: 'ach-tribex',
                title: 'Tribe X Full Stack Dev Training',
                description: 'Graduated from intensive Tribe X web development training.'
            },
            {
                id: 'ach-huawei',
                title: 'Huawei AI Bootcamp',
                description: 'Completed specialized training in AI concepts and practical applications.'
            },
            {
                id: 'ach-boosha',
                title: 'Boosha Certification',
                description: 'Certified blockchain developer and ecosystem participant.'
            }
        ],
        education: [
            {
                id: 'fud-software',
                icon: 'fas fa-graduation-cap',
                title: 'B.Sc. Software Engineering',
                institution: 'Federal University Dutse',
                duration: 'Final Year Student'
            },
            {
                id: 'idice-pm',
                icon: 'fas fa-compass',
                title: 'Product Management Fellowship',
                institution: 'IDICE StackStart',
                duration: 'Ongoing'
            },
            {
                id: 'trybe-bootcamp',
                icon: 'fas fa-laptop-code',
                title: 'Full-Stack Web Development',
                institution: 'Trybe_X Bootcamp',
                duration: '2024'
            },
            {
                id: 'huawei-ai',
                icon: 'fas fa-robot',
                title: 'Huawei AI Bootcamp',
                institution: 'Huawei ICT Academy',
                duration: '2025'
            },
            {
                id: 'boosha-web3',
                icon: 'fas fa-cubes',
                title: 'Blockchain Developer Track',
                institution: 'Boosha Certification',
                duration: 'Certified'
            }
        ],
        experience: [
            {
                id: 'exp-idice',
                role: 'Product Management Fellow',
                company: 'IDICE StackStart',
                duration: 'Current',
                bullets: [
                    'Learning user discovery, product roadmapping, prioritization, and go-to-market thinking.',
                    'Applying structured product management frameworks alongside hands-on AI & software building.'
                ]
            },
            {
                id: 'exp-northdemy',
                role: 'Software Development Intern (SIWES / IT)',
                company: 'Northdemy Limited',
                duration: 'Completed · 6 Months',
                bullets: [
                    'Completed a 6-month industrial training placement contributing to real-world web products.',
                    'Built user-facing features, documented API contracts and changelogs, and collaborated across frontend and backend teams.'
                ]
            },
            {
                id: 'exp-kindlepath',
                role: 'Software Developer',
                company: 'KindlePath Initiative',
                duration: '2026 - Present',
                bullets: [
                    'Built and maintained responsive web applications with clean, accessible user experiences.',
                    'Collaborated with cross-functional teammates to ship custom digital products on schedule.'
                ]
            },
            {
                id: 'exp-drips-grantfox',
                role: 'Open Source & Web3 Contributor',
                company: 'Drips & Grantfox',
                duration: '2025 - Present',
                bullets: [
                    'Contributed features and bug fixes across decentralized funding and Web3 ecosystem repositories.',
                    'Collaborated with maintainers on pull requests, testing, and African payment tooling.'
                ]
            }
        ]
    };

    const deepClone = (value) => JSON.parse(JSON.stringify(value));

    const buildId = (prefix = 'item') => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    const ensureArray = (value) => (Array.isArray(value) ? value : []);

    const slugify = (value) => String(value || '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '');

    const getCanonicalProjectKey = (project) => {
        const id = slugify(project && project.id);
        const name = slugify(project && project.name);
        const liveUrl = slugify(project && project.liveUrl);
        const repoUrl = slugify(project && project.repoUrl);
        const haystack = `${id} ${name} ${liveUrl} ${repoUrl}`;

        if (haystack.includes('rorder')) return 'rorder';
        if (haystack.includes('echoed')) return 'echoed';
        if (haystack.includes('mims')) return 'mims';
        if (haystack.includes('servant')) return 'servant';
        if (haystack.includes('kweze')) return 'kweze';
        if (haystack.includes('ogalandlord') || haystack.includes('ogalanlod')) return 'ogalandlord';
        if (haystack.includes('ipin')) return 'ipin';
        if (haystack.includes('kofu')) return 'kofu';
        if (haystack.includes('kpay')) return 'kpay';
        if (haystack.includes('hierkey')) return 'hierkey';
        if (haystack.includes('pzeh') || haystack.includes('peezeh')) return 'p-zeh';
        if (haystack.includes('yosu')) return 'yosu';
        if (haystack.includes('mynavio') || haystack.includes('myfudnavio')) return 'mynavio';
        if (haystack.includes('bamiedata')) return 'bamiedata';
        if (haystack.includes('abovert')) return 'abovert';
        if (haystack.includes('cholerai') || haystack.includes('chorai')) return 'cholerai';
        if (haystack.includes('mindpal')) return 'mindpal';
        if (haystack.includes('logie') || haystack.includes('lodgie')) return 'logie-app';
        if (haystack.includes('spoovault') || haystack.includes('spoolvault')) return 'spoovault';
        if (haystack.includes('kestrelpay')) return 'kestrelpay';
        if (haystack.includes('owlvault')) return 'owlvault';
        if (haystack.includes('fudsecurity')) return 'fud-security-portal';
        if (haystack.includes('cognitivia')) return 'cognitivia';
        if (haystack.includes('pushorpass')) return 'push-or-pass';
        if (haystack.includes('silentcall')) return 'silentcall';
        if (haystack.includes('fudblo')) return 'fudblo';
        return id || '';
    };

    const sanitizeProjects = (projects) => ensureArray(projects)
        .filter((project) => project && !RETIRED_PROJECT_IDS.has(getCanonicalProjectKey(project)));

    const clearLegacyStorage = () => {
        LEGACY_STORAGE_KEYS.forEach((key) => localStorage.removeItem(key));
    };

    const normalizeProjectStatus = (status) => {
        const safe = String(status || '').toLowerCase();
        if (safe === 'live' || safe === 'building' || safe === 'pilot') {
            return safe;
        }
        return 'pilot';
    };

    const normalizeContent = (raw) => {
        const base = deepClone(DEFAULT_CONTENT);
        const data = raw && typeof raw === 'object' ? raw : {};

        const mergeListById = (cachedList, defaultList) => {
            const list = [...ensureArray(cachedList)];
            const ids = new Set(list.map(item => item.id).filter(Boolean));
            defaultList.forEach(item => {
                if (!ids.has(item.id)) {
                    list.push(item);
                } else {
                    const index = list.findIndex(c => c.id === item.id);
                    if (index !== -1) {
                        list[index] = { ...item, ...list[index] };
                    }
                }
            });
            return list;
        };

        const profile = data.profile && typeof data.profile === 'object' ? data.profile : {};
        base.profile = {
            ...base.profile,
            ...profile,
            aboutParagraphs: Array.isArray(profile.aboutParagraphs) && profile.aboutParagraphs.length
                ? profile.aboutParagraphs.filter(Boolean).slice(0, 4)
                : deepClone(base.profile.aboutParagraphs),
            stats: Array.isArray(profile.stats) && profile.stats.length
                ? profile.stats.slice(0, 3).map((item) => ({
                    value: (item && item.value) || '',
                    label: (item && item.label) || ''
                }))
                : deepClone(base.profile.stats)
        };

        const contact = data.contact && typeof data.contact === 'object' ? data.contact : {};
        if (contact.resumeUrl === 'assets/Ibrahim_Bamidele_Resume.pdf') {
            contact.resumeUrl = 'assets/Ibrahim_Sobur_Bamidele_Resume.pdf';
        }
        base.contact = {
            ...base.contact,
            ...contact,
            whatsapp: {
                ...base.contact.whatsapp,
                ...(contact.whatsapp && typeof contact.whatsapp === 'object' ? contact.whatsapp : {})
            },
            twitter: {
                ...base.contact.twitter,
                ...(contact.twitter && typeof contact.twitter === 'object' ? contact.twitter : {})
            },
            facebook: {
                ...base.contact.facebook,
                ...(contact.facebook && typeof contact.facebook === 'object' ? contact.facebook : {})
            },
            github: {
                ...base.contact.github,
                ...(contact.github && typeof contact.github === 'object' ? contact.github : {})
            }
        };

        base.availability = Array.isArray(data.availability) && data.availability.length
            ? data.availability.filter(Boolean)
            : deepClone(DEFAULT_CONTENT.availability);

        base.projects = Array.isArray(data.projects)
            ? sanitizeProjects(mergeListById(data.projects, DEFAULT_CONTENT.projects)).map((project) => {
                const canonicalKey = getCanonicalProjectKey(project);
                const id = canonicalKey || project.id || buildId('project');
                return {
                    id,
                    name: project.name || 'Untitled Project',
                    description: project.description || '',
                    status: normalizeProjectStatus(project.status),
                    category: project.category || 'saas',
                    track: project.track || 'Product',
                    imageUrl: project.imageUrl || '',
                    liveUrl: project.liveUrl || '',
                    repoUrl: project.repoUrl || '',
                    installApp: Boolean(project.installApp),
                    tags: ensureArray(project.tags).filter(Boolean)
                };
            })
            : sanitizeProjects(deepClone(DEFAULT_CONTENT.projects));

        base.achievements = Array.isArray(data.achievements)
            ? mergeListById(data.achievements, DEFAULT_CONTENT.achievements).map((item) => ({
                id: item.id || buildId('achievement'),
                title: item.title || 'Untitled Achievement',
                description: item.description || ''
            }))
            : deepClone(DEFAULT_CONTENT.achievements);

        base.education = Array.isArray(data.education)
            ? mergeListById(data.education, DEFAULT_CONTENT.education).map((item) => ({
                id: item.id || buildId('education'),
                icon: item.icon || 'fas fa-graduation-cap',
                title: item.title || 'Untitled Training',
                institution: item.institution || '',
                duration: item.duration || ''
            }))
            : deepClone(DEFAULT_CONTENT.education);

        base.experience = Array.isArray(data.experience)
            ? mergeListById(data.experience, DEFAULT_CONTENT.experience).map((item) => ({
                id: item.id || buildId('experience'),
                role: item.role || '',
                company: item.company || '',
                duration: item.duration || '',
                bullets: ensureArray(item.bullets).filter(Boolean)
            }))
            : deepClone(DEFAULT_CONTENT.experience);

        return base;
    };

    const getContent = () => {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            clearLegacyStorage();
            if (!raw) {
                return deepClone(DEFAULT_CONTENT);
            }

            return normalizeContent(JSON.parse(raw));
        } catch (error) {
            console.error('Failed to parse portfolio content from storage:', error);
            return deepClone(DEFAULT_CONTENT);
        }
    };

    const saveContent = (content) => {
        const normalized = normalizeContent(content);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
        clearLegacyStorage();
        return normalized;
    };

    const resetContent = () => {
        localStorage.removeItem(STORAGE_KEY);
        clearLegacyStorage();
        return deepClone(DEFAULT_CONTENT);
    };

    window.PortfolioContentStore = {
        STORAGE_KEY,
        LEGACY_STORAGE_KEYS: deepClone(LEGACY_STORAGE_KEYS),
        DEFAULT_CONTENT: deepClone(DEFAULT_CONTENT),
        getContent,
        saveContent,
        resetContent,
        deepClone,
        buildId,
        normalizeProjectStatus
    };
})();
