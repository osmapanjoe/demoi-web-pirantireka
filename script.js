// ==================== STORAGE KEYS & DEFAULT DATA ====================
const KEY_USER = 'pirantireka_rbac_user';
const KEY_TASKS = 'pirantireka_rbac_tasks';
const KEY_CONFIG = 'pirantireka_rbac_config';

const defaultConfig = {
  portalName: 'PirantiReka',
  schoolName: 'Teknik Komputer Jaringan - MAN 8 Jombang',
  contactEmail: 'faizhilal86@gmail.com',
  announcement: 'Portal Praktikum & Pengumpulan Tugas Teknik Komputer dan Jaringan MAN 8 Jombang.',
};

const defaultTasks = [
  {
    id: 't1',
    subject: 'Administrasi Infrastruktur Jaringan',
    title: 'Konfigurasi VLAN & Inter-VLAN Routing',
    targetClass: 'Semua Kelas',
    deadline: 'Besok, 23:59 WIB',
    description: 'Kumpulkan file topologi Packet Tracer (.pkt) beserta laporan langkah konfigurasi VLAN dalam format PDF.',
    submissions: [],
  },
  {
    id: 't2',
    subject: 'Administrasi Sistem Jaringan',
    title: 'Instalasi Web Server & MySQL di Ubuntu Server',
    targetClass: 'XII-1',
    deadline: 'Jumat, 17:00 WIB',
    description: 'Unggah dokumentasi pengujian layanan Nginx/Apache dan database MySQL pada server lokal.',
    submissions: [
      {
        studentId: '20261210',
        studentName: 'Faiz Ied Al Hilally',
        studentClass: 'XII-1',
        fileName: 'Laporan_Ubuntu_Server_XII1.pdf',
        link: 'https://drive.google.com/contoh-laporan-tkj',
        note: 'Server sudah berjalan normal pada jaringan lokal.',
        submittedAt: '29 Nov 2026, 15:30 WIB',
        grade: '96',
      },
    ],
  },
];

let siteConfig = JSON.parse(localStorage.getItem(KEY_CONFIG)) || { ...defaultConfig };
let currentUser = JSON.parse(localStorage.getItem(KEY_USER)) || null;
let tasks = JSON.parse(localStorage.getItem(KEY_TASKS)) || JSON.parse(JSON.stringify(defaultTasks));
let selectedTaskId = tasks[0]?.id || null;
let currentView = 'home';

// ==================== THEME (DEFAULT DARK MODE SEPERTI DI FOTO) ====================
const htmlEl = document.documentElement;
if (localStorage.theme === 'light') {
  htmlEl.classList.remove('dark');
} else {
  htmlEl.classList.add('dark');
}

function toggleTheme() {
  htmlEl.classList.toggle('dark');
  localStorage.theme = htmlEl.classList.contains('dark') ? 'dark' : 'light';
}

document.getElementById('theme-toggle').addEventListener('click', toggleTheme);
document.getElementById('mobile-theme-toggle').addEventListener('click', toggleTheme);

// ==================== APPLY SITE CONFIG (FROM ADMIN) ====================
function applySiteConfig() {
  const brandTitleEl = document.getElementById('brand-title');
  if (siteConfig.portalName === 'PirantiReka') {
    brandTitleEl.innerHTML = 'Piranti<span class="text-brand-600 dark:text-brand-500">Reka</span>';
  } else {
    brandTitleEl.textContent = siteConfig.portalName;
  }

  document.getElementById('brand-initial').textContent = siteConfig.portalName.charAt(0).toUpperCase();
  document.getElementById('hero-school-badge').innerHTML = `<span class="w-2 h-2 rounded-full bg-brand-500"></span>${siteConfig.schoolName}`;
  document.getElementById('admin-announcement-bar').textContent = siteConfig.announcement;

  const emailEl = document.getElementById('contact-email-display');
  if (emailEl) {
    emailEl.textContent = siteConfig.contactEmail;
    emailEl.parentElement.href = `mailto:${siteConfig.contactEmail}`;
  }
}

