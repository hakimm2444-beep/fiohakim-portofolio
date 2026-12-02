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
        waHandle: '+62 812-3456-7890',
        waDesc: 'Hubungi langsung untuk diskusi proyek, PKL, atau kerja sama jaringan.',
        ytHandle: '@FioHakimTJKT',
        ytDesc: 'Tonton video tutorial konfigurasi jaringan, MikroTik, dan dokumentasi lab.',
        ttHandle: '@fiohakim.net',
        ttDesc: 'Konten singkat seputar dunia jaringan, praktik lab, dan teknologi.',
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
        waLink: 'https://wa.me/6281234567890',
        ytLink: 'https://www.youtube.com',
        ttLink: 'https://www.tiktok.com'
    },
    customPages: []
};

const STORAGE_KEY = 'hkmmz_portfolio_tjkt_v3';
const PROTECTED_NAV_KEYS = ['navHome', 'navAbout', 'navProjects', 'navContact'];

let portfolioData = loadPortfolioData();
let currentActivePage = 'home';
let currentSemesterFilter = 'all';
let isEditing = false;
let soundEnabled = true;
let activeSemesterId = 'sem1';

/* =========================================
   LOAD & SAVE DATA
   ========================================= */
function loadPortfolioData() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('hkmmz_portfolio_tjkt_v2');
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
        return structuredClone(DEFAULT_PORTFOLIO_DATA);
    }
}

function savePortfolioData() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(portfolioData));
        if (window.db && typeof window.db.collection === 'function') {
            window.db.collection('portfolio').doc('mainData').set(portfolioData, { merge: true }).catch(() => {});
        }
    } catch (e) {
        console.warn('Gagal menyimpan data:', e);
    }
    updateDashboardStats();
}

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
    const toast = document.getElementById('uploadToast');
    if (!toast) return;
    toast.textContent = msg;
    toast.style.display = 'block';
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => {
        toast.style.display = 'none';
    }, 2600);
}

/* =========================================
   PROTEKSI ANTI-DOWNLOAD GAMBAR PROFIL
   ========================================= */
function initProfileAntiDownload() {
    const profileContainers = document.querySelectorAll('.frosted-ring, .profile-frame');
    profileContainers.forEach(container => {
        if (!container.querySelector('.profile-shield-overlay')) {
            const shield = document.createElement('div');
            shield.className = 'profile-shield-overlay';
            shield.setAttribute('aria-hidden', 'true');
            container.appendChild(shield);
        }

        ['contextmenu', 'dragstart', 'selectstart', 'copy'].forEach(evtName => {
            container.addEventListener(evtName, (e) => {
                e.preventDefault();
                e.stopPropagation();
                if (evtName === 'contextmenu') {
                    showToast('Foto profil dilindungi & tidak dapat diunduh.');
                }
                return false;
            }, true);
        });
    });

    document.querySelectorAll('.frosted-ring img, .profile-frame img').forEach(img => {
        img.setAttribute('draggable', 'false');
        img.addEventListener('contextmenu', e => e.preventDefault());
        img.addEventListener('dragstart', e => e.preventDefault());
    });
}

/* =========================================
   PULIHKAN TEKS MENU SIDEBAR & EDITABLE
   ========================================= */
function restoreProtectedNavTexts() {
    const defaultNavLabels = {
        navHome: 'Beranda',
        navAbout: 'Tentang & Keahlian',
        navProjects: 'Tugas Projek',
        navContact: 'Kontak'
    };

    portfolioData.deletedTextKeys = portfolioData.deletedTextKeys.filter(
        key => !PROTECTED_NAV_KEYS.includes(key)
    );

    PROTECTED_NAV_KEYS.forEach(key => {
        const savedVal = portfolioData.texts?.[key];
        const finalText = (savedVal && savedVal.trim() !== '') ? savedVal : defaultNavLabels[key];
        portfolioData.texts[key] = finalText;

        const el = document.querySelector(`[data-key="${key}"]`);
        if (el) {
            el.textContent = finalText;
            el.style.display = '';
        }
    });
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
   NAVIGASI HALAMAN
   ========================================= */
function navigateToPage(pageId) {
    const cleanId = String(pageId || '').replace(/^#/, '');
    const targetSection = document.getElementById(cleanId);
    if (!targetSection) return;

    const switchView = () => {
        document.querySelectorAll('.page-view').forEach(sec => sec.classList.remove('active'));
        targetSection.classList.add('active');
        currentActivePage = cleanId;

        document.querySelectorAll('.sidebar a.nav-item, .sidebar a.submenu-link').forEach(link => {
            link.classList.remove('active');
            const href = link.getAttribute('href');
            const dataPage = link.getAttribute('data-page');
            if (dataPage === cleanId || href === `#${cleanId}`) {
                link.classList.add('active');
            }
        });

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

/* =========================================
   RENDER FOLDER SEMESTER & PROJEK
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
}

function openSemesterProjects(semId) {
    activeSemesterId = semId;
    currentSemesterFilter = 'all';
    navigateToPage('projects');
    renderProjectsPage();

    document.querySelectorAll('.sidebar-submenu .submenu-link').forEach(link => {
        link.classList.toggle('active', link.getAttribute('data-sem-id') === semId);
    });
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
            <div class="frosted-modal">
                <button type="button" class="close-modal">&times;</button>
                <h3 id="fsModalTitle" style="margin-bottom:0.85rem;"></h3>
                <div class="fullscreen-media-body" id="fsModalBody"></div>
            </div>
        `;
        document.body.appendChild(modal);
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
   HALAMAN MENU KUSTOM & KOLOM
   ========================================= */
function renderCustomPages() {
    const sidebarLinks = document.querySelector('.sidebar-links');
    const mainContent = document.querySelector('.main-content');
    const footer = document.querySelector('.frosted-footer');
    if (!sidebarLinks || !mainContent) return;

    document.querySelectorAll('.custom-nav-item').forEach(el => el.remove());
    document.querySelectorAll('.custom-page-section').forEach(el => el.remove());

    const pages = Array.isArray(portfolioData.customPages) ? portfolioData.customPages : [];

    pages.forEach((page, pageIndex) => {
        const li = document.createElement('li');
        li.className = 'custom-nav-item';
        li.innerHTML = `
            <div class="submenu-item-row" style="display:flex; align-items:center; gap:6px;">
                <a href="#${page.id}" class="nav-item ios-squish" data-page="${page.id}" style="flex:1;">
                    <span class="nav-icon-wrap"><i class="${page.icon || 'fa-solid fa-layer-group'}"></i></span>
                    <span>${escapeHtml(page.title)}</span>
                </a>
                <button type="button" class="delete-submenu-btn edit-only-box" data-custom-page-idx="${pageIndex}" title="Hapus Halaman Menu">&times;</button>
            </div>
        `;
        sidebarLinks.appendChild(li);

        const section = document.createElement('section');
        section.id = page.id;
        section.className = 'page-view custom-page-section';

        const itemsHtml = (page.items || []).map((item, itemIdx) => `
            <article class="skill-card frosted-card spotlight-card interactive-card ios-spring-card">
                <div class="card-glare"></div>
                <button type="button" class="delete-card-btn edit-only-box" data-custom-page-idx="${pageIndex}" data-custom-item-idx="${itemIdx}" title="Hapus Kolom">&times;</button>
                <div class="icon-badge"><i class="fa-solid fa-cube"></i></div>
                <h3 class="editable custom-item-title" data-custom-page-idx="${pageIndex}" data-custom-item-idx="${itemIdx}" contenteditable="${isEditing}">${escapeHtml(item.title)}</h3>
                <p class="editable custom-item-desc" data-custom-page-idx="${pageIndex}" data-custom-item-idx="${itemIdx}" contenteditable="${isEditing}">${escapeHtml(item.desc)}</p>
            </article>
        `).join('');

        section.innerHTML = `
            <div class="page-container">
                <div class="frosted-bar">
                    <div>
                        <span class="breadcrumb-text">Portofolio / ${escapeHtml(page.title)}</span>
                        <h2 class="page-heading">${escapeHtml(page.title)}</h2>
                    </div>
                    <button type="button" class="btn-add-item edit-only-box add-custom-col-btn" data-custom-page-idx="${pageIndex}">
                        <i class="fa-solid fa-plus"></i> Tambah Kolom
                    </button>
                </div>
                <div class="media-showcase-grid">
                    ${itemsHtml || '<div class="empty-projects-placeholder frosted-card"><p>Belum ada kolom. Klik <b>+ Tambah Kolom</b> saat Mode Edit.</p></div>'}
                </div>
            </div>
        `;

        section.querySelectorAll('.custom-item-title, .custom-item-desc').forEach(el => {
            el.addEventListener('blur', () => {
                const pIdx = Number(el.dataset.customPageIdx);
                const iIdx = Number(el.dataset.customItemIdx);
                const targetItem = portfolioData.customPages[pIdx]?.items?.[iIdx];
                if (!targetItem) return;
                if (el.classList.contains('custom-item-title')) {
                    targetItem.title = el.textContent.trim();
                } else {
                    targetItem.desc = el.textContent.trim();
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
   RENDER KEAHLIAN (ABOUT)
   ========================================= */
function renderSkills() {
    const grid = document.querySelector('#about .bento-about-grid');
    if (!grid) return;

    const profileCard = grid.querySelector('.bento-span-2');
    const profileHtml = profileCard ? profileCard.outerHTML : '';

    const skillsHtml = portfolioData.skills.map((skill, idx) => `
        <article class="skill-card frosted-card spotlight-card interactive-card ios-spring-card">
            <div class="card-glare"></div>
            <button type="button" class="delete-card-btn edit-only-box" data-skill-idx="${idx}" title="Hapus Keahlian">&times;</button>
            <div class="icon-badge"><i class="${escapeHtml(skill.icon || 'fa-solid fa-microchip')}"></i></div>
            <h3 class="editable skill-title" data-skill-idx="${idx}" contenteditable="${isEditing}">${escapeHtml(skill.title)}</h3>
            <p class="editable skill-desc" data-skill-idx="${idx}" contenteditable="${isEditing}">${escapeHtml(skill.desc)}</p>
        </article>
    `).join('');

    grid.innerHTML = profileHtml + skillsHtml;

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

/* =========================================
   GLOBAL EVENT DELEGATION (SEMUA TOMBOL AKTIF)
   ========================================= */
function initGlobalClickDelegation() {
    document.addEventListener('click', (e) => {
        if (e.target.closest('.close-modal')) {
            const modal = e.target.closest('.modal');
            if (modal) {
                modal.style.display = 'none';
                const fsBody = modal.querySelector('#fsModalBody');
                if (fsBody) fsBody.innerHTML = '';
            }
            return;
        }

        if (e.target.closest('#toggleEditBtn, .btn-pill-finish')) {
            e.preventDefault();
            playClickSound();
            setEditingState(!isEditing);
            showToast(isEditing ? 'Mode Edit Aktif' : 'Perubahan disimpan.');
            return;
        }

        if (e.target.closest('#changeBgBtn')) {
            e.preventDefault();
            const url = prompt('Masukkan URL gambar wallpaper baru (kosongkan untuk reset):', portfolioData.bgImage || '');
            if (url === null) return;
            portfolioData.bgImage = url.trim();
            document.body.style.backgroundImage = portfolioData.bgImage ? `url("${portfolioData.bgImage}")` : '';
            savePortfolioData();
            showToast('Background diperbarui!');
            return;
        }

        if (e.target.closest('#resetDataBtn, .btn-pill-danger')) {
            e.preventDefault();
            if (confirm('Reset semua data portofolio ke pengaturan awal?')) {
                localStorage.removeItem(STORAGE_KEY);
                localStorage.removeItem('hkmmz_portfolio_tjkt_v2');
                portfolioData = structuredClone(DEFAULT_PORTFOLIO_DATA);
                savePortfolioData();
                location.reload();
            }
            return;
        }

        if (e.target.closest('.profile-change-badge')) {
            e.preventDefault();
            e.stopPropagation();
            const url = prompt('Masukkan URL foto profil baru:', portfolioData.profileImage || '');
            if (!url || !url.trim()) return;
            portfolioData.profileImage = url.trim();
            applySavedMedia();
            savePortfolioData();
            showToast('Foto profil diperbarui!');
            return;
        }

        const soundBtn = e.target.closest('.sound-toggle-btn');
        if (soundBtn) {
            e.preventDefault();
            soundEnabled = !soundEnabled;
            soundBtn.classList.toggle('muted', !soundEnabled);
            const icon = soundBtn.querySelector('i');
            if (icon) icon.className = soundEnabled ? 'fa-solid fa-volume-high' : 'fa-solid fa-volume-xmark';
            if (soundEnabled) playClickSound();
            return;
        }

        if (e.target.closest('.mobile-sidebar-toggle')) {
            e.preventDefault();
            document.querySelector('.sidebar')?.classList.add('open');
            document.querySelector('.sidebar-backdrop')?.classList.add('active');
            return;
        }

        if (e.target.closest('.close-sidebar-btn') || e.target.classList.contains('sidebar-backdrop')) {
            document.querySelector('.sidebar')?.classList.remove('open');
            document.querySelector('.sidebar-backdrop')?.classList.remove('active');
            return;
        }

        if (e.target.closest('.accordion-toggle-btn')) {
            e.preventDefault();
            playClickSound();
            document.querySelector('.sidebar-accordion-group')?.classList.toggle('open');
            return;
        }

        if (e.target.closest('#addCustomPageBtn, .sidebar-add-box button')) {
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
            return;
        }

        const addColBtn = e.target.closest('.add-custom-col-btn');
        if (addColBtn) {
            e.preventDefault();
            const pageIdx = Number(addColBtn.dataset.customPageIdx);
            const page = portfolioData.customPages[pageIdx];
            if (!page) return;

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
            return;
        }

        if (e.target.closest('#addSemesterBtn, .btn-mini-add')) {
            e.preventDefault();
            e.stopPropagation();
            const nextNum = portfolioData.semesters.length + 1;
            const name = prompt('Nama folder semester baru:', `Semester ${nextNum}`);
            if (!name || !name.trim()) return;

            const newSem = { id: 'sem_' + Date.now(), name: name.trim() };
            portfolioData.semesters.push(newSem);
            savePortfolioData();
            renderSemesterSubmenu();
            openSemesterProjects(newSem.id);
            showToast(`Folder "${newSem.name}" berhasil dibuat!`);
            return;
        }

        const semLink = e.target.closest('.sidebar-submenu .submenu-link');
        if (semLink) {
            e.preventDefault();
            const semId = semLink.getAttribute('data-sem-id');
            if (semId) openSemesterProjects(semId);
            return;
        }

        const delSubBtn = e.target.closest('.delete-submenu-btn');
        if (delSubBtn) {
            e.preventDefault();
            e.stopPropagation();
            if (delSubBtn.dataset.semIdx !== undefined) {
                const idx = Number(delSubBtn.dataset.semIdx);
                const sem = portfolioData.semesters[idx];
                if (sem && confirm(`Hapus folder "${sem.name}" beserta semua projek di dalamnya?`)) {
                    portfolioData.projects = portfolioData.projects.filter(p => p.semesterId !== sem.id);
                    portfolioData.semesters.splice(idx, 1);
                    savePortfolioData();
                    renderSemesterSubmenu();
                    renderProjectsPage();
                    showToast(`Folder ${sem.name} dihapus.`);
                }
            } else if (delSubBtn.dataset.customPageIdx !== undefined) {
                const pIdx = Number(delSubBtn.dataset.customPageIdx);
                const page = portfolioData.customPages[pIdx];
                if (page && confirm(`Hapus halaman menu "${page.title}" beserta seluruh kolomnya?`)) {
                    portfolioData.customPages.splice(pIdx, 1);
                    savePortfolioData();
                    renderCustomPages();
                    navigateToPage('home');
                    showToast(`Halaman "${page.title}" dihapus.`);
                }
            }
            return;
        }

        if (e.target.closest('#addSkillBtn')) {
            e.preventDefault();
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
            showToast('Keahlian baru ditambahkan!');
            return;
        }

        if (e.target.closest('#addProjectBtn')) {
            e.preventDefault();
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
            return;
        }

        const delCardBtn = e.target.closest('.delete-card-btn');
        if (delCardBtn) {
            e.preventDefault();
            e.stopPropagation();
            if (delCardBtn.dataset.projId) {
                const id = delCardBtn.dataset.projId;
                if (confirm('Hapus konten project ini?')) {
                    portfolioData.projects = portfolioData.projects.filter(p => p.id !== id);
                    savePortfolioData();
                    renderSemesterSubmenu();
                    renderProjectsPage();
                    showToast('Project dihapus.');
                }
            } else if (delCardBtn.dataset.skillIdx !== undefined) {
                const idx = Number(delCardBtn.dataset.skillIdx);
                portfolioData.skills.splice(idx, 1);
                savePortfolioData();
                renderSkills();
                initEditableElements();
                showToast('Keahlian dihapus.');
            } else if (delCardBtn.dataset.customPageIdx !== undefined) {
                const pIdx = Number(delCardBtn.dataset.customPageIdx);
                const iIdx = Number(delCardBtn.dataset.customItemIdx);
                const page = portfolioData.customPages[pIdx];
                if (page) {
                    page.items.splice(iIdx, 1);
                    savePortfolioData();
                    renderCustomPages();
                    navigateToPage(page.id);
                    showToast('Kolom dihapus.');
                }
            }
            return;
        }

        const filterBtn = e.target.closest('#projects .filter-btn');
        if (filterBtn) {
            e.preventDefault();
            playClickSound();
            currentSemesterFilter = filterBtn.getAttribute('data-filter') || 'all';
            renderProjectsPage();
            return;
        }

        const fsBtn = e.target.closest('.btn-card-fullscreen');
        if (fsBtn) {
            e.preventDefault();
            const proj = portfolioData.projects.find(p => p.id === fsBtn.getAttribute('data-proj-id'));
            if (proj) openFullscreenMedia(proj);
            return;
        }

        const gotoEl = e.target.closest('[data-goto]');
        if (gotoEl) {
            e.preventDefault();
            navigateToPage(gotoEl.getAttribute('data-goto'));
            return;
        }

        const navLink = e.target.closest('a.nav-item');
        if (navLink) {
            e.preventDefault();
            const target = navLink.getAttribute('data-page') || navLink.getAttribute('href');
            if (target) navigateToPage(target);
        }
    });
}

/* =========================================
   KONTAK, STATISTIK, MEDIA & MODE EDIT
   ========================================= */
function initContactsSync() {
    const pairs = [
        { inputId: 'waLinkInput', btnSel: '.wa-btn', key: 'waLink' },
        { inputId: 'ytLinkInput', btnSel: '.yt-btn', key: 'ytLink' },
        { inputId: 'ttLinkInput', btnSel: '.tt-btn', key: 'ttLink' }
    ];

    pairs.forEach(({ inputId, btnSel, key }) => {
        const input = document.getElementById(inputId);
        const btn = document.querySelector(btnSel);
        if (!input || !btn) return;
        input.value = portfolioData.contacts[key] || '';
        btn.href = portfolioData.contacts[key] || '#';
        input.addEventListener('input', () => {
            portfolioData.contacts[key] = input.value.trim() || '#';
            btn.href = portfolioData.contacts[key];
            savePortfolioData();
        });
    });
}

function updateDashboardStats() {
    const totalProjEl = document.getElementById('statTotalProjects');
    const totalSemEl = document.getElementById('statTotalSemesters');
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

    const toggleBtn = document.getElementById('toggleEditBtn');
    if (toggleBtn) {
        toggleBtn.classList.toggle('view-mode-state', !active);
        toggleBtn.innerHTML = active
            ? '<i class="fa-solid fa-check"></i> Selesai Edit'
            : '<i class="fa-solid fa-pen"></i> Mode Edit';
    }
}

function initInteractiveGlare() {
    document.addEventListener('mousemove', (e) => {
        const card = e.target.closest('.interactive-card, .spotlight-card');
        if (!card) return;
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.setProperty('--mouse-x', `${x}px`);
        card.style.setProperty('--mouse-y', `${y}px`);
    });
}

document.addEventListener('DOMContentLoaded', () => {
    applySavedMedia();
    applySavedTexts();
    renderSkills();
    renderSemesterSubmenu();
    renderProjectsPage();
    renderCustomPages();
    initEditableElements();
    initContactsSync();
    initProfileAntiDownload();
    initGlobalClickDelegation();
    initInteractiveGlare();
    updateDashboardStats();
    setEditingState(false);
});