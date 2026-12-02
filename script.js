/* =========================================
   DATA DEFAULT PORTOFOLIO TJKT
   ========================================= */
const DEFAULT_PORTFOLIO_DATA = {
    texts: {
        brandName: 'Hkmmz',
        navHome: 'Beranda',
        navAbout: 'Tentang & Keahlian',
        navProjects: 'Tugas Projek',
        navContact: 'Kontak',
        heroPill: 'Portofolio Digital • TJKT',
        heroName: 'Fioreyhan Radhita Rahman Hakim',
        heroRole: 'Siswa Jurusan Teknik Jaringan Komputer & Telekomunikasi',
        heroDesc: '',
        btnExplore: 'Jelajahi Tugas Projek',
        btnContactHero: 'Hubungi Saya',
        aboutTitle: 'Tentang Saya & Keahlian',
        aboutKicker: 'PROFIL TEKNISI',
        aboutProfileTitle: 'Profil Singkat',
        aboutProfileDesc: 'Saya adalah pelajar SMK jurusan Teknik Jaringan Komputer dan Telekomunikasi (TJKT) yang memiliki antusiasme tinggi di bidang administrasi jaringan, Linux Server, Fiber Optik, dan keamanan siber dasar. Terbiasa melakukan konfigurasi perangkat keras jaringan serta troubleshooting konektivitas.',
        footerText: 'Portofolio TJKT - Hakimm'
    },
    deletedTextKeys: [],
    profileImage: '',
    bgImage: '',
    semesters: [
        { id: 'sem1', name: 'Semester 1' },
        { id: 'sem2', name: 'Semester 2' },
        { id: 'sem3', name: 'Semester 3' }
    ],
    projects: [
        {
            id: 'proj_1',
            semesterId: 'sem1',
            title: 'Konfigurasi Jaringan Dasar & Routing',
            category: 'Networking',
            teacher: 'Pak Hakim',
            desc: 'Implementasi topologi jaringan lokal menggunakan MikroTik dan simulasi Cisco Packet Tracer.',
            mediaType: 'image',
            mediaUrl: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1000&q=80',
            linkUrl: ''
        }
    ],
    skills: [
        {
            id: 'skill_1',
            icon: 'fa-solid fa-network-wired',
            title: 'Routing & Switching',
            desc: 'Konfigurasi MikroTik (MTCNA), Cisco Packet Tracer, VLAN, OSPF, dan Manajemen Bandwidth.'
        },
        {
            id: 'skill_2',
            icon: 'fa-solid fa-server',
            title: 'System Administration',
            desc: 'Instalasi & konfigurasi Linux Debian/Ubuntu Server (DNS, DHCP, Web Server, Mail Server).'
        },
        {
            id: 'skill_3',
            icon: 'fa-solid fa-wave-square',
            title: 'Fiber Optik (FTTH)',
            desc: 'Penyambungan kabel FO (Splicing), pengukuran redaman dengan OTDR & OPM.'
        },
        {
            id: 'skill_4',
            icon: 'fa-solid fa-shield-halved',
            title: 'Network Security',
            desc: 'Konfigurasi Firewall, VPN, keamanan port switch, dan pemantauan trafik jaringan.'
        }
    ],
    contacts: {
        waHandle: '+62 812-3456-7890',
        waLink: 'https://wa.me/6281234567890',
        ytHandle: '@FioHakimTJKT',
        ytLink: 'https://www.youtube.com',
        ttHandle: '@fiohakim.net',
        ttLink: 'https://www.tiktok.com'
    },
    customPages: []
};

const STORAGE_KEY = 'hkmmz_portfolio_tjkt_v2';
const PROTECTED_NAV_KEYS = ['navHome', 'navAbout', 'navProjects', 'navContact'];

let portfolioData = loadPortfolioData();
let currentActivePage = 'home';
let currentSemesterFilter = 'all';
let isEditing = false;
let soundEnabled = true;

/* =========================================
   LOAD & SAVE DATA (LOCALSTORAGE + FIREBASE OPSIONAL)
   ========================================= */
function loadPortfolioData() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return structuredClone(DEFAULT_PORTFOLIO_DATA);
        const parsed = JSON.parse(raw);
        return {
            ...structuredClone(DEFAULT_PORTFOLIO_DATA),
            ...parsed,
            texts: { ...DEFAULT_PORTFOLIO_DATA.texts, ...(parsed.texts || {}) },
            contacts: { ...DEFAULT_PORTFOLIO_DATA.contacts, ...(parsed.contacts || {}) },
            deletedTextKeys: Array.isArray(parsed.deletedTextKeys) ? parsed.deletedTextKeys : [],
            semesters: Array.isArray(parsed.semesters) && parsed.semesters.length ? parsed.semesters : structuredClone(DEFAULT_PORTFOLIO_DATA.semesters),
            projects: Array.isArray(parsed.projects) ? parsed.projects : structuredClone(DEFAULT_PORTFOLIO_DATA.projects),
            skills: Array.isArray(parsed.skills) ? parsed.skills : structuredClone(DEFAULT_PORTFOLIO_DATA.skills),
            customPages: Array.isArray(parsed.customPages) ? parsed.customPages : []
        };
    } catch (e) {
        console.warn('Gagal memuat data lokal, menggunakan default:', e);
        return structuredClone(DEFAULT_PORTFOLIO_DATA);
    }
}

function savePortfolioData() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(portfolioData));
        // Jika Firebase Firestore tersedia di halaman, ikut sinkronkan
        if (window.db && typeof window.db.collection === 'function') {
            window.db.collection('portfolio').doc('mainData').set(portfolioData, { merge: true }).catch(() => {});
        }
    } catch (e) {
        console.warn('Gagal menyimpan data:', e);
    }
    updateDashboardStats();
}

/* =========================================
   HELPER UMUM & EFEK SUARA / TOAST
   ========================================= */
function escapeHtml(str) {
    return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function playClickSound() {
    if (!soundEnabled) return;
    try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(620, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(320, ctx.currentTime + 0.045);
        gain.gain.setValueAtTime(0.05, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.045);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.05);
    } catch (_) {}
}

function showToast(msg) {
    let toast = document.getElementById('uploadToast') || document.querySelector('.upload-toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'uploadToast';
        toast.className = 'upload-toast frosted-panel';
        document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.style.display = 'block';
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => {
        toast.style.display = 'none';
    }, 2600);
}

/* =========================================
   1. PULIHKAN TEKS MENU SIDEBAR & TEKS EDITABLE
   ========================================= */
function restoreProtectedNavTexts() {
    const defaultNavLabels = {
        navHome: 'Beranda',
        navAbout: 'Tentang & Keahlian',
        navProjects: 'Tugas Projek',
        navContact: 'Kontak'
    };

    if (Array.isArray(portfolioData.deletedTextKeys)) {
        portfolioData.deletedTextKeys = portfolioData.deletedTextKeys.filter(
            key => !PROTECTED_NAV_KEYS.includes(key)
        );
    }

    PROTECTED_NAV_KEYS.forEach(key => {
        const savedVal = portfolioData.texts?.[key];
        const finalText = (savedVal && savedVal.trim() !== '') ? savedVal : defaultNavLabels[key];
        portfolioData.texts[key] = finalText;

        const el = document.querySelector(`[data-key="${key}"]`);
        if (el) {
            el.textContent = finalText;
            el.style.display = '';
            if (el.parentElement?.classList.contains('editable-wrapper')) {
                el.parentElement.style.display = '';
            }
        }
    });

    // Pastikan link kontak di sidebar memiliki span teks jika sebelumnya terhapus total dari DOM
    const contactLink = document.querySelector('.sidebar-links a[href="#contact"], .sidebar-links a[data-page="contact"]');
    if (contactLink && !contactLink.querySelector('[data-key="navContact"]')) {
        const span = document.createElement('span');
        span.className = 'editable';
        span.setAttribute('data-key', 'navContact');
        span.textContent = portfolioData.texts.navContact || 'Kontak';
        contactLink.appendChild(span);
    }
}

function applySavedTexts() {
    restoreProtectedNavTexts();

    document.querySelectorAll('[data-key]').forEach(el => {
        const key = el.getAttribute('data-key');
        if (!key) return;

        if (!PROTECTED_NAV_KEYS.includes(key) && portfolioData.deletedTextKeys.includes(key)) {
            el.textContent = '';
            if (el.parentElement?.classList.contains('editable-wrapper')) {
                el.parentElement.style.display = 'none';
            }
            return;
        }

        if (Object.prototype.hasOwnProperty.call(portfolioData.texts, key)) {
            el.textContent = portfolioData.texts[key];
        }
    });
}

function initEditableElements() {
    document.querySelectorAll('.editable').forEach(el => {
        const key = el.getAttribute('data-key');

        // Simpan saat selesai mengedit teks
        if (!el.dataset.editBound) {
            el.dataset.editBound = 'true';
            el.addEventListener('blur', () => {
                if (!key) return;
                const val = el.textContent.trim();
                if (PROTECTED_NAV_KEYS.includes(key) && !val) {
                    restoreProtectedNavTexts();
                    return;
                }
                portfolioData.texts[key] = val;
                savePortfolioData();
            });
        }

        // Jangan pasang tombol hapus teks (×) pada menu navigasi sidebar
        if (PROTECTED_NAV_KEYS.includes(key) || el.closest('.sidebar-links')) return;

        if (!el.parentElement.classList.contains('editable-wrapper')) {
            const wrapper = document.createElement('span');
            wrapper.className = 'editable-wrapper';
            el.parentNode.insertBefore(wrapper, el);
            wrapper.appendChild(el);

            const delBtn = document.createElement('button');
            delBtn.type = 'button';
            delBtn.className = 'delete-text-btn';
            delBtn.innerHTML = '&times;';
            delBtn.title = 'Hapus teks ini';
            delBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                el.textContent = '';
                wrapper.style.display = 'none';
                if (key) {
                    if (!portfolioData.deletedTextKeys.includes(key)) {
                        portfolioData.deletedTextKeys.push(key);
                    }
                    portfolioData.texts[key] = '';
                    savePortfolioData();
                }
            });
            wrapper.appendChild(delBtn);
        }
    });
}

/* =========================================
   2. NAVIGASI HALAMAN & SIDEBAR
   ========================================= */
function navigateToPage(pageId) {
    const targetSection = document.getElementById(pageId);
    if (!targetSection) return;

    const switchView = () => {
        document.querySelectorAll('.page-view').forEach(sec => sec.classList.remove('active'));
        targetSection.classList.add('active');
        currentActivePage = pageId;

        document.querySelectorAll('.sidebar a.nav-item, .sidebar a.submenu-link').forEach(link => {
            link.classList.remove('active');
            const href = link.getAttribute('href');
            const dataPage = link.getAttribute('data-page');
            if (dataPage === pageId || href === `#${pageId}`) {
                link.classList.add('active');
            }
        });

        // Tutup sidebar mobile jika terbuka
        document.querySelector('.sidebar')?.classList.remove('open');
        document.querySelector('.sidebar-backdrop')?.classList.remove('active');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    playClickSound();
    if (document.startViewTransition) {
        document.startViewTransition(switchView);
    } else {
        switchView();
    }
}

function initNavigation() {
    // Menu utama sidebar
    document.querySelectorAll('.sidebar-links > li > a.nav-item').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const target = link.getAttribute('data-page') || link.getAttribute('href')?.replace('#', '');
            if (target) navigateToPage(target);
        });
    });

    // Accordion Tugas Projek
    const accordionBtn = document.querySelector('.accordion-toggle-btn');
    const accordionGroup = document.querySelector('.sidebar-accordion-group');
    if (accordionBtn && accordionGroup) {
        accordionBtn.addEventListener('click', () => {
            playClickSound();
            accordionGroup.classList.toggle('open');
        });
    }

    // Tombol cepat di Hero & Stats
    document.querySelectorAll('[data-goto]').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            navigateToPage(btn.getAttribute('data-goto'));
        });
    });

    // Sidebar Mobile Toggle
    const mobileToggle = document.querySelector('.mobile-sidebar-toggle');
    const closeSidebarBtn = document.querySelector('.close-sidebar-btn');
    const sidebar = document.querySelector('.sidebar');
    const backdrop = document.querySelector('.sidebar-backdrop');

    if (mobileToggle && sidebar) {
        mobileToggle.addEventListener('click', () => {
            sidebar.classList.add('open');
            backdrop?.classList.add('active');
        });
    }
    const closeSidebar = () => {
        sidebar?.classList.remove('open');
        backdrop?.classList.remove('active');
    };
    closeSidebarBtn?.addEventListener('click', closeSidebar);
    backdrop?.addEventListener('click', closeSidebar);

    // Tombol Sound Toggle
    const soundBtn = document.querySelector('.sound-toggle-btn');
    if (soundBtn) {
        soundBtn.addEventListener('click', () => {
            soundEnabled = !soundEnabled;
            soundBtn.classList.toggle('muted', !soundEnabled);
            const icon = soundBtn.querySelector('i');
            if (icon) {
                icon.className = soundEnabled ? 'fa-solid fa-volume-high' : 'fa-solid fa-volume-xmark';
            }
            if (soundEnabled) playClickSound();
        });
    }
}

/* =========================================
   3. RENDER FOLDER SEMESTER & TUGAS PROJEK
   ========================================= */
function renderSemesterSubmenu() {
    const submenu = document.querySelector('.sidebar-submenu');
    if (!submenu) return;

    submenu.innerHTML = portfolioData.semesters.map((sem, idx) => {
        const count = portfolioData.projects.filter(p => p.semesterId === sem.id).length;
        return `
            <li class="submenu-item-row">
                <a href="#projects" class="submenu-link ios-squish" data-sem-id="${sem.id}">
                    <span>${escapeHtml(sem.name)}</span>
                    <span class="submenu-count">${count}</span>
                </a>
                <button type="button" class="delete-submenu-btn edit-only-box" data-sem-idx="${idx}" title="Hapus Folder Semester">&times;</button>
            </li>
        `;
    }).join('');

    submenu.querySelectorAll('.submenu-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const semId = link.getAttribute('data-sem-id');
            openSemesterProjects(semId);
            submenu.querySelectorAll('.submenu-link').forEach(l => l.classList.remove('active'));
            link.classList.add('active');
        });
    });

    submenu.querySelectorAll('.delete-submenu-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            const idx = Number(btn.dataset.semIdx);
            const sem = portfolioData.semesters[idx];
            if (!sem) return;
            if (confirm(`Hapus folder "${sem.name}" beserta semua projek di dalamnya?`)) {
                portfolioData.projects = portfolioData.projects.filter(p => p.semesterId !== sem.id);
                portfolioData.semesters.splice(idx, 1);
                savePortfolioData();
                renderSemesterSubmenu();
                renderProjectsPage();
                showToast(`Folder ${sem.name} dihapus.`);
            }
        });
    });
}

function initAddSemesterButton() {
    const addSemBtn = document.querySelector('.btn-mini-add') || document.getElementById('addSemesterBtn');
    if (!addSemBtn || addSemBtn.dataset.bound) return;
    addSemBtn.dataset.bound = 'true';

    addSemBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const nextNum = portfolioData.semesters.length + 1;
        const name = prompt('Nama folder semester baru:', `Semester ${nextNum}`);
        if (!name || !name.trim()) return;

        const newSem = {
            id: 'sem_' + Date.now(),
            name: name.trim()
        };
        portfolioData.semesters.push(newSem);
        savePortfolioData();
        renderSemesterSubmenu();
        openSemesterProjects(newSem.id);
        showToast(`Folder "${newSem.name}" berhasil dibuat!`);
    });
}

let activeSemesterId = 'sem1';

function openSemesterProjects(semId) {
    activeSemesterId = semId;
    currentSemesterFilter = 'all';
    navigateToPage('projects');
    renderProjectsPage();
}

function renderProjectsPage() {
    const semObj = portfolioData.semesters.find(s => s.id === activeSemesterId) || portfolioData.semesters[0];
    if (!semObj) return;
    activeSemesterId = semObj.id;

    const heading = document.querySelector('#projects .page-heading');
    const breadcrumb = document.querySelector('#projects .breadcrumb-text');
    if (breadcrumb) breadcrumb.innerHTML = `Tugas Projek / <strong>${escapeHtml(semObj.name)}</strong>`;
    if (heading) heading.innerHTML = `Tugas Projek — <span>${escapeHtml(semObj.name)}</span>`;

    const semProjects = portfolioData.projects.filter(p => p.semesterId === semObj.id);

    // Filter berdasarkan Guru / Kategori
    const teachers = [...new Set(semProjects.map(p => p.teacher).filter(Boolean))];
    const filterContainer = document.querySelector('#projects .filter-buttons');
    if (filterContainer) {
        let filterHtml = `
            <button type="button" class="filter-btn frosted-pill ${currentSemesterFilter === 'all' ? 'active' : ''}" data-filter="all">
                <i class="fa-solid fa-layer-group"></i> Semua <span class="filter-count">${semProjects.length}</span>
            </button>
        `;
        teachers.forEach(teacher => {
            const count = semProjects.filter(p => p.teacher === teacher).length;
            filterHtml += `
                <button type="button" class="filter-btn frosted-pill ${currentSemesterFilter === teacher ? 'active' : ''}" data-filter="${escapeHtml(teacher)}">
                    <i class="fa-solid fa-tag"></i> ${escapeHtml(teacher)} <span class="filter-count">${count}</span>
                </button>
            `;
        });
        filterContainer.innerHTML = filterHtml;

        filterContainer.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                playClickSound();
                currentSemesterFilter = btn.getAttribute('data-filter');
                renderProjectsPage();
            });
        });
    }

    const filtered = currentSemesterFilter === 'all'
        ? semProjects
        : semProjects.filter(p => p.teacher === currentSemesterFilter);

    const statusBar = document.querySelector('#projects .showcase-status-bar');
    if (statusBar) {
        statusBar.innerHTML = `
            <span>Menampilkan: <strong>${currentSemesterFilter === 'all' ? `Semua di ${escapeHtml(semObj.name)}` : escapeHtml(currentSemesterFilter)}</strong></span>
            <span class="item-count-badge">${filtered.length} item</span>
        `;
    }

    const grid = document.querySelector('#projects .media-showcase-grid');
    if (!grid) return;

    if (!filtered.length) {
        grid.innerHTML = `
            <div class="empty-projects-placeholder frosted-card">
                <i class="fa-regular fa-folder-open"></i>
                <h3>Belum Ada Konten di ${escapeHtml(semObj.name)}</h3>
                <p>Aktifkan <b>Mode Edit</b> lalu klik <b>+ Tambah Konten / Project</b> untuk mengunggah tugas atau dokumentasi.</p>
            </div>
        `;
        return;
    }

    grid.innerHTML = filtered.map(proj => {
        const mediaHtml = buildProjectMediaHtml(proj);
        return `
            <article class="project-card frosted-card spotlight-card interactive-card ios-spring-card">
                <div class="card-glare"></div>
                <button type="button" class="delete-card-btn edit-only-box" data-proj-id="${proj.id}" title="Hapus Project">&times;</button>
                ${mediaHtml}
                <div class="project-meta-badges">
                    <span class="tag">${escapeHtml(proj.category || 'TJKT')}</span>
                    ${proj.teacher ? `<span class="teacher-tag"><i class="fa-solid fa-user-tie"></i> ${escapeHtml(proj.teacher)}</span>` : ''}
                </div>
                <h3>${escapeHtml(proj.title)}</h3>
                <p>${escapeHtml(proj.desc)}</p>
                ${proj.linkUrl ? `<a href="${escapeHtml(proj.linkUrl)}" target="_blank" rel="noopener" class="project-link-preview"><i class="fa-solid fa-link"></i> ${escapeHtml(proj.linkUrl)}</a>` : ''}
                <button type="button" class="btn-card-fullscreen" data-proj-id="${proj.id}">
                    <i class="fa-solid fa-expand"></i> Lihat Layar Penuh
                </button>
            </article>
        `;
    }).join('');

    grid.querySelectorAll('.delete-card-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = btn.getAttribute('data-proj-id');
            if (confirm('Hapus konten project ini?')) {
                portfolioData.projects = portfolioData.projects.filter(p => p.id !== id);
                savePortfolioData();
                renderSemesterSubmenu();
                renderProjectsPage();
                showToast('Project dihapus.');
            }
        });
    });

    grid.querySelectorAll('.btn-card-fullscreen').forEach(btn => {
        btn.addEventListener('click', () => {
            const proj = portfolioData.projects.find(p => p.id === btn.getAttribute('data-proj-id'));
            if (proj) openFullscreenMedia(proj);
        });
    });
}

function buildProjectMediaHtml(proj) {
    if (!proj.mediaUrl) return '';
    const url = proj.mediaUrl;
    if (url.includes('youtube.com') || url.includes('youtu.be')) {
        const ytId = extractYouTubeId(url);
        if (ytId) {
            return `<div class="project-media-wrapper"><iframe src="https://www.youtube.com/embed/${ytId}" allowfullscreen></iframe></div>`;
        }
    }
    if (url.includes('tiktok.com')) {
        return `
            <div class="project-media-wrapper">
                <div class="tiktok-embed-box">
                    <i class="fa-brands fa-tiktok"></i>
                    <a href="${escapeHtml(url)}" target="_blank" rel="noopener" class="btn primary" style="padding:0.5rem 1rem;font-size:0.82rem;">Buka Video TikTok</a>
                </div>
            </div>
        `;
    }
    return `<div class="project-media-wrapper"><img src="${escapeHtml(url)}" alt="${escapeHtml(proj.title)}" loading="lazy"></div>`;
}

function extractYouTubeId(url) {
    const m = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([a-zA-Z0-9_-]{11})/);
    return m ? m[1] : null;
}

function openFullscreenMedia(proj) {
    let modal = document.getElementById('fullscreenMediaModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'fullscreenMediaModal';
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="frosted-modal fullscreen-box">
                <span class="close-modal">&times;</span>
                <h3 id="fsModalTitle" style="margin-bottom:0.85rem;"></h3>
                <div class="fullscreen-media-body" id="fsModalBody"></div>
            </div>
        `;
        document.body.appendChild(modal);
        modal.querySelector('.close-modal').addEventListener('click', () => {
            modal.style.display = 'none';
            modal.querySelector('#fsModalBody').innerHTML = '';
        });
    }

    modal.querySelector('#fsModalTitle').textContent = proj.title;
    const body = modal.querySelector('#fsModalBody');
    const ytId = proj.mediaUrl ? extractYouTubeId(proj.mediaUrl) : null;
    if (ytId) {
        body.innerHTML = `<iframe src="https://www.youtube.com/embed/${ytId}?autoplay=1" allowfullscreen></iframe>`;
    } else if (proj.mediaUrl) {
        body.innerHTML = `<img src="${escapeHtml(proj.mediaUrl)}" alt="${escapeHtml(proj.title)}">`;
    } else {
        body.innerHTML = `<div style="padding:2rem;color:#fff;">${escapeHtml(proj.desc)}</div>`;
    }
    modal.style.display = 'flex';
}

/* =========================================
   4. FITUR TAMBAH HALAMAN MENU & KOLOM BARU
   ========================================= */
function initCustomPagesFeature() {
    if (!Array.isArray(portfolioData.customPages)) {
        portfolioData.customPages = [];
    }

    const addPageBtn = document.getElementById('addCustomPageBtn') ||
                       document.querySelector('.sidebar-add-box button');

    if (addPageBtn && !addPageBtn.dataset.bound) {
        addPageBtn.dataset.bound = 'true';
        addPageBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();

            const pageTitle = prompt('Masukkan nama halaman menu baru (contoh: Sertifikat, Galeri, Pengalaman):');
            if (!pageTitle || !pageTitle.trim()) return;

            const cleanTitle = pageTitle.trim();
            const pageId = 'custom_' + Date.now();

            portfolioData.customPages.push({
                id: pageId,
                title: cleanTitle,
                icon: 'fa-solid fa-layer-group',
                items: [
                    {
                        id: 'col_' + Date.now(),
                        title: 'Kolom Pertama',
                        desc: 'Klik teks ini saat Mode Edit untuk mengubah isi kolom.'
                    }
                ]
            });

            savePortfolioData();
            renderCustomPages();
            navigateToPage(pageId);
            showToast(`Halaman "${cleanTitle}" berhasil ditambahkan!`);
        });
    }

    renderCustomPages();
}

function renderCustomPages() {
    const sidebarLinks = document.querySelector('.sidebar-links');
    const mainContent = document.querySelector('.main-content');
    const footer = document.querySelector('.frosted-footer');
    if (!sidebarLinks || !mainContent) return;

    document.querySelectorAll('.custom-nav-item').forEach(el => el.remove());
    document.querySelectorAll('.custom-page-section').forEach(el => el.remove());

    const pages = Array.isArray(portfolioData.customPages) ? portfolioData.customPages : [];

    pages.forEach((page, pageIndex) => {
        // 1. Item menu di sidebar
        const li = document.createElement('li');
        li.className = 'custom-nav-item';
        li.innerHTML = `
            <div class="submenu-item-row" style="display:flex; align-items:center; gap:6px;">
                <a href="#${page.id}" class="nav-item ios-squish" data-page="${page.id}" style="flex:1;">
                    <span class="nav-icon-wrap"><i class="${page.icon || 'fa-solid fa-layer-group'}"></i></span>
                    <span>${escapeHtml(page.title)}</span>
                </a>
                <button type="button" class="delete-submenu-btn edit-only-box" title="Hapus Halaman Menu">&times;</button>
            </div>
        `;

        li.querySelector('a.nav-item').addEventListener('click', (e) => {
            e.preventDefault();
            navigateToPage(page.id);
        });

        li.querySelector('.delete-submenu-btn').addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (confirm(`Hapus halaman menu "${page.title}" beserta seluruh kolomnya?`)) {
                portfolioData.customPages.splice(pageIndex, 1);
                savePortfolioData();
                renderCustomPages();
                navigateToPage('home');
                showToast(`Halaman "${page.title}" dihapus.`);
            }
        });

        sidebarLinks.appendChild(li);

        // 2. Halaman & grid kolom-kolomnya
        const section = document.createElement('section');
        section.id = page.id;
        section.className = 'page-view custom-page-section';

        const itemsHtml = (page.items || []).map((item, itemIdx) => `
            <article class="skill-card frosted-card spotlight-card interactive-card ios-spring-card">
                <div class="card-glare"></div>
                <button type="button" class="delete-card-btn edit-only-box" data-item-idx="${itemIdx}" title="Hapus Kolom">&times;</button>
                <div class="icon-badge"><i class="fa-solid fa-cube"></i></div>
                <h3 class="editable custom-item-title" data-item-idx="${itemIdx}">${escapeHtml(item.title)}</h3>
                <p class="editable custom-item-desc" data-item-idx="${itemIdx}">${escapeHtml(item.desc)}</p>
            </article>
        `).join('');

        section.innerHTML = `
            <div class="page-container">
                <div class="frosted-bar">
                    <div>
                        <span class="breadcrumb-text">Portofolio / ${escapeHtml(page.title)}</span>
                        <h2 class="page-heading">${escapeHtml(page.title)}</h2>
                    </div>
                    <button type="button" class="btn-add-item edit-only-box add-custom-col-btn">
                        <i class="fa-solid fa-plus"></i> Tambah Kolom
                    </button>
                </div>
                <div class="media-showcase-grid">
                    ${itemsHtml || '<div class="empty-projects-placeholder frosted-card"><p>Belum ada kolom. Klik <b>+ Tambah Kolom</b> saat Mode Edit.</p></div>'}
                </div>
            </div>
        `;

        // Tambah kolom baru di halaman tersebut
        section.querySelector('.add-custom-col-btn').addEventListener('click', () => {
            const colTitle = prompt('Judul kolom baru:');
            if (!colTitle || !colTitle.trim()) return;
            const colDesc = prompt('Isi / deskripsi kolom:') || 'Deskripsi kolom baru.';

            if (!Array.isArray(page.items)) page.items = [];
            page.items.push({
                id: 'col_' + Date.now(),
                title: colTitle.trim(),
                desc: colDesc.trim()
            });

            savePortfolioData();
            renderCustomPages();
            navigateToPage(page.id);
            showToast('Kolom baru berhasil ditambahkan!');
        });

        // Hapus kolom satuan
        section.querySelectorAll('.delete-card-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const idx = Number(btn.dataset.itemIdx);
                page.items.splice(idx, 1);
                savePortfolioData();
                renderCustomPages();
                navigateToPage(page.id);
                showToast('Kolom dihapus.');
            });
        });

        // Simpan edit langsung pada kolom
        section.querySelectorAll('.custom-item-title, .custom-item-desc').forEach(el => {
            el.setAttribute('contenteditable', isEditing ? 'true' : 'false');
            el.addEventListener('blur', () => {
                const idx = Number(el.dataset.itemIdx);
                if (!page.items[idx]) return;
                if (el.classList.contains('custom-item-title')) {
                    page.items[idx].title = el.textContent.trim();
                } else {
                    page.items[idx].desc = el.textContent.trim();
                }
                savePortfolioData();
            });
        });

        if (footer) {
            mainContent.insertBefore(section, footer);
        } else {
            mainContent.appendChild(section);
        }
    });
}

/* =========================================
   5. RENDER KEAHLIAN (ABOUT) & KONTAK
   ========================================= */
function renderSkills() {
    const grid = document.querySelector('#about .bento-about-grid');
    if (!grid) return;

    // Pertahankan kartu Profil Singkat di posisi pertama
    const profileCard = grid.querySelector('.bento-span-2');
    const profileHtml = profileCard ? profileCard.outerHTML : '';

    const skillsHtml = portfolioData.skills.map((skill, idx) => `
        <article class="skill-card frosted-card spotlight-card interactive-card ios-spring-card">
            <div class="card-glare"></div>
            <button type="button" class="delete-card-btn edit-only-box" data-skill-idx="${idx}" title="Hapus Keahlian">&times;</button>
            <div class="icon-badge"><i class="${escapeHtml(skill.icon || 'fa-solid fa-microchip')}"></i></div>
            <h3 class="editable skill-title" data-skill-idx="${idx}">${escapeHtml(skill.title)}</h3>
            <p class="editable skill-desc" data-skill-idx="${idx}">${escapeHtml(skill.desc)}</p>
        </article>
    `).join('');

    grid.innerHTML = profileHtml + skillsHtml;

    grid.querySelectorAll('.delete-card-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const idx = Number(btn.dataset.skillIdx);
            portfolioData.skills.splice(idx, 1);
            savePortfolioData();
            renderSkills();
            initEditableElements();
            setEditingState(isEditing);
            showToast('Keahlian dihapus.');
        });
    });

    grid.querySelectorAll('.skill-title, .skill-desc').forEach(el => {
        el.addEventListener('blur', () => {
            const idx = Number(el.dataset.skillIdx);
            if (!portfolioData.skills[idx]) return;
            if (el.classList.contains('skill-title')) {
                portfolioData.skills[idx].title = el.textContent.trim();
            } else {
                portfolioData.skills[idx].desc = el.textContent.trim();
            }
            savePortfolioData();
        });
    });
}

function initAddSkillButton() {
    const addSkillBtn = document.querySelector('#about .btn-add-item');
    if (!addSkillBtn || addSkillBtn.dataset.bound) return;
    addSkillBtn.dataset.bound = 'true';

    addSkillBtn.addEventListener('click', () => {
        const title = prompt('Nama keahlian baru (contoh: Cloud Computing):');
        if (!title || !title.trim()) return;
        const desc = prompt('Deskripsi singkat keahlian:') || 'Penguasaan konfigurasi dan implementasi teknis.';
        portfolioData.skills.push({
            id: 'skill_' + Date.now(),
            icon: 'fa-solid fa-microchip',
            title: title.trim(),
            desc: desc.trim()
        });
        savePortfolioData();
        renderSkills();
        initEditableElements();
        setEditingState(isEditing);
        showToast('Keahlian baru ditambahkan!');
    });
}

function initAddProjectModal() {
    const addProjBtn = document.querySelector('#projects .btn-add-item');
    if (!addProjBtn || addProjBtn.dataset.bound) return;
    addProjBtn.dataset.bound = 'true';

    addProjBtn.addEventListener('click', () => {
        const title = prompt('Judul Tugas / Project:');
        if (!title || !title.trim()) return;
        const teacher = prompt('Nama Guru Pembimbing (opsional):', 'Pak Hakim') || '';
        const category = prompt('Kategori (contoh: Networking, Linux, Fiber Optik):', 'Networking') || 'TJKT';
        const desc = prompt('Deskripsi singkat project:') || 'Dokumentasi praktikum dan konfigurasi.';
        const mediaUrl = prompt('Link Gambar / YouTube / TikTok (opsional):') || '';

        portfolioData.projects.unshift({
            id: 'proj_' + Date.now(),
            semesterId: activeSemesterId,
            title: title.trim(),
            teacher: teacher.trim(),
            category: category.trim(),
            desc: desc.trim(),
            mediaUrl: mediaUrl.trim(),
            linkUrl: mediaUrl.trim()
        });

        savePortfolioData();
        renderSemesterSubmenu();
        renderProjectsPage();
        showToast('Konten project berhasil ditambahkan!');
    });
}

function initContactsSync() {
    const waInput = document.getElementById('waLinkInput');
    const ytInput = document.getElementById('ytLinkInput');
    const ttInput = document.getElementById('ttLinkInput');

    const waBtn = document.querySelector('.wa-btn');
    const ytBtn = document.querySelector('.yt-btn');
    const ttBtn = document.querySelector('.tt-btn');

    if (waInput && waBtn) {
        waInput.value = portfolioData.contacts.waLink;
        waBtn.href = portfolioData.contacts.waLink;
        waInput.addEventListener('input', () => {
            portfolioData.contacts.waLink = waInput.value.trim() || '#';
            waBtn.href = portfolioData.contacts.waLink;
            savePortfolioData();
        });
    }
    if (ytInput && ytBtn) {
        ytInput.value = portfolioData.contacts.ytLink;
        ytBtn.href = portfolioData.contacts.ytLink;
        ytInput.addEventListener('input', () => {
            portfolioData.contacts.ytLink = ytInput.value.trim() || '#';
            ytBtn.href = portfolioData.contacts.ytLink;
            savePortfolioData();
        });
    }
    if (ttInput && ttBtn) {
        ttInput.value = portfolioData.contacts.ttLink;
        ttBtn.href = portfolioData.contacts.ttLink;
        ttInput.addEventListener('input', () => {
            portfolioData.contacts.ttLink = ttInput.value.trim() || '#';
            ttBtn.href = portfolioData.contacts.ttLink;
            savePortfolioData();
        });
    }
}

/* =========================================
   6. STATISTIK BERANDA, PROFIL, BG & MODE EDIT
   ========================================= */
function updateDashboardStats() {
    const totalProjEl = document.getElementById('statTotalProjects') || document.querySelectorAll('.stat-number')[0];
    const totalSemEl = document.getElementById('statTotalSemesters') || document.querySelectorAll('.stat-number')[1];
    if (totalProjEl) totalProjEl.textContent = portfolioData.projects.length;
    if (totalSemEl) totalSemEl.textContent = portfolioData.semesters.length;
}

function applySavedMedia() {
    if (portfolioData.bgImage) {
        document.body.style.backgroundImage = `url("${portfolioData.bgImage}")`;
    }
    if (portfolioData.profileImage) {
        const profileImg = document.querySelector('.profile-frame img');
        if (profileImg) profileImg.src = portfolioData.profileImage;
    }
}

function setEditingState(active) {
    isEditing = active;
    document.body.classList.toggle('editing-active', active);

    document.querySelectorAll('.editable').forEach(el => {
        el.setAttribute('contenteditable', active ? 'true' : 'false');
    });

    const toggleBtn = document.getElementById('toggleEditBtn') || document.querySelector('.btn-pill-finish');
    if (toggleBtn) {
        toggleBtn.classList.toggle('view-mode-state', !active);
        toggleBtn.innerHTML = active
            ? '<i class="fa-solid fa-check"></i> Selesai Edit'
            : '<i class="fa-solid fa-pen"></i> Mode Edit';
    }
}

function initAdminControls() {
    const toggleBtn = document.getElementById('toggleEditBtn') || document.querySelector('.btn-pill-finish');
    if (toggleBtn) {
        toggleBtn.addEventListener('click', () => {
            playClickSound();
            setEditingState(!isEditing);
            showToast(isEditing ? 'Mode Edit Aktif — Klik teks untuk mengubah' : 'Perubahan disimpan.');
        });
    }

    // Ganti Background
    const bgBtn = document.getElementById('changeBgBtn') || document.querySelector('[data-action="bg"]');
    if (bgBtn) {
        bgBtn.addEventListener('click', () => {
            const url = prompt('Masukkan URL gambar wallpaper baru (kosongkan untuk reset):', portfolioData.bgImage || '');
            if (url === null) return;
            portfolioData.bgImage = url.trim();
            document.body.style.backgroundImage = portfolioData.bgImage ? `url("${portfolioData.bgImage}")` : '';
            savePortfolioData();
            showToast('Background diperbarui!');
        });
    }

    // Ganti Foto Profil
    const profileBadge = document.querySelector('.profile-change-badge') || document.querySelector('.frosted-ring');
    if (profileBadge) {
        profileBadge.addEventListener('click', () => {
            if (!isEditing) return;
            const url = prompt('Masukkan URL foto profil baru:', portfolioData.profileImage || '');
            if (!url || !url.trim()) return;
            portfolioData.profileImage = url.trim();
            applySavedMedia();
            savePortfolioData();
            showToast('Foto profil diperbarui!');
        });
    }

    // Reset Data ke Awal
    const resetBtn = document.getElementById('resetDataBtn') || document.querySelector('.btn-pill-danger');
    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            if (confirm('Reset semua data portofolio ke pengaturan awal?')) {
                localStorage.removeItem(STORAGE_KEY);
                portfolioData = structuredClone(DEFAULT_PORTFOLIO_DATA);
                savePortfolioData();
                location.reload();
            }
        });
    }
}

/* =========================================
   7. EFEK 3D TILT GLARE & SCROLL REVEAL
   ========================================= */
function initInteractiveGlare() {
    document.addEventListener('mousemove', (e) => {
        const card = e.target.closest('.interactive-card, .spotlight-card');
        if (!card) return;
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.setProperty('--mouse-x', `${x}px`);
        card.style.setProperty('--mouse-y', `${y}px`);
        card.style.setProperty('--glare-x', `${rect.width - x}px`);
        card.style.setProperty('--glare-y', `${rect.height - y}px`);
    });
}

/* =========================================
   INISIALISASI UTAMA SAAT DOM SIAP
   ========================================= */
document.addEventListener('DOMContentLoaded', () => {
    applySavedMedia();
    applySavedTexts();
    renderSkills();
    renderSemesterSubmenu();
    renderProjectsPage();
    initCustomPagesFeature();
    initEditableElements();
    initNavigation();
    initAddSemesterButton();
    initAddSkillButton();
    initAddProjectModal();
    initContactsSync();
    initAdminControls();
    initInteractiveGlare();
    updateDashboardStats();
    setEditingState(false);
});