// ==================== HEADER SHRINK ON SCROLL ====================
const header = document.getElementById('main-header');
window.addEventListener('scroll', () => {
  if (window.scrollY > 24) {
    header.classList.remove('h-20', 'border-transparent');
    header.classList.add('h-16', 'border-slate-200/80', 'dark:border-slate-800/80', 'shadow-sm');
  } else {
    header.classList.add('h-20', 'border-transparent');
    header.classList.remove('h-16', 'border-slate-200/80', 'dark:border-slate-800/80', 'shadow-sm');
  }
});

function setActiveNav(navKey) {
  document.querySelectorAll('.nav-link').forEach((link) => {
    const isMatch = link.dataset.nav === navKey;
    link.classList.toggle('active', isMatch);
    link.classList.toggle('text-brand-600', isMatch);
    link.classList.toggle('dark:text-brand-400', isMatch);
  });
}

// ==================== SPA ROUTER DENGAN PROTEKSI ROLE ====================
function navigateTo(view, sectionId = null) {
  if (view === 'teacher' && currentUser?.role !== 'guru') {
    showToast('Akses ditolak! Halaman ini khusus untuk role Guru.');
    openLoginModal('guru');
    return;
  }

  if (view === 'admin' && currentUser?.role !== 'admin') {
    showToast('Akses ditolak! Halaman ini khusus untuk role Admin.');
    openLoginModal('admin');
    return;
  }

  currentView = view;
  const views = ['view-home', 'view-tasks', 'view-teacher', 'view-admin'];
  views.forEach((v) => document.getElementById(v).classList.add('hidden'));

  if (view === 'tasks') {
    document.getElementById('view-tasks').classList.remove('hidden');
    setActiveNav('tugas');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    renderStudentTasksView();
  } else if (view === 'teacher') {
    document.getElementById('view-teacher').classList.remove('hidden');
    setActiveNav('teacher');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    renderTeacherView();
  } else if (view === 'admin') {
    document.getElementById('view-admin').classList.remove('hidden');
    setActiveNav('admin');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    renderAdminView();
  } else {
    document.getElementById('view-home').classList.remove('hidden');
    setActiveNav(sectionId || 'beranda');
    if (sectionId) {
      const target = document.getElementById(sectionId);
      if (target) setTimeout(() => target.scrollIntoView({ behavior: 'smooth' }), 30);
    }
  }
}

// ==================== MOBILE DRAWER ====================
const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const mobileCloseBtn = document.getElementById('mobile-close-btn');
const mobileDrawer = document.getElementById('mobile-drawer');
const mobileBackdrop = document.getElementById('mobile-backdrop');

function openMobileMenu() {
  mobileMenuBtn.classList.add('menu-open');
  mobileDrawer.classList.remove('translate-x-full');
  mobileBackdrop.classList.remove('opacity-0', 'pointer-events-none');
  document.body.classList.add('overflow-hidden');
}

function closeMobileMenu() {
  mobileMenuBtn.classList.remove('menu-open');
  mobileDrawer.classList.add('translate-x-full');
  mobileBackdrop.classList.add('opacity-0', 'pointer-events-none');
  document.body.classList.remove('overflow-hidden');
}

mobileMenuBtn.addEventListener('click', () => {
  const isOpen = !mobileDrawer.classList.contains('translate-x-full');
  isOpen ? closeMobileMenu() : openMobileMenu();
});
mobileCloseBtn.addEventListener('click', closeMobileMenu);
mobileBackdrop.addEventListener('click', closeMobileMenu);

// ==================== SEARCH OVERLAY ====================
const searchModal = document.getElementById('search-modal');
const searchInput = document.getElementById('search-input');

function openSearch() {
  closeMobileMenu();
  searchModal.classList.remove('hidden');
  searchModal.classList.add('flex');
  setTimeout(() => searchInput.focus(), 50);
}

function closeSearch() {
  searchModal.classList.add('hidden');
  searchModal.classList.remove('flex');
}

document.getElementById('search-btn').addEventListener('click', openSearch);
document.getElementById('mobile-search-btn').addEventListener('click', openSearch);
document.getElementById('search-close').addEventListener('click', closeSearch);
searchModal.addEventListener('click', (e) => {
  if (e.target === searchModal) closeSearch();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeSearch();
    closeLoginModal();
    closeMobileMenu();
  }
});

// ==================== MULTI-ROLE LOGIN MODAL ====================
const loginModal = document.getElementById('login-modal');

function openLoginModal(defaultRole = 'siswa') {
  closeMobileMenu();
  switchLoginRole(defaultRole);
  loginModal.classList.remove('hidden');
  loginModal.classList.add('flex');
}

function closeLoginModal() {
  loginModal.classList.add('hidden');
  loginModal.classList.remove('flex');
}

loginModal.addEventListener('click', (e) => {
  if (e.target === loginModal) closeLoginModal();
});

function switchLoginRole(role) {
  document.getElementById('login-role').value = role;

  ['siswa', 'guru', 'admin'].forEach((r) => {
    const tab = document.getElementById(`role-tab-${r}`);
    if (r === role) {
      tab.className = 'py-2 text-xs font-bold rounded-lg bg-white dark:bg-slate-900 text-brand-600 dark:text-brand-400 shadow-xs transition-colors';
    } else {
      tab.className = 'py-2 text-xs font-bold rounded-lg text-slate-600 dark:text-slate-400 transition-colors';
    }
  });

  const labelId = document.getElementById('label-login-id');
  const inputId = document.getElementById('login-id');
  const fieldClass = document.getElementById('field-student-class');
  const fieldSubject = document.getElementById('field-teacher-subject');

  if (role === 'siswa') {
    labelId.textContent = 'NIS / Nomor Induk Siswa';
    inputId.placeholder = 'Contoh: 20261210';
    fieldClass.classList.remove('hidden');
    fieldSubject.classList.add('hidden');
  } else if (role === 'guru') {
    labelId.textContent = 'NIP / Kode Guru';
    inputId.placeholder = 'Contoh: 1988041201';
    fieldClass.classList.add('hidden');
    fieldSubject.classList.remove('hidden');
  } else {
    labelId.textContent = 'ID Administrator';
    inputId.placeholder = 'Contoh: ADM-TKJ';
    fieldClass.classList.add('hidden');
    fieldSubject.classList.add('hidden');
  }
}

function fillDemoAccount() {
  const role = document.getElementById('login-role').value;
  if (role === 'siswa') {
    document.getElementById('login-id').value = '20261210';
    document.getElementById('login-name').value = 'Faiz Ied Al Hilally';
    document.getElementById('login-class').value = 'XII-1';
  } else if (role === 'guru') {
    document.getElementById('login-id').value = '1988041201';
    document.getElementById('login-name').value = 'Guru Produktif TKJ';
    document.getElementById('login-subject').value = 'Administrasi Sistem Jaringan';
  } else {
    document.getElementById('login-id').value = 'ADM-TKJ';
    document.getElementById('login-name').value = 'Admin Lab TKJ';
  }
}

document.getElementById('login-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const role = document.getElementById('login-role').value;
  const id = document.getElementById('login-id').value.trim();
  const name = document.getElementById('login-name').value.trim();
  const className = document.getElementById('login-class').value;
  const subject = document.getElementById('login-subject').value.trim() || 'TKJ';

  if (!id || !name) return;

  currentUser = {
    role,
    id,
    name,
    info: role === 'siswa' ? className : role === 'guru' ? `Guru ${subject}` : 'Administrator',
  };

  localStorage.setItem(KEY_USER, JSON.stringify(currentUser));
  closeLoginModal();
  renderAuthUI();
  updateBadges();

  if (role === 'guru') {
    navigateTo('teacher');
  } else if (role === 'admin') {
    navigateTo('admin');
  } else {
    navigateTo('tasks');
  }

  showToast(`Login berhasil sebagai ${role.toUpperCase()} (${name})`);
});

function logoutUser() {
  currentUser = null;
  localStorage.removeItem(KEY_USER);
  renderAuthUI();
  updateBadges();
  navigateTo('home', 'beranda');
  showToast('Anda telah keluar dari portal.');
}

function renderAuthUI() {
  const desktopAuth = document.getElementById('desktop-auth-area');
  const mobileAuth = document.getElementById('mobile-auth-area');

  const isTeacher = currentUser?.role === 'guru';
  const isAdmin = currentUser?.role === 'admin';

  document.getElementById('nav-teacher-panel').classList.toggle('hidden', !isTeacher);
  document.getElementById('mobile-nav-teacher').classList.toggle('hidden', !isTeacher);

  document.getElementById('nav-admin-panel').classList.toggle('hidden', !isAdmin);
  document.getElementById('mobile-nav-admin').classList.toggle('hidden', !isAdmin);

  if (!currentUser) {
    desktopAuth.innerHTML = `
      <button type="button" onclick="openLoginModal('siswa')" class="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold shadow-sm transition-all">
        Login Portal
      </button>
    `;
    mobileAuth.innerHTML = `
      <button type="button" onclick="openLoginModal('siswa')" class="w-full py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold">
        Login Portal
      </button>
    `;
  } else {
    const roleColors = {
      siswa: 'bg-brand-600',
      guru: 'bg-indigo-600',
      admin: 'bg-emerald-600',
    };
    const badgeBg = roleColors[currentUser.role] || 'bg-brand-600';
    const initials = currentUser.name.split(' ').slice(0, 2).map((n) => n[0]).join('').toUpperCase();

    desktopAuth.innerHTML = `
      <div class="relative group">
        <button type="button" class="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900">
          <span class="w-7 h-7 rounded-lg ${badgeBg} text-white text-xs font-bold flex items-center justify-center">${initials}</span>
          <div class="text-left hidden lg:block">
            <p class="text-xs font-semibold text-slate-900 dark:text-white leading-none">${currentUser.name.split(' ')[0]}</p>
            <p class="text-[10px] font-bold uppercase text-slate-500 mt-0.5">${currentUser.role} • ${currentUser.info}</p>
          </div>
        </button>
        <div class="dropdown-menu absolute right-0 top-full pt-2 w-56 z-50">
          <div class="bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 p-2">
            <div class="px-3 py-2 border-b border-slate-100 dark:border-slate-800 mb-1">
              <p class="text-xs font-bold text-slate-900 dark:text-white truncate">${currentUser.name}</p>
              <p class="text-[11px] text-slate-500 uppercase">${currentUser.role} • ${currentUser.info}</p>
            </div>
            <button type="button" onclick="logoutUser()" class="w-full text-left px-3 py-2 rounded-xl text-xs font-medium text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10">
              Keluar (Logout)
            </button>
          </div>
        </div>
      </div>
    `;

    mobileAuth.innerHTML = `
      <div class="flex items-center justify-between gap-3">
        <div class="min-w-0">
          <p class="text-xs font-bold text-slate-900 dark:text-white truncate">${currentUser.name}</p>
          <p class="text-[11px] text-slate-500 uppercase truncate">${currentUser.role} • ${currentUser.info}</p>
        </div>
        <button type="button" onclick="logoutUser(); closeMobileMenu();" class="px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-600 bg-rose-50 dark:bg-rose-500/10 shrink-0">
          Keluar
        </button>
      </div>
    `;
  }
}

// ==================== VIEW SISWA: PENGUMPULAN TUGAS ====================
function getVisibleTasksForStudent() {
  if (!currentUser || currentUser.role !== 'siswa') return tasks;
  return tasks.filter((t) => t.targetClass === 'Semua Kelas' || t.targetClass === currentUser.info);
}

function updateBadges() {
  const visibleTasks = getVisibleTasksForStudent();
  const pendingCount =
    currentUser?.role === 'siswa'
      ? visibleTasks.filter((t) => !t.submissions.some((s) => s.studentId === currentUser.id)).length
      : tasks.length;

  document.getElementById('desktop-task-badge').textContent = pendingCount;
  document.getElementById('mobile-task-badge').textContent = pendingCount;
}

function selectTask(taskId) {
  selectedTaskId = taskId;
  renderStudentTasksView();
}

function renderStudentTasksView() {
  const isStudent = currentUser?.role === 'siswa';
  document.getElementById('guest-warning-banner').classList.toggle('hidden', isStudent);

  const visibleTasks = getVisibleTasksForStudent();
  if (!visibleTasks.some((t) => t.id === selectedTaskId)) {
    selectedTaskId = visibleTasks[0]?.id || null;
  }

  document.getElementById('student-task-subtitle').textContent = isStudent
    ? `Menampilkan tugas untuk kelas ${currentUser.info} (${currentUser.name}).`
    : 'Mode pratinjau. Login sebagai Siswa untuk mengirim jawaban.';

  const listContainer = document.getElementById('task-list-container');
  if (visibleTasks.length === 0) {
    listContainer.innerHTML = `<div class="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-500">Belum ada tugas untuk kelas Anda.</div>`;
    document.getElementById('task-detail-card').innerHTML = '';
    return;
  }

  listContainer.innerHTML = visibleTasks
    .map((task) => {
      const mySub = isStudent ? task.submissions.find((s) => s.studentId === currentUser.id) : null;
      const isSelected = task.id === selectedTaskId;
      return `
        <button type="button" onclick="selectTask('${task.id}')" class="w-full text-left p-4 rounded-2xl border transition-all ${
        isSelected
          ? 'bg-white dark:bg-slate-900 border-brand-500 ring-2 ring-brand-500/20'
          : 'bg-white/70 dark:bg-slate-900/60 border-slate-200/80 dark:border-slate-800'
      }">
          <div class="flex items-center justify-between gap-2 mb-1">
            <span class="text-[11px] font-bold uppercase text-brand-600 dark:text-brand-400">${task.subject} • ${task.targetClass}</span>
            <span class="px-2 py-0.5 rounded-full text-[10px] font-semibold ${
              mySub
                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                : 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300'
            }">
              ${mySub ? (mySub.grade ? `Dinilai: ${mySub.grade}` : 'Terkirim') : 'Belum Dikirim'}
            </span>
          </div>
          <h3 class="font-display font-bold text-sm text-slate-900 dark:text-white">${task.title}</h3>
          <p class="text-xs text-slate-500 mt-1">Tenggat: ${task.deadline}</p>
        </button>
      `;
    })
    .join('');

  const activeTask = visibleTasks.find((t) => t.id === selectedTaskId) || visibleTasks[0];
  const mySubmission = isStudent ? activeTask.submissions.find((s) => s.studentId === currentUser.id) : null;
  const detailCard = document.getElementById('task-detail-card');

  if (mySubmission) {
    detailCard.innerHTML = `
      <div class="pb-4 mb-5 border-b border-slate-100 dark:border-slate-800 flex items-start justify-between gap-2">
        <div>
          <span class="text-xs font-bold text-brand-600">${activeTask.subject}</span>
          <h2 class="font-display font-bold text-xl text-slate-900 dark:text-white mt-0.5">${activeTask.title}</h2>
        </div>
        ${
          mySubmission.grade
            ? `<span class="px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-bold">Nilai: ${mySubmission.grade}/100</span>`
            : `<span class="px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 text-xs font-semibold">Menunggu Penilaian</span>`
        }
      </div>
      <p class="text-sm text-slate-600 dark:text-slate-400 mb-6">${activeTask.description}</p>
      <div class="p-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 space-y-2 mb-5">
        <p class="text-xs font-bold uppercase text-emerald-700 dark:text-emerald-300">Jawaban Anda</p>
        <p class="text-sm font-semibold text-slate-900 dark:text-white">Berkas: ${mySubmission.fileName}</p>
        ${mySubmission.link ? `<p class="text-xs text-slate-600 dark:text-slate-300">Tautan: ${mySubmission.link}</p>` : ''}
        ${mySubmission.note ? `<p class="text-xs text-slate-600 dark:text-slate-300">Catatan: ${mySubmission.note}</p>` : ''}
        <p class="text-[11px] text-slate-500">Dikirim pada ${mySubmission.submittedAt}</p>
      </div>
      <button type="button" onclick="cancelStudentSubmission('${activeTask.id}')" class="px-4 py-2 rounded-xl border border-rose-200 text-rose-600 text-xs font-semibold hover:bg-rose-50">
        Batalkan & Kirim Ulang
      </button>
    `;
  } else {
    const disabledAttr = !isStudent ? 'disabled' : '';
    detailCard.innerHTML = `
      <div class="pb-4 mb-5 border-b border-slate-100 dark:border-slate-800">
        <span class="text-xs font-bold text-brand-600">${activeTask.subject} • Target: ${activeTask.targetClass}</span>
        <h2 class="font-display font-bold text-xl text-slate-900 dark:text-white mt-0.5">${activeTask.title}</h2>
      </div>
      <p class="text-sm text-slate-600 dark:text-slate-400 mb-6">${activeTask.description}</p>
      <form onsubmit="handleStudentSubmit(event, '${activeTask.id}')" class="space-y-4 ${!isStudent ? 'opacity-50 pointer-events-none' : ''}">
        <div>
          <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Unggah File Tugas</label>
          <input id="task-file-input" type="file" ${disabledAttr} class="w-full text-xs text-slate-500 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-brand-50 file:text-brand-700 hover:file:bg-brand-100" />
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Tautan Google Drive / GitHub (Opsional)</label>
          <input id="task-link-input" type="url" ${disabledAttr} placeholder="https://..." class="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white" />
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Catatan untuk Guru</label>
          <textarea id="task-note-input" rows="2" ${disabledAttr} placeholder="Catatan singkat..." class="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"></textarea>
        </div>
        <button type="submit" ${disabledAttr} class="px-6 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold shadow-md">
          Kirim Jawaban
        </button>
      </form>
    `;
  }
}

function handleStudentSubmit(e, taskId) {
  e.preventDefault();
  if (currentUser?.role !== 'siswa') return;

  const fileInput = document.getElementById('task-file-input');
  const linkVal = document.getElementById('task-link-input').value.trim();
  const noteVal = document.getElementById('task-note-input').value.trim();

  if ((!fileInput.files || !fileInput.files[0]) && !linkVal) {
    showToast('Pilih file atau masukkan tautan tugas terlebih dahulu.');
    return;
  }

  const fileName = fileInput.files?.[0] ? fileInput.files[0].name : 'Tautan_Online';
  const now = new Date().toLocaleString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

  tasks = tasks.map((t) => {
    if (t.id !== taskId) return t;
    const filtered = t.submissions.filter((s) => s.studentId !== currentUser.id);
    return {
      ...t,
      submissions: [
        ...filtered,
        {
          studentId: currentUser.id,
          studentName: currentUser.name,
          studentClass: currentUser.info,
          fileName,
          link: linkVal,
          note: noteVal,
          submittedAt: `${now} WIB`,
          grade: null,
        },
      ],
    };
  });

  localStorage.setItem(KEY_TASKS, JSON.stringify(tasks));
  updateBadges();
  renderStudentTasksView();
  showToast('Jawaban tugas berhasil dikirim ke Guru!');
}

function cancelStudentSubmission(taskId) {
  if (currentUser?.role !== 'siswa') return;
  tasks = tasks.map((t) =>
    t.id === taskId ? { ...t, submissions: t.submissions.filter((s) => s.studentId !== currentUser.id) } : t
  );
  localStorage.setItem(KEY_TASKS, JSON.stringify(tasks));
  updateBadges();
  renderStudentTasksView();
  showToast('Pengumpulan dibatalkan.');
}

// ==================== VIEW GURU: BUAT TUGAS & NILAI SISWA ====================
document.getElementById('teacher-create-task-form').addEventListener('submit', (e) => {
  e.preventDefault();
  if (currentUser?.role !== 'guru') return;

  const newTask = {
    id: 't' + Date.now(),
    subject: document.getElementById('new-task-subject').value.trim(),
    title: document.getElementById('new-task-title').value.trim(),
    targetClass: document.getElementById('new-task-class').value,
    deadline: document.getElementById('new-task-deadline').value.trim(),
    description: document.getElementById('new-task-desc').value.trim(),
    submissions: [],
  };

  tasks.unshift(newTask);
  localStorage.setItem(KEY_TASKS, JSON.stringify(tasks));
  e.target.reset();
  updateBadges();
  renderTeacherView();
  showToast('Tugas baru berhasil diterbitkan ke siswa!');
});

function gradeSubmission(taskId, studentId) {
  const input = document.getElementById(`grade-${taskId}-${studentId}`);
  const gradeVal = input.value.trim();
  if (!gradeVal) return;

  tasks = tasks.map((t) => {
    if (t.id !== taskId) return t;
    return {
      ...t,
      submissions: t.submissions.map((s) => (s.studentId === studentId ? { ...s, grade: gradeVal } : s)),
    };
  });

  localStorage.setItem(KEY_TASKS, JSON.stringify(tasks));
  renderTeacherView();
  showToast(`Nilai ${gradeVal} berhasil disimpan!`);
}

function renderTeacherView() {
  const container = document.getElementById('teacher-submissions-list');
  const allSubmissions = [];

  tasks.forEach((task) => {
    task.submissions.forEach((sub) => {
      allSubmissions.push({ task, sub });
    });
  });

  if (allSubmissions.length === 0) {
    container.innerHTML = `<p class="text-sm text-slate-500">Belum ada siswa yang mengumpulkan tugas.</p>`;
    return;
  }

  container.innerHTML = allSubmissions
    .map(
      ({ task, sub }) => `
      <div class="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 space-y-2">
        <div class="flex items-center justify-between gap-2">
          <div>
            <span class="text-[11px] font-bold uppercase text-indigo-600 dark:text-indigo-400">${task.subject} • ${task.title}</span>
            <h4 class="font-bold text-sm text-slate-900 dark:text-white">${sub.studentName} (${sub.studentClass})</h4>
          </div>
          <span class="text-[11px] text-slate-500">${sub.submittedAt}</span>
        </div>
        <p class="text-xs text-slate-700 dark:text-slate-300">Berkas: <strong>${sub.fileName}</strong> ${sub.link ? `• <a href="${sub.link}" target="_blank" class="text-brand-600 underline">Buka Tautan</a>` : ''}</p>
        ${sub.note ? `<p class="text-xs text-slate-500 italic">"${sub.note}"</p>` : ''}
        <div class="pt-2 flex items-center gap-2">
          <input id="grade-${task.id}-${sub.studentId}" type="number" min="0" max="100" value="${sub.grade || ''}" placeholder="Nilai (0-100)" class="w-32 px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900" />
          <button type="button" onclick="gradeSubmission('${task.id}', '${sub.studentId}')" class="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold">
            Simpan Nilai
          </button>
        </div>
      </div>
    `
    )
    .join('');
}

// ==================== VIEW ADMIN: KONFIGURASI WEB ====================
function renderAdminView() {
  document.getElementById('cfg-portal-name').value = siteConfig.portalName;
  document.getElementById('cfg-school-name').value = siteConfig.schoolName;
  document.getElementById('cfg-contact-email').value = siteConfig.contactEmail;
  document.getElementById('cfg-announcement').value = siteConfig.announcement;

  const totalSubmissions = tasks.reduce((acc, t) => acc + t.submissions.length, 0);
  document.getElementById('admin-stats-box').innerHTML = `
    <div class="flex justify-between py-2 border-b border-slate-100 dark:border-slate-800">
      <span class="text-slate-500">Total Tugas Aktif</span>
      <span class="font-bold">${tasks.length} Tugas</span>
    </div>
    <div class="flex justify-between py-2 border-b border-slate-100 dark:border-slate-800">
      <span class="text-slate-500">Total Jawaban Terkumpul</span>
      <span class="font-bold">${totalSubmissions} Berkas</span>
    </div>
    <div class="flex justify-between py-2">
      <span class="text-slate-500">Kontak Resmi</span>
      <span class="font-bold text-brand-500">${siteConfig.contactEmail}</span>
    </div>
  `;
}

document.getElementById('admin-config-form').addEventListener('submit', (e) => {
  e.preventDefault();
  if (currentUser?.role !== 'admin') return;

  siteConfig = {
    portalName: document.getElementById('cfg-portal-name').value.trim(),
    schoolName: document.getElementById('cfg-school-name').value.trim(),
    contactEmail: document.getElementById('cfg-contact-email').value.trim(),
    announcement: document.getElementById('cfg-announcement').value.trim(),
  };

  localStorage.setItem(KEY_CONFIG, JSON.stringify(siteConfig));
  applySiteConfig();
  renderAdminView();
  showToast('Konfigurasi web berhasil diperbarui!');
});

function resetSystemDemo() {
  localStorage.removeItem(KEY_CONFIG);
  localStorage.removeItem(KEY_TASKS);
  siteConfig = { ...defaultConfig };
  tasks = JSON.parse(JSON.stringify(defaultTasks));
  applySiteConfig();
  renderAdminView();
  updateBadges();
  showToast('Semua data demo berhasil di-reset ke awal.');
}

// ==================== TOAST HELPER ====================
let toastTimeout;
function showToast(message) {
  const toast = document.getElementById('toast');
  document.getElementById('toast-message').textContent = message;
  toast.classList.remove('translate-y-20', 'opacity-0');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toast.classList.add('translate-y-20', 'opacity-0');
  }, 3000);
}

// ==================== INITIALIZE ====================
applySiteConfig();
renderAuthUI();
updateBadges();