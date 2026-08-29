/**
 * admin.js - BizmaticX Management Portal Controller
 * Supabase Authentication, Postgres CRUD, Storage File Uploads for Presentations & Video Portfolio
 */

(function () {
  'use strict';

  // Constants (Supabase Storage Free Tier upload limit: 50MB per file)
  const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024; // 50MB limit

  // Global State
  let currentUser = null;
  let presentationsList = [];
  let selectedPptxFile = null;
  let presentationToDelete = null;
  let adminPreviewTimer = null;

  // Showcase Videos State
  let showcaseVideosList = [];
  let selectedShowcaseVideoFile = null;
  let showcaseVideoToDelete = null;

  // DOM Elements - Auth & Views
  const authLoadingOverlay = document.getElementById('authLoadingOverlay');
  const loginView = document.getElementById('loginView');
  const dashboardView = document.getElementById('dashboardView');
  const loginForm = document.getElementById('loginForm');
  const loginEmailInput = document.getElementById('loginEmail');
  const loginPasswordInput = document.getElementById('loginPassword');
  const loginSubmitBtn = document.getElementById('loginSubmitBtn');
  const loginAlert = document.getElementById('loginAlert');
  const configNotice = document.getElementById('configNotice');
  const togglePasswordBtn = document.getElementById('togglePasswordBtn');
  const logoutBtn = document.getElementById('logoutBtn');
  const adminUserEmail = document.getElementById('adminUserEmail');
  const envBadge = document.getElementById('envBadge');

  // DOM Elements - Tabs
  const tabPresentations = document.getElementById('tabPresentations');
  const tabShowcase = document.getElementById('tabShowcase');
  const tabPresBadge = document.getElementById('tabPresBadge');
  const tabShowcaseBadge = document.getElementById('tabShowcaseBadge');
  const panelPresentations = document.getElementById('panelPresentations');
  const panelShowcase = document.getElementById('panelShowcase');

  // DOM Elements - Presentations Metrics & Table
  const metricTotal = document.getElementById('metricTotal');
  const metricClients = document.getElementById('metricClients');
  const metricPptx = document.getElementById('metricPptx');
  const searchInput = document.getElementById('searchInput');
  const clearSearchBtn = document.getElementById('clearSearchBtn');
  const refreshBtn = document.getElementById('refreshBtn');
  const presentationsTableBody = document.getElementById('presentationsTableBody');
  const tableEmptyState = document.getElementById('tableEmptyState');

  // DOM Elements - Showcase Metrics & Table
  const metricShowcaseTotal = document.getElementById('metricShowcaseTotal');
  const metricShowcaseNextSlot = document.getElementById('metricShowcaseNextSlot');
  const searchShowcaseInput = document.getElementById('searchShowcaseInput');
  const clearSearchShowcaseBtn = document.getElementById('clearSearchShowcaseBtn');
  const refreshShowcaseBtn = document.getElementById('refreshShowcaseBtn');
  const showcaseTableBody = document.getElementById('showcaseTableBody');
  const tableShowcaseEmptyState = document.getElementById('tableShowcaseEmptyState');

  // DOM Elements - Presentation Upload Modal
  const uploadModal = document.getElementById('uploadModal');
  const openUploadModalBtn = document.getElementById('openUploadModalBtn');
  const closeUploadModalBtn = document.getElementById('closeUploadModalBtn');
  const cancelUploadBtn = document.getElementById('cancelUploadBtn');
  const uploadModalBackdrop = document.getElementById('uploadModalBackdrop');
  const uploadForm = document.getElementById('uploadForm');
  const uploadTitle = document.getElementById('uploadTitle');
  const uploadClient = document.getElementById('uploadClient');
  const uploadDesc = document.getElementById('uploadDesc');
  const pptxDropzone = document.getElementById('pptxDropzone');
  const pptxFileInput = document.getElementById('pptxFileInput');
  const pptxDropContent = document.getElementById('pptxDropContent');
  const pptxSelectedInfo = document.getElementById('pptxSelectedInfo');
  const pptxFileName = document.getElementById('pptxFileName');
  const pptxFileSize = document.getElementById('pptxFileSize');
  const removePptxFileBtn = document.getElementById('removePptxFileBtn');

  const customThumbDropzone = document.getElementById('customThumbDropzone');
  const customThumbFileInput = document.getElementById('customThumbFileInput');
  const customThumbDropContent = document.getElementById('customThumbDropContent');
  const customThumbSelectedInfo = document.getElementById('customThumbSelectedInfo');
  const customThumbFileName = document.getElementById('customThumbFileName');
  const customThumbFileSize = document.getElementById('customThumbFileSize');
  const customThumbPreviewImg = document.getElementById('customThumbPreviewImg');
  const removeCustomThumbBtn = document.getElementById('removeCustomThumbBtn');
  const uploadProgressWrap = document.getElementById('uploadProgressWrap');
  const progressBar = document.getElementById('progressBar');
  const progressPct = document.getElementById('progressPct');
  const progressLabel = document.getElementById('progressLabel');
  const submitUploadBtn = document.getElementById('submitUploadBtn');

  // DOM Elements - Presentation Edit Modal
  const editModal = document.getElementById('editModal');
  const closeEditModalBtn = document.getElementById('closeEditModalBtn');
  const cancelEditBtn = document.getElementById('cancelEditBtn');
  const editModalBackdrop = document.getElementById('editModalBackdrop');
  const editForm = document.getElementById('editForm');
  const editPresId = document.getElementById('editPresId');
  const editTitle = document.getElementById('editTitle');
  const editClient = document.getElementById('editClient');
  const editDesc = document.getElementById('editDesc');
  const currentPptxName = document.getElementById('currentPptxName');
  const editPptxFileInput = document.getElementById('editPptxFileInput');

  const editThumbFileInput = document.getElementById('editThumbFileInput');
  const currentThumbName = document.getElementById('currentThumbName');
  const editCustomThumbPreviewWrap = document.getElementById('editCustomThumbPreviewWrap');
  const editCustomThumbPreviewImg = document.getElementById('editCustomThumbPreviewImg');
  const editProgressWrap = document.getElementById('editProgressWrap');
  const editProgressBar = document.getElementById('editProgressBar');
  const editProgressPct = document.getElementById('editProgressPct');
  const editProgressLabel = document.getElementById('editProgressLabel');
  const submitEditBtn = document.getElementById('submitEditBtn');

  // DOM Elements - Presentation Delete Modal
  const deleteModal = document.getElementById('deleteModal');
  const closeDeleteModalBtn = document.getElementById('closeDeleteModalBtn');
  const cancelDeleteBtn = document.getElementById('cancelDeleteBtn');
  const deleteModalBackdrop = document.getElementById('deleteModalBackdrop');
  const deleteDeckTitle = document.getElementById('deleteDeckTitle');
  const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');

  // DOM Elements - Presentation Preview Modal
  const previewModal = document.getElementById('previewModal');
  const previewModalBackdrop = document.getElementById('previewModalBackdrop');
  const closePreviewModalBtn = document.getElementById('closePreviewModalBtn');
  const previewDeckTitle = document.getElementById('previewDeckTitle');
  const previewDeckClient = document.getElementById('previewDeckClient');
  const adminPreviewLoader = document.getElementById('adminPreviewLoader');
  const adminPreviewIframe = document.getElementById('adminPreviewIframe');
  const adminPreviewFallback = document.getElementById('adminPreviewFallback');
  const adminDownloadPptxBtn = document.getElementById('adminDownloadPptxBtn');

  const adminSlideContainer = document.getElementById('adminSlideContainer');
  const adminSlideImg = document.getElementById('adminSlideImg');
  let currentAdminPreviewPres = null;

  // DOM Elements - Showcase Upload Modal
  const uploadShowcaseModal = document.getElementById('uploadShowcaseModal');
  const openUploadShowcaseModalBtn = document.getElementById('openUploadShowcaseModalBtn');
  const closeUploadShowcaseModalBtn = document.getElementById('closeUploadShowcaseModalBtn');
  const cancelUploadShowcaseBtn = document.getElementById('cancelUploadShowcaseBtn');
  const uploadShowcaseModalBackdrop = document.getElementById('uploadShowcaseModalBackdrop');
  const uploadShowcaseForm = document.getElementById('uploadShowcaseForm');
  const uploadShowcaseTitle = document.getElementById('uploadShowcaseTitle');
  const uploadShowcaseOrder = document.getElementById('uploadShowcaseOrder');
  const showcaseVideoDropzone = document.getElementById('showcaseVideoDropzone');
  const showcaseVideoFileInput = document.getElementById('showcaseVideoFileInput');
  const showcaseVideoDropContent = document.getElementById('showcaseVideoDropContent');
  const showcaseVideoSelectedInfo = document.getElementById('showcaseVideoSelectedInfo');
  const showcaseVideoFileName = document.getElementById('showcaseVideoFileName');
  const showcaseVideoFileSize = document.getElementById('showcaseVideoFileSize');
  const removeShowcaseVideoFileBtn = document.getElementById('removeShowcaseVideoFileBtn');
  const showcaseUploadError = document.getElementById('showcaseUploadError');
  const uploadShowcaseProgressWrap = document.getElementById('uploadShowcaseProgressWrap');
  const uploadShowcaseProgressBar = document.getElementById('uploadShowcaseProgressBar');
  const uploadShowcaseProgressPct = document.getElementById('uploadShowcaseProgressPct');
  const uploadShowcaseProgressLabel = document.getElementById('uploadShowcaseProgressLabel');
  const submitUploadShowcaseBtn = document.getElementById('submitUploadShowcaseBtn');

  // DOM Elements - Showcase Edit Modal
  const editShowcaseModal = document.getElementById('editShowcaseModal');
  const closeEditShowcaseModalBtn = document.getElementById('closeEditShowcaseModalBtn');
  const cancelEditShowcaseBtn = document.getElementById('cancelEditShowcaseBtn');
  const editShowcaseModalBackdrop = document.getElementById('editShowcaseModalBackdrop');
  const editShowcaseForm = document.getElementById('editShowcaseForm');
  const editShowcaseId = document.getElementById('editShowcaseId');
  const editShowcaseTitle = document.getElementById('editShowcaseTitle');
  const editShowcaseOrder = document.getElementById('editShowcaseOrder');
  const currentShowcaseVideoName = document.getElementById('currentShowcaseVideoName');
  const editShowcaseVideoFileInput = document.getElementById('editShowcaseVideoFileInput');
  const editShowcaseUploadError = document.getElementById('editShowcaseUploadError');
  const editShowcaseProgressWrap = document.getElementById('editShowcaseProgressWrap');
  const editShowcaseProgressBar = document.getElementById('editShowcaseProgressBar');
  const editShowcaseProgressPct = document.getElementById('editShowcaseProgressPct');
  const editShowcaseProgressLabel = document.getElementById('editShowcaseProgressLabel');
  const submitEditShowcaseBtn = document.getElementById('submitEditShowcaseBtn');

  // DOM Elements - Showcase Delete Modal
  const deleteShowcaseModal = document.getElementById('deleteShowcaseModal');
  const closeDeleteShowcaseModalBtn = document.getElementById('closeDeleteShowcaseModalBtn');
  const cancelDeleteShowcaseBtn = document.getElementById('cancelDeleteShowcaseBtn');
  const deleteShowcaseModalBackdrop = document.getElementById('deleteShowcaseModalBackdrop');
  const deleteShowcaseVideoTitle = document.getElementById('deleteShowcaseVideoTitle');
  const confirmDeleteShowcaseBtn = document.getElementById('confirmDeleteShowcaseBtn');

  // DOM Elements - In-Admin Video Preview Modal
  const previewVideoModal = document.getElementById('previewVideoModal');
  const previewVideoModalBackdrop = document.getElementById('previewVideoModalBackdrop');
  const closePreviewVideoModalBtn = document.getElementById('closePreviewVideoModalBtn');
  const closePreviewVideoBtn = document.getElementById('closePreviewVideoBtn');
  const previewVideoTitle = document.getElementById('previewVideoTitle');
  const adminVideoPlayer = document.getElementById('adminVideoPlayer');

  // DOM Elements - Toast Container
  const toastContainer = document.getElementById('toastContainer');

  // Active Backend Interface (Supabase)
  const backend = window.BizmaticSupabase || window.BizmaticFirebase || window.BizmaticBackend;

  /**
   * =========================================
   * 1. APP INITIALIZATION & AUTH STATE LISTENER
   * =========================================
   */
  document.addEventListener('DOMContentLoaded', async () => {
    initEventListeners();
    initDropzones();
    initShowcaseDropzones();
    checkEnvironmentStatus();

    // Safety timeout to prevent infinite loading screen
    let sessionResolved = false;
    const fallbackTimer = setTimeout(() => {
      if (!sessionResolved) {
        sessionResolved = true;
        showLoginView();
      }
    }, 2500);

    // Check existing session
    try {
      const sessionUser = await backend.getAdminSession();
      if (!sessionResolved) {
        sessionResolved = true;
        clearTimeout(fallbackTimer);
        if (sessionUser) {
          currentUser = sessionUser;
          showDashboardView(sessionUser);
        } else {
          showLoginView();
        }
      }
    } catch (e) {
      if (!sessionResolved) {
        sessionResolved = true;
        clearTimeout(fallbackTimer);
        showLoginView();
      }
    }

    // Subscribe to auth state changes
    backend.onAuthStateChange((user) => {
      if (user) {
        currentUser = user;
        showDashboardView(user);
      } else {
        currentUser = null;
        showLoginView();
      }
    });
  });

  function checkEnvironmentStatus() {
    const isLive = backend && backend.isConfigured();
    if (envBadge) {
      if (isLive) {
        envBadge.textContent = '● Neon PostgreSQL Live';
        envBadge.classList.remove('badge-demo');
        envBadge.classList.add('badge-live');
      } else {
        envBadge.textContent = '● Demo Mode (Offline)';
        envBadge.classList.remove('badge-live');
        envBadge.classList.add('badge-demo');
      }
    }

    if (configNotice) {
      configNotice.style.display = isLive ? 'none' : 'flex';
    }
  }

  /**
   * =========================================
   * 2. VIEW SWITCHING (LOGIN / DASHBOARD)
   * =========================================
   */
  function showLoginView() {
    if (authLoadingOverlay) authLoadingOverlay.style.display = 'none';
    if (dashboardView) dashboardView.style.display = 'none';
    if (loginView) loginView.style.display = 'flex';
  }

  function showDashboardView(user) {
    if (authLoadingOverlay) authLoadingOverlay.style.display = 'none';
    if (loginView) loginView.style.display = 'none';
    if (dashboardView) dashboardView.style.display = 'block';

    if (adminUserEmail) {
      adminUserEmail.textContent = 'admin@bizmaticx.com';
    }

    loadDashboardData();
    loadShowcaseDashboardData();
  }

  /**
   * =========================================
   * 3. LOGIN & LOGOUT HANDLERS
   * =========================================
   */
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = loginEmailInput.value.trim();
      const password = loginPasswordInput.value;

      if (!email || !password) {
        showLoginAlert('Please enter both email and password.', 'error');
        return;
      }

      setBtnLoading(loginSubmitBtn, true);
      hideLoginAlert();

      try {
        const result = await backend.signInAdmin(email, password);
        currentUser = result.user;
        showToast('Welcome back, Admin!', 'success');
        showDashboardView(result.user);
      } catch (err) {
        console.error('Login error:', err);
        let msg = 'Invalid admin credentials. Please try again.';
        if (err.message) {
          if (err.message.includes('Invalid login credentials')) {
            msg = 'Incorrect email or password. Please verify your admin account credentials.';
          } else if (err.message.includes('Email not confirmed')) {
            msg = 'Admin email address has not been confirmed in Supabase.';
          } else {
            msg = err.message;
          }
        }
        showLoginAlert(msg, 'error');
      } finally {
        setBtnLoading(loginSubmitBtn, false);
      }
    });
  }

  if (togglePasswordBtn && loginPasswordInput) {
    togglePasswordBtn.addEventListener('click', () => {
      const isPwd = loginPasswordInput.type === 'password';
      loginPasswordInput.type = isPwd ? 'text' : 'password';
      togglePasswordBtn.textContent = isPwd ? '🙈' : '👁️';
    });
  }

  if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
      try {
        await backend.signOutAdmin();
        currentUser = null;
        showToast('Signed out successfully.', 'info');
        showLoginView();
      } catch (err) {
        console.error('Sign out error:', err);
        showLoginView();
      }
    });
  }

  function showLoginAlert(message, type = 'error') {
    if (!loginAlert) return;
    loginAlert.textContent = message;
    loginAlert.className = `login-alert alert-${type}`;
    loginAlert.style.display = 'block';
  }

  function hideLoginAlert() {
    if (loginAlert) loginAlert.style.display = 'none';
  }

  /**
   * =========================================
   * 4. TAB SWITCHING (PRESENTATIONS / SHOWCASE)
   * =========================================
   */
  function switchTab(targetTab) {
    if (targetTab === 'showcase') {
      tabShowcase.classList.add('active');
      tabPresentations.classList.remove('active');
      panelShowcase.style.display = 'block';
      panelPresentations.style.display = 'none';
      loadShowcaseDashboardData();
    } else {
      tabPresentations.classList.add('active');
      tabShowcase.classList.remove('active');
      panelPresentations.style.display = 'block';
      panelShowcase.style.display = 'none';
      loadDashboardData();
    }
  }

  if (tabPresentations) {
    tabPresentations.addEventListener('click', () => switchTab('presentations'));
  }
  if (tabShowcase) {
    tabShowcase.addEventListener('click', () => switchTab('showcase'));
  }

  /**
   * =========================================
   * 5. LOAD & RENDER PRESENTATIONS DATA
   * =========================================
   */
  async function loadDashboardData() {
    try {
      if (refreshBtn) refreshBtn.classList.add('loading');
      presentationsList = await backend.fetchPresentations();
      updateMetrics(presentationsList);
      renderTable(presentationsList);
    } catch (err) {
      console.error('Error fetching dashboard presentations:', err);
      showToast('Failed to load presentation list from Supabase.', 'error');
    } finally {
      if (refreshBtn) refreshBtn.classList.remove('loading');
    }
  }

  if (refreshBtn) {
    refreshBtn.addEventListener('click', () => {
      loadDashboardData();
      showToast('Presentations refreshed.', 'info');
    });
  }

  function updateMetrics(list) {
    if (metricTotal) metricTotal.textContent = list.length;
    if (tabPresBadge) tabPresBadge.textContent = list.length;
    
    const uniqueClients = new Set();
    let pptxCount = 0;

    list.forEach(p => {
      const client = p.client || p.client_name;
      if (client && client.trim()) uniqueClients.add(client.trim().toLowerCase());
      if (p.pptxUrl || p.pptx_url) pptxCount++;
    });

    if (metricClients) metricClients.textContent = uniqueClients.size;
    if (metricPptx) metricPptx.textContent = pptxCount;
  }

  function renderTable(list) {
    if (!presentationsTableBody) return;

    const query = (searchInput && typeof searchInput.value === 'string') ? searchInput.value.trim().toLowerCase() : '';
    const filtered = query
      ? list.filter(p => {
          const titleMatch = (p.title || '').toLowerCase().includes(query);
          const clientMatch = ((p.client || p.client_name) || '').toLowerCase().includes(query);
          const descMatch = (p.description || '').toLowerCase().includes(query);
          return titleMatch || clientMatch || descMatch;
        })
      : list;

    if (filtered.length === 0) {
      presentationsTableBody.innerHTML = '';
      if (tableEmptyState) tableEmptyState.style.display = 'block';
      return;
    }

    if (tableEmptyState) tableEmptyState.style.display = 'none';
    presentationsTableBody.innerHTML = '';

    filtered.forEach((pres) => {
      const tr = document.createElement('tr');
      tr.id = `row-${pres.id}`;

      const clientName = pres.client || pres.client_name || '—';
      const rawPptx = (pres.pptxUrl || pres.pptx_url || '').trim();
      const rawPdf = (pres.pdfUrl || pres.pdf_url || '').trim();

      const isPptx = (u) => {
        if (!u) return false;
        const c = u.split('?')[0].toLowerCase();
        return c.endsWith('.pptx') || c.endsWith('.ppt');
      };
      const isPdf = (u) => {
        if (!u) return false;
        const c = u.split('?')[0].toLowerCase();
        return c.endsWith('.pdf');
      };

      const pptxUrl = isPptx(rawPptx) ? rawPptx : '';
      const pdfUrl = isPdf(rawPdf) ? rawPdf : (isPdf(rawPptx) ? rawPptx : (rawPdf || ''));
      const hasPptx = Boolean(pptxUrl);
      const formattedDate = formatDate(pres.createdAt || pres.created_at);

      const platformBadge = hasPptx
        ? `<span class="table-file-badge pptx">🟠 PowerPoint</span>`
        : `<span class="table-file-badge" style="background:rgba(239,68,68,0.15);color:#f87171;border:1px solid rgba(239,68,68,0.35);">🔴 PDF Document</span>`;

      const downloadBadge = hasPptx && pptxUrl && !pptxUrl.startsWith('blob:')
        ? `<a href="${pptxUrl}" download="${escapeHtml(pres.title || 'deck')}.pptx" class="table-file-badge pptx" target="_blank" rel="noopener noreferrer" title="Download PowerPoint Deck (.pptx)">
             <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>
             Download PPTX
           </a>`
        : (pdfUrl && !pdfUrl.startsWith('blob:')
          ? `<a href="${pdfUrl}" download="${escapeHtml(pres.title || 'deck')}.pdf" class="table-file-badge" style="background:rgba(239,68,68,0.15);color:#f87171;border:1px solid rgba(239,68,68,0.35);" target="_blank" rel="noopener noreferrer" title="Download PDF Document (.pdf)">
               <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
               Download PDF
             </a>`
          : '');
      const formatBadgesHtml = `${platformBadge} ${downloadBadge}`.trim();

      const initialThumb = pres.thumbnail_url || pres.thumbnailUrl || '';
      const tools = window.BizmaticPresentationTools || window.BizmaticNeon || window.BizmaticBackend;
      const fallbackThumb = (tools && typeof tools.generateSlideMockup === 'function')
        ? tools.generateSlideMockup(pres.title || 'Presentation', clientName)
        : '';
      const displayThumb = initialThumb || fallbackThumb;

      tr.innerHTML = `
        <td class="col-thumb">
          <div class="table-thumb-wrap" title="Click to Preview" style="width: 72px; aspect-ratio: 16/9; border-radius: 6px; overflow: hidden; background: #0f172a; border: 1px solid rgba(255,255,255,0.1); cursor: pointer;">
            <img class="table-thumb-img" src="${displayThumb}" alt="${escapeHtml(pres.title)}" style="width: 100%; height: 100%; object-fit: cover; display: block;">
          </div>
        </td>
        <td class="col-title">
          <div class="table-title-wrap">
            <span class="table-title-text" title="${escapeHtml(pres.title)}">${escapeHtml(pres.title)}</span>
            ${pres.description ? `<span class="table-desc-text" title="${escapeHtml(pres.description)}">${escapeHtml(pres.description)}</span>` : ''}
          </div>
        </td>
        <td class="col-client">
          <span class="table-client-tag">${escapeHtml(clientName || '—')}</span>
        </td>
        <td class="col-formats">
          <div class="format-badges">
            ${formatBadgesHtml}
          </div>
        </td>
        <td class="col-date">
          <span class="table-date">${formattedDate}</span>
        </td>
        <td class="col-actions">
          <div class="row-actions">
            ${hasPptx ? `
            <a href="${getOfficeViewerUrl(pptxUrl)}" class="action-btn preview-btn" title="Open in Microsoft PowerPoint Web" target="_blank" rel="noopener noreferrer">
              <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
              <span>Open in PPTX</span>
            </a>` : `
            <a href="${pdfUrl}" class="action-btn preview-btn" title="View PDF Document" target="_blank" rel="noopener noreferrer">
              <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
              <span>View PDF</span>
            </a>`}
            <button class="action-btn edit-btn" title="Edit Presentation" data-id="${pres.id}">
              <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
              <span>Edit</span>
            </button>
            <button class="action-btn delete-btn" title="Delete Presentation" data-id="${pres.id}">
              <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
              <span>Delete</span>
            </button>
          </div>
        </td>
      `;

      // Bind row actions
      const thumbWrap = tr.querySelector('.table-thumb-wrap');
      const previewBtn = tr.querySelector('.preview-btn');
      const editBtn = tr.querySelector('.edit-btn');
      const deleteBtn = tr.querySelector('.delete-btn');

      if (thumbWrap) {
        thumbWrap.addEventListener('click', () => {
          if (pptxUrl) {
            openPptxInOfficeViewer(pptxUrl);
          } else {
            openAdminPreview(pres);
          }
        });
      }
      if (previewBtn && previewBtn.tagName === 'BUTTON') {
        previewBtn.addEventListener('click', () => openAdminPreview(pres));
      }
      if (editBtn) editBtn.addEventListener('click', () => openEditModal(pres));
      if (deleteBtn) deleteBtn.addEventListener('click', () => openDeleteModal(pres));

      presentationsTableBody.appendChild(tr);
    });
  }

  // Presentations search input
  if (searchInput) {
    searchInput.addEventListener('input', () => {
      const val = searchInput.value;
      if (clearSearchBtn) clearSearchBtn.style.display = val ? 'block' : 'none';
      renderTable(presentationsList);
    });
  }

  if (clearSearchBtn) {
    clearSearchBtn.addEventListener('click', () => {
      if (searchInput) searchInput.value = '';
      clearSearchBtn.style.display = 'none';
      renderTable(presentationsList);
    });
  }

  /**
   * =========================================
   * 6. LOAD & RENDER SHOWCASE VIDEOS DATA
   * =========================================
   */
  async function loadShowcaseDashboardData() {
    try {
      if (refreshShowcaseBtn) refreshShowcaseBtn.classList.add('loading');
      showcaseVideosList = await backend.fetchShowcaseVideos();
      updateShowcaseMetrics(showcaseVideosList);
      renderShowcaseTable(showcaseVideosList);
    } catch (err) {
      console.error('Error fetching showcase videos:', err);
      showToast('Failed to load showcase videos from Supabase.', 'error');
    } finally {
      if (refreshShowcaseBtn) refreshShowcaseBtn.classList.remove('loading');
    }
  }

  if (refreshShowcaseBtn) {
    refreshShowcaseBtn.addEventListener('click', () => {
      loadShowcaseDashboardData();
      showToast('Showcase videos refreshed.', 'info');
    });
  }

  function updateShowcaseMetrics(list) {
    if (metricShowcaseTotal) metricShowcaseTotal.textContent = list.length;
    if (tabShowcaseBadge) tabShowcaseBadge.textContent = list.length;
    
    // Compute next suggested order slot
    let maxOrder = 0;
    list.forEach(v => {
      const ord = typeof v.display_order === 'number' ? v.display_order : v.displayOrder || 0;
      if (ord > maxOrder) maxOrder = ord;
    });
    if (metricShowcaseNextSlot) metricShowcaseNextSlot.textContent = maxOrder + 1;
    if (uploadShowcaseOrder) uploadShowcaseOrder.value = maxOrder + 1;
  }

  function renderShowcaseTable(list) {
    if (!showcaseTableBody) return;

    const query = (searchShowcaseInput && typeof searchShowcaseInput.value === 'string') ? searchShowcaseInput.value.trim().toLowerCase() : '';
    const filtered = query
      ? list.filter(v => (v.title || '').toLowerCase().includes(query))
      : list;

    if (filtered.length === 0) {
      showcaseTableBody.innerHTML = '';
      if (tableShowcaseEmptyState) tableShowcaseEmptyState.style.display = 'block';
      return;
    }

    if (tableShowcaseEmptyState) tableShowcaseEmptyState.style.display = 'none';
    showcaseTableBody.innerHTML = '';

    filtered.forEach((video, index) => {
      const tr = document.createElement('tr');
      tr.id = `showcase-row-${video.id}`;

      const videoUrl = video.video_url || video.videoUrl || '';
      const formattedDate = formatDate(video.created_at || video.createdAt);
      const displayOrder = typeof video.display_order === 'number' ? video.display_order : (video.displayOrder || index + 1);

      tr.innerHTML = `
        <td class="col-thumb">
          <div class="video-thumb-wrap" title="Click to Preview Video">
            <video src="${videoUrl}" preload="metadata" muted></video>
            <span class="video-thumb-play-icon">▶</span>
          </div>
        </td>
        <td class="col-title">
          <div class="table-title-wrap">
            <span class="table-title-text">${escapeHtml((video.title && video.title.trim()) ? video.title : 'Untitled Video')}</span>
            <span class="table-desc-text" style="color: rgba(255,255,255,0.4); font-size: 0.75rem;">Asset: ${escapeHtml(video.video_path || video.videoPath || 'video file')}</span>
          </div>
        </td>
        <td class="col-order">
          <div class="order-cell-wrap">
            <span class="order-badge">#${displayOrder}</span>
            <div class="order-btn-group">
              <button type="button" class="order-btn order-up-btn" title="Move Up" ${index === 0 ? 'disabled' : ''}>▲</button>
              <button type="button" class="order-btn order-down-btn" title="Move Down" ${index === filtered.length - 1 ? 'disabled' : ''}>▼</button>
            </div>
          </div>
        </td>
        <td class="col-date">
          <span class="table-date">${formattedDate}</span>
        </td>
        <td class="col-actions">
          <div class="row-actions">
            <button class="action-btn preview-btn" title="Play Video" data-id="${video.id}">
              <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2"><polygon points="5 3 19 12 5 21 5 3"/></svg>
              <span>Play</span>
            </button>
            <button class="action-btn edit-btn" title="Edit Video Details" data-id="${video.id}">
              <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
              <span>Edit</span>
            </button>
            <button class="action-btn delete-btn" title="Delete Video" data-id="${video.id}">
              <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
              <span>Delete</span>
            </button>
          </div>
        </td>
      `;

      // Bind row actions
      const thumbWrap = tr.querySelector('.video-thumb-wrap');
      const previewBtn = tr.querySelector('.preview-btn');
      const editBtn = tr.querySelector('.edit-btn');
      const deleteBtn = tr.querySelector('.delete-btn');
      const orderUpBtn = tr.querySelector('.order-up-btn');
      const orderDownBtn = tr.querySelector('.order-down-btn');

      if (thumbWrap) thumbWrap.addEventListener('click', () => openAdminVideoPreview(video));
      if (previewBtn) previewBtn.addEventListener('click', () => openAdminVideoPreview(video));
      if (editBtn) editBtn.addEventListener('click', () => openEditShowcaseModal(video));
      if (deleteBtn) deleteBtn.addEventListener('click', () => openDeleteShowcaseModal(video));
      if (orderUpBtn) orderUpBtn.addEventListener('click', () => moveShowcaseVideo(video.id, 'up'));
      if (orderDownBtn) orderDownBtn.addEventListener('click', () => moveShowcaseVideo(video.id, 'down'));

      showcaseTableBody.appendChild(tr);
    });
  }

  async function moveShowcaseVideo(id, direction) {
    const list = [...showcaseVideosList];
    const index = list.findIndex(v => v.id === id);
    if (index === -1) return;

    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= list.length) return;

    // Swap items
    const temp = list[index];
    list[index] = list[targetIndex];
    list[targetIndex] = temp;

    // Reassign display_order sequentially
    const orderUpdates = list.map((item, idx) => ({
      id: item.id,
      display_order: idx + 1
    }));

    try {
      await backend.reorderShowcaseVideos(orderUpdates);
      showcaseVideosList = list.map((item, idx) => ({
        ...item,
        display_order: idx + 1,
        displayOrder: idx + 1
      }));
      renderShowcaseTable(showcaseVideosList);
      showToast('Video order updated.', 'success');
    } catch (err) {
      console.error('Error reordering showcase videos:', err);
      showToast('Failed to update order.', 'error');
    }
  }

  // Showcase search input
  if (searchShowcaseInput) {
    searchShowcaseInput.addEventListener('input', () => {
      const val = searchShowcaseInput.value;
      if (clearSearchShowcaseBtn) clearSearchShowcaseBtn.style.display = val ? 'block' : 'none';
      renderShowcaseTable(showcaseVideosList);
    });
  }

  if (clearSearchShowcaseBtn) {
    clearSearchShowcaseBtn.addEventListener('click', () => {
      if (searchShowcaseInput) searchShowcaseInput.value = '';
      clearSearchShowcaseBtn.style.display = 'none';
      renderShowcaseTable(showcaseVideosList);
    });
  }

  /**
   * =========================================
   * 7. PRESENTATIONS DROPZONES & MODALS
   * =========================================
   */
  function initDropzones() {
    if (pptxDropzone && pptxFileInput) {
      pptxDropzone.addEventListener('click', (e) => {
        if (e.target !== removePptxFileBtn) {
          pptxFileInput.click();
        }
      });

      pptxFileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) handlePptxFileSelect(file);
      });

      pptxDropzone.addEventListener('dragover', (e) => {
        e.preventDefault();
        pptxDropzone.classList.add('drag-active');
      });

      pptxDropzone.addEventListener('dragleave', () => {
        pptxDropzone.classList.remove('drag-active');
      });

      pptxDropzone.addEventListener('drop', (e) => {
        e.preventDefault();
        pptxDropzone.classList.remove('drag-active');
        const file = e.dataTransfer.files[0];
        if (file) handlePptxFileSelect(file);
      });

      if (removePptxFileBtn) {
        removePptxFileBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          clearPptxSelection();
        });
      }
    }



    // Custom Thumbnail Dropzone
    if (customThumbDropzone && customThumbFileInput) {
      customThumbDropzone.addEventListener('click', (e) => {
        if (e.target !== removeCustomThumbBtn) {
          customThumbFileInput.click();
        }
      });

      customThumbFileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) handleCustomThumbFileSelect(file);
      });

      customThumbDropzone.addEventListener('dragover', (e) => {
        e.preventDefault();
        customThumbDropzone.classList.add('drag-active');
      });

      customThumbDropzone.addEventListener('dragleave', () => {
        customThumbDropzone.classList.remove('drag-active');
      });

      customThumbDropzone.addEventListener('drop', (e) => {
        e.preventDefault();
        customThumbDropzone.classList.remove('drag-active');
        const file = e.dataTransfer.files[0];
        if (file) handleCustomThumbFileSelect(file);
      });

      if (removeCustomThumbBtn) {
        removeCustomThumbBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          clearCustomThumbSelection();
        });
      }
    }

  }

  let uploadSlideDataUrl = null;
  let uploadParsedSlides = null;
  let uploadPageCount = null;
  let selectedCustomThumbFile = null;
  let editSlideDataUrl = null;
  let selectedEditCustomThumbFile = null;

  async function handlePptxFileSelect(file) {
    if (file.size > MAX_FILE_SIZE_BYTES) {
      showToast(`File size is ${formatBytes(file.size)}. Storage limit is 50MB. Please upload a smaller file.`, 'error');
      return;
    }

    selectedPptxFile = file;
    uploadSlideDataUrl = null;
    uploadParsedSlides = null;
    uploadPageCount = null;
    if (pptxFileName) pptxFileName.textContent = file.name;
    if (pptxFileSize) pptxFileSize.textContent = formatBytes(file.size);
    if (pptxDropContent) pptxDropContent.style.display = 'none';
    if (pptxSelectedInfo) pptxSelectedInfo.style.display = 'flex';

    const slideImg = document.getElementById('pptxSlidePreviewImg');
    const badge = document.getElementById('slideDetectedBadge');
    if (badge) badge.textContent = 'Parsing Presentation Slides & Media...';

    const tools = window.BizmaticPresentationTools || window.BizmaticNeon || window.BizmaticBackend;
    const titleVal = uploadTitle ? uploadTitle.value : '';
    const clientVal = uploadClient ? uploadClient.value : '';

    if (tools && typeof tools.parsePptxFile === 'function') {
      try {
        const parsed = await tools.parsePptxFile(file, titleVal, clientVal);
        uploadSlideDataUrl = parsed.thumbnailUrl;
        uploadParsedSlides = parsed.slides;
        uploadPageCount = parsed.pageCount;

        if (slideImg && uploadSlideDataUrl) {
          slideImg.src = uploadSlideDataUrl;
          slideImg.style.display = 'block';
        }
        if (badge) badge.textContent = `✓ ${parsed.pageCount} Slides & Media Extracted`;
      } catch (err) {
        console.warn('Slide parsing failed:', err);
        if (badge) badge.textContent = 'Slide Preview Ready';
      }
    }
  }

  function clearPptxSelection() {
    selectedPptxFile = null;
    uploadSlideDataUrl = null;
    uploadParsedSlides = null;
    uploadPageCount = null;
    if (pptxFileInput) pptxFileInput.value = '';
    const slideImg = document.getElementById('pptxSlidePreviewImg');
    if (slideImg) { slideImg.src = ''; }
    if (pptxDropContent) pptxDropContent.style.display = 'flex';
    if (pptxSelectedInfo) pptxSelectedInfo.style.display = 'none';
  }

  function handleCustomThumbFileSelect(file) {
    if (!file.type.startsWith('image/')) {
      showToast('Please select a valid image file (PNG, JPG, WEBP).', 'error');
      return;
    }
    selectedCustomThumbFile = file;
    if (customThumbFileName) customThumbFileName.textContent = file.name;
    if (customThumbFileSize) customThumbFileSize.textContent = formatBytes(file.size);
    if (customThumbDropContent) customThumbDropContent.style.display = 'none';
    if (customThumbSelectedInfo) customThumbSelectedInfo.style.display = 'flex';

    const reader = new FileReader();
    reader.onload = (e) => {
      if (customThumbPreviewImg) customThumbPreviewImg.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  function clearCustomThumbSelection() {
    selectedCustomThumbFile = null;
    if (customThumbFileInput) customThumbFileInput.value = '';
    if (customThumbPreviewImg) customThumbPreviewImg.src = '';
    if (customThumbDropContent) customThumbDropContent.style.display = 'flex';
    if (customThumbSelectedInfo) customThumbSelectedInfo.style.display = 'none';
  }

  function openUploadModal() {
    clearPptxSelection();
    clearCustomThumbSelection();
    if (uploadForm) uploadForm.reset();
    if (uploadProgressWrap) uploadProgressWrap.style.display = 'none';
    if (uploadModal) uploadModal.style.display = 'flex';
  }

  function closeUploadModal() {
    if (uploadModal) uploadModal.style.display = 'none';
  }

  if (uploadForm) {
    uploadForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const title = uploadTitle.value.trim();
      const client = uploadClient.value.trim();
      const desc = uploadDesc.value.trim();

      if (!title) {
        showToast('Please enter a presentation title.', 'error');
        return;
      }

      if (!selectedPptxFile) {
        showToast('Please select a PowerPoint (.pptx) file to upload.', 'error');
        return;
      }

      setBtnLoading(submitUploadBtn, true);
      if (uploadProgressWrap) uploadProgressWrap.style.display = 'block';

      try {
        let pptxUrl = null;
        let pptxPath = null;

        // 1. Upload PPTX to Supabase Storage
        if (progressLabel) progressLabel.textContent = 'Uploading PowerPoint deck (.pptx)...';
        const fileExt = selectedPptxFile.name.split('.').pop() || 'pptx';
        const storagePath = `decks/${Date.now()}_${Math.random().toString(36).substring(2, 8)}.${fileExt}`;
        const pptxRes = await backend.uploadStorageFile(selectedPptxFile, storagePath, (pct) => {
          if (progressBar) progressBar.style.width = `${pct}%`;
          if (progressPct) progressPct.textContent = `${pct}%`;
        });
        pptxUrl = pptxRes.url;
        pptxPath = pptxRes.path;

        let thumbUrl = uploadSlideDataUrl || null;
        let thumbPath = null;

        // 3. Custom thumbnail
        if (selectedCustomThumbFile) {
          try {
            const thumbExt = selectedCustomThumbFile.name.split('.').pop() || 'jpg';
            const thumbStoragePath = `thumbnails/${Date.now()}_custom_${Math.random().toString(36).substring(2, 6)}.${thumbExt}`;
            const thumbUpload = await backend.uploadStorageFile(selectedCustomThumbFile, thumbStoragePath, () => {});
            if (thumbUpload && thumbUpload.url) {
              thumbUrl = thumbUpload.url;
              thumbPath = thumbUpload.path;
            }
          } catch (e) {
            console.warn("Custom thumbnail upload warning:", e);
          }
        }

        // If no thumbnail yet, generate fallback
        if (!thumbUrl) {
          const tools = window.BizmaticPresentationTools || window.BizmaticNeon;
          if (tools && tools.generateSlideMockup) {
            thumbUrl = tools.generateSlideMockup(title, client);
          }
        }

        // Upload extracted slide media (images and videos) to Supabase Storage
        if (Array.isArray(uploadParsedSlides) && uploadParsedSlides.length > 0) {
          if (progressLabel) progressLabel.textContent = 'Uploading slide media & graphics to Supabase...';
          
          for (let i = 0; i < uploadParsedSlides.length; i++) {
            const slide = uploadParsedSlides[i];

            // 1. Upload slide video if present
            if (slide.video && (slide.video.startsWith('blob:') || slide.video.startsWith('data:'))) {
              try {
                let videoBlob = null;
                if (slide.video.startsWith('blob:')) {
                  const vRes = await fetch(slide.video);
                  videoBlob = await vRes.blob();
                } else if (backend.dataUrlToBlob) {
                  videoBlob = backend.dataUrlToBlob(slide.video);
                }
                if (videoBlob) {
                  const vPath = `media/${Date.now()}_slide_${slide.slideNumber}_video.mp4`;
                  const vUpload = await backend.uploadStorageFile(videoBlob, vPath, () => {});
                  if (vUpload && vUpload.url) {
                    slide.video = vUpload.url;
                  }
                }
              } catch (vErr) {
                console.warn(`Video upload for slide ${slide.slideNumber} notice:`, vErr);
              }
            }

            // 2. Upload slide image if present
            if (slide.image && slide.image.startsWith('data:')) {
              try {
                const imgBlob = backend.dataUrlToBlob ? backend.dataUrlToBlob(slide.image) : null;
                if (imgBlob) {
                  const imgExt = slide.image.includes('png') ? 'png' : 'jpg';
                  const imgPath = `media/${Date.now()}_slide_${slide.slideNumber}_img.${imgExt}`;
                  const imgUpload = await backend.uploadStorageFile(imgBlob, imgPath, () => {});
                  if (imgUpload && imgUpload.url) {
                    slide.image = imgUpload.url;
                  }
                }
              } catch (iErr) {
                console.warn(`Image upload for slide ${slide.slideNumber} notice:`, iErr);
              }
            }
          }
        }

        function sanitizeSlidesForAdmin(slides) {
          if (!Array.isArray(slides)) return null;
          return slides.map(s => ({
            slideNumber: s.slideNumber,
            type: s.type || 'content',
            title: s.title || `Slide ${s.slideNumber}`,
            subtitle: s.subtitle || '',
            client: s.client || '',
            bullets: Array.isArray(s.bullets) ? s.bullets.slice(0, 8) : [],
            image: s.image && s.image.startsWith('http') ? s.image : null,
            video: s.video && s.video.startsWith('http') ? s.video : null
          }));
        }

        await backend.createPresentationDoc({
          title,
          client,
          description: desc,
          embed_url: pptxUrl,
          embed_type: 'powerpoint',
          pptx_url: pptxUrl,
          pptx_path: pptxPath,
          pdf_url: null,
          pdf_path: null,
          thumbnail_url: thumbUrl,
          thumbnail_path: thumbPath,
          slides_data: sanitizeSlidesForAdmin(uploadParsedSlides),
          page_count: uploadPageCount || (uploadParsedSlides ? uploadParsedSlides.length : 1)
        });

        showToast('Presentation published successfully!', 'success');
        closeUploadModal();
        loadDashboardData();
      } catch (err) {
        console.error('Presentation upload error:', err);
        showToast(err.message || 'Failed to upload presentation.', 'error');
      } finally {
        setBtnLoading(submitUploadBtn, false);
      }
    });
  }

  function openEditModal(pres) {
    if (!editModal) return;
    editPresId.value = pres.id;
    editTitle.value = pres.title || '';
    editClient.value = pres.client || pres.client_name || '';
    editDesc.value = pres.description || '';

    currentPptxName.textContent = pres.pptxPath || pres.pptx_path || (pres.pptx_url ? 'Current PPTX Attached' : 'None attached');
    if (currentThumbName) {
      currentThumbName.textContent = (pres.thumbnail_url || pres.thumbnailUrl) ? 'Custom / Extracted Thumbnail Attached' : 'Auto-extracts from PPTX';
    }
    if (editPptxFileInput) editPptxFileInput.value = '';
    if (editThumbFileInput) editThumbFileInput.value = '';
    const editPreviewWrap = document.getElementById('editSlidePreviewWrap');
    if (editPreviewWrap) editPreviewWrap.style.display = 'none';
    const editCustomThumbPreviewWrap = document.getElementById('editCustomThumbPreviewWrap');
    if (editCustomThumbPreviewWrap) editCustomThumbPreviewWrap.style.display = 'none';
    editSlideDataUrl = null;
    selectedEditCustomThumbFile = null;
    if (editProgressWrap) editProgressWrap.style.display = 'none';
    editModal.style.display = 'flex';
  }

  function closeEditModal() {
    if (editModal) editModal.style.display = 'none';
  }

  if (editPptxFileInput) {
    editPptxFileInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) {
        const wrap = document.getElementById('editSlidePreviewWrap');
        const img = document.getElementById('editSlidePreviewImg');
        const tools = window.BizmaticPresentationTools || window.BizmaticSupabase;
        if (tools && typeof tools.extractPptxFirstSlide === 'function') {
          tools.extractPptxFirstSlide(file, editTitle.value, editClient.value).then(dataUrl => {
            editSlideDataUrl = dataUrl;
            if (img) img.src = dataUrl;
            if (wrap) wrap.style.display = 'block';
          });
        }
      }
    });
  }


  if (editThumbFileInput) {
    editThumbFileInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file && file.type.startsWith('image/')) {
        selectedEditCustomThumbFile = file;
        const reader = new FileReader();
        reader.onload = (evt) => {
          if (editCustomThumbPreviewImg) editCustomThumbPreviewImg.src = evt.target.result;
          if (editCustomThumbPreviewWrap) editCustomThumbPreviewWrap.style.display = 'block';
        };
        reader.readAsDataURL(file);
      }
    });
  }

  if (editForm) {
    editForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const id = editPresId.value;
      const title = editTitle.value.trim();
      const client = editClient.value.trim();
      const desc = editDesc.value.trim();
      const newPptxFile = editPptxFileInput.files[0];

      if (!title) {
        showToast('Please enter a presentation title.', 'error');
        return;
      }

      setBtnLoading(submitEditBtn, true);

      try {
        const updateData = {
          title,
          client,
          description: desc,
          embed_type: 'powerpoint'
        };

        if (newPptxFile) {
          if (newPptxFile.size > MAX_FILE_SIZE_BYTES) {
            showToast(`New PowerPoint file is ${formatBytes(newPptxFile.size)}. Must be under 50MB for Supabase Storage.`, 'error');
            setBtnLoading(submitEditBtn, false);
            return;
          }

          if (editProgressWrap) editProgressWrap.style.display = 'block';
          const fileExt = newPptxFile.name.split('.').pop() || 'pptx';
          const storagePath = `decks/${Date.now()}_${Math.random().toString(36).substring(2, 8)}.${fileExt}`;

          const uploadResult = await backend.uploadStorageFile(
            newPptxFile,
            storagePath,
            (pct) => {
              if (editProgressBar) editProgressBar.style.width = `${pct}%`;
              if (editProgressPct) editProgressPct.textContent = `${pct}%`;
            }
          );

          updateData.pptx_url = uploadResult.url;
          updateData.pptx_path = uploadResult.path;

          const tools = window.BizmaticPresentationTools || window.BizmaticNeon;
          if (tools && typeof tools.parsePptxFile === 'function') {
            try {
              const parsed = await tools.parsePptxFile(newPptxFile, title, client);
              updateData.slides_data = parsed.slides;
              updateData.page_count = parsed.pageCount;
              if (!updateData.thumbnail_url && parsed.thumbnailUrl) {
                updateData.thumbnail_url = parsed.thumbnailUrl;
              }
            } catch (err) {
              console.warn("Edit slide parse notice:", err);
            }
          }
        }

        // Handle custom thumbnail or auto-extracted slide in edit
        if (selectedEditCustomThumbFile) {
          try {
            const thumbExt = selectedEditCustomThumbFile.name.split('.').pop() || 'jpg';
            const thumbStoragePath = `thumbnails/${Date.now()}_custom_${Math.random().toString(36).substring(2, 6)}.${thumbExt}`;
            const thumbUpload = await backend.uploadStorageFile(selectedEditCustomThumbFile, thumbStoragePath, () => {});
            if (thumbUpload && thumbUpload.url) {
              updateData.thumbnail_url = thumbUpload.url;
              updateData.thumbnail_path = thumbUpload.path;
            }
          } catch (e) {
            console.warn("Edit custom thumbnail upload warning:", e);
          }
        } else if (newPptxFile && editSlideDataUrl && backend.dataUrlToBlob) {
          try {
            const thumbBlob = backend.dataUrlToBlob(editSlideDataUrl);
            const thumbStoragePath = `thumbnails/${Date.now()}_thumb.jpg`;
            const thumbUpload = await backend.uploadStorageFile(thumbBlob, thumbStoragePath, () => {});
            if (thumbUpload && thumbUpload.url) {
              updateData.thumbnail_url = thumbUpload.url;
              updateData.thumbnail_path = thumbUpload.path;
            }
          } catch (e) {
            console.warn("Edit thumbnail upload warning:", e);
          }
        }

        await backend.updatePresentationDoc(id, updateData);
        showToast('Presentation updated successfully.', 'success');
        closeEditModal();
        loadDashboardData();
      } catch (err) {
        console.error('Edit error:', err);
        showToast(err.message || 'Failed to update presentation.', 'error');
      } finally {
        setBtnLoading(submitEditBtn, false);
      }
    });
  }

  function openDeleteModal(pres) {
    presentationToDelete = pres;
    window.currentPresentationToDelete = pres;
    const modal = document.getElementById('deleteModal');
    if (modal && pres) modal.setAttribute('data-id', pres.id);
    const btn = document.getElementById('confirmDeleteBtn');
    if (btn && pres) btn.setAttribute('data-id', pres.id);
    if (deleteDeckTitle) deleteDeckTitle.textContent = `"${pres.title || 'Presentation'}"`;
    if (deleteModal) deleteModal.style.display = 'flex';
  }

  function closeDeleteModal() {
    presentationToDelete = null;
    window.currentPresentationToDelete = null;
    if (deleteModal) {
      deleteModal.style.display = 'none';
      deleteModal.removeAttribute('data-id');
    }
  }

  window.confirmDeletePresentationNow = async function(e) {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    const btn = document.getElementById('confirmDeleteBtn') || (e && e.currentTarget);
    setBtnLoading(btn, true);

    try {
      const modal = document.getElementById('deleteModal');
      const idToDelete = (presentationToDelete && presentationToDelete.id) ||
                         (window.currentPresentationToDelete && window.currentPresentationToDelete.id) ||
                         (btn && btn.getAttribute('data-id')) ||
                         (modal && modal.getAttribute('data-id'));

      if (!idToDelete) {
        console.warn('No presentation ID identified to delete.');
        closeDeleteModal();
        return;
      }

      // 1. Instant optimistic table update
      presentationsList = presentationsList.filter(p => String(p.id).trim() !== String(idToDelete).trim());
      renderTable(presentationsList);
      updateMetrics(presentationsList);
      closeDeleteModal();

      // 2. Persist deletion remotely and locally
      await backend.deletePresentationDoc(idToDelete);
      showToast('Presentation permanently deleted.', 'info');

      // 3. Re-sync table data
      await loadDashboardData();
    } catch (err) {
      console.error('Delete presentation error:', err);
      showToast(err.message || 'Failed to delete presentation.', 'error');
    } finally {
      setBtnLoading(btn, false);
    }
  };

  if (closeDeleteModalBtn) closeDeleteModalBtn.addEventListener('click', closeDeleteModal);
  if (cancelDeleteBtn) cancelDeleteBtn.addEventListener('click', closeDeleteModal);
  if (deleteModalBackdrop) deleteModalBackdrop.addEventListener('click', closeDeleteModal);

  const allConfirmDeleteBtns = document.querySelectorAll('#confirmDeleteBtn');
  allConfirmDeleteBtns.forEach(btn => {
    btn.addEventListener('click', window.confirmDeletePresentationNow);
  });

  // Showcase Delete Modal Handlers
  let showcaseToDelete = null;

  function openDeleteShowcaseModal(video) {
    showcaseToDelete = video;
    window.currentShowcaseToDelete = video;
    const modal = document.getElementById('deleteShowcaseModal');
    if (modal && video) modal.setAttribute('data-id', video.id);
    const btn = document.getElementById('confirmDeleteShowcaseBtn');
    if (btn && video) btn.setAttribute('data-id', video.id);
    if (deleteShowcaseVideoTitle) deleteShowcaseVideoTitle.textContent = `"${video.title || 'Untitled Video'}"`;
    if (deleteShowcaseModal) deleteShowcaseModal.style.display = 'flex';
  }

  function closeDeleteShowcaseModal() {
    showcaseToDelete = null;
    window.currentShowcaseToDelete = null;
    if (deleteShowcaseModal) {
      deleteShowcaseModal.style.display = 'none';
      deleteShowcaseModal.removeAttribute('data-id');
    }
  }

  window.confirmDeleteShowcaseNow = async function(e) {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    const btn = document.getElementById('confirmDeleteShowcaseBtn') || (e && e.currentTarget);
    setBtnLoading(btn, true);

    try {
      const modal = document.getElementById('deleteShowcaseModal');
      const idToDelete = (showcaseToDelete && showcaseToDelete.id) ||
                         (window.currentShowcaseToDelete && window.currentShowcaseToDelete.id) ||
                         (btn && btn.getAttribute('data-id')) ||
                         (modal && modal.getAttribute('data-id'));

      if (!idToDelete) {
        closeDeleteShowcaseModal();
        return;
      }

      showcaseVideosList = showcaseVideosList.filter(v => String(v.id).trim() !== String(idToDelete).trim());
      renderShowcaseTable(showcaseVideosList);
      updateShowcaseMetrics(showcaseVideosList);
      closeDeleteShowcaseModal();

      await backend.deleteShowcaseVideoDoc(idToDelete);
      showToast('Showcase video permanently deleted.', 'info');

      await loadShowcaseDashboardData();
    } catch (err) {
      console.error('Delete showcase error:', err);
      showToast(err.message || 'Failed to delete showcase video.', 'error');
    } finally {
      setBtnLoading(btn, false);
    }
  };

  if (closeDeleteShowcaseModalBtn) closeDeleteShowcaseModalBtn.addEventListener('click', closeDeleteShowcaseModal);
  if (cancelDeleteShowcaseBtn) cancelDeleteShowcaseBtn.addEventListener('click', closeDeleteShowcaseModal);
  if (deleteShowcaseModalBackdrop) deleteShowcaseModalBackdrop.addEventListener('click', closeDeleteShowcaseModal);

  const allConfirmDeleteShowcaseBtns = document.querySelectorAll('#confirmDeleteShowcaseBtn');
  allConfirmDeleteShowcaseBtns.forEach(btn => {
    btn.addEventListener('click', window.confirmDeleteShowcaseNow);
  });

  let adminDeckSlides = [];
  let adminCurrentSlideIdx = 0;
  let adminAutoplayTimer = null;
  let adminIsPlaying = false;

  const adminPlayerContainer = document.getElementById('adminPlayerContainer');
  const adminSlideCanvas = document.getElementById('adminSlideCanvas');
  const adminStageArrowLeft = document.getElementById('adminStageArrowLeft');
  const adminStageArrowRight = document.getElementById('adminStageArrowRight');
  const adminBtnPrevSlide = document.getElementById('adminBtnPrevSlide');
  const adminBtnNextSlide = document.getElementById('adminBtnNextSlide');
  const adminBtnPlayPause = document.getElementById('adminBtnPlayPause');
  const adminSlideCounter = document.getElementById('adminSlideCounter');
  const adminThumbnailsScroll = document.getElementById('adminThumbnailsScroll');

  function renderAdminSlideCanvas(slide, canvas) {
    if (!canvas || !slide) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;

    ctx.clearRect(0, 0, w, h);

    // Deep silk background
    const bgGrad = ctx.createLinearGradient(0, 0, w, h);
    bgGrad.addColorStop(0, '#030508');
    bgGrad.addColorStop(0.3, '#080C14');
    bgGrad.addColorStop(0.7, '#0D1422');
    bgGrad.addColorStop(1, '#05070B');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Logo / Branding in top-left
    ctx.save();
    ctx.font = 'bold 22px "Plus Jakarta Sans", sans-serif';
    const logoGrad = ctx.createLinearGradient(60, 45, 120, 45);
    logoGrad.addColorStop(0, '#38BDF8');
    logoGrad.addColorStop(1, '#EC4899');
    ctx.fillStyle = logoGrad;
    ctx.fillText('EX', 60, 68);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Bizmatic', 95, 68);

    ctx.fillStyle = '#38BDF8';
    ctx.fillText('X', 188, 68);
    ctx.restore();

    // Slide Title & Golden Accent Divider
    const titleText = (slide.title || (slide.slideNumber === 1 ? 'BIZMATICX PRESENTATION' : `Slide ${slide.slideNumber}`)).trim();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 36px "Cinzel", "Georgia", "Plus Jakarta Sans", serif';
    ctx.fillText(titleText.toUpperCase(), w / 2, 132);

    const textW = ctx.measureText(titleText.toUpperCase()).width;
    const barW = Math.min(w * 0.7, Math.max(280, textW + 80));
    const barX = (w - barW) / 2;
    const barGrad = ctx.createLinearGradient(barX, 152, barX + barW, 152);
    barGrad.addColorStop(0, 'rgba(245, 158, 11, 0)');
    barGrad.addColorStop(0.2, '#F59E0B');
    barGrad.addColorStop(0.5, '#FDE047');
    barGrad.addColorStop(0.8, '#F59E0B');
    barGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = barGrad;
    ctx.fillRect(barX, 152, barW, 3.5);
    ctx.textAlign = 'left';

    const bullets = Array.isArray(slide.bullets) ? slide.bullets : [];
    const hasImage = Boolean(slide.image || (slide.images && slide.images.length > 0));
    const contentStartX = hasImage ? 80 : 180;
    const contentWidth = hasImage ? 560 : 920;

    // Word wrapping helper
    function wrapAndDraw(text, x, y, maxW, lineH) {
      const words = String(text).trim().split(/\s+/);
      let curLine = '';
      let curY = y;
      for (let n = 0; n < words.length; n++) {
        const test = curLine ? `${curLine} ${words[n]}` : words[n];
        if (ctx.measureText(test).width > maxW && n > 0) {
          ctx.fillText(curLine, x, curY);
          curLine = words[n];
          curY += lineH;
        } else {
          curLine = test;
        }
      }
      if (curLine) {
        ctx.fillText(curLine, x, curY);
        curY += lineH;
      }
      return curY;
    }

    let fontSize = bullets.length <= 4 ? 24 : bullets.length > 7 ? 19 : 22;
    let lineSpacing = bullets.length <= 4 ? 38 : bullets.length > 7 ? 29 : 34;
    let bulletGap = bullets.length <= 4 ? 20 : bullets.length > 7 ? 10 : 16;
    ctx.font = `bold ${fontSize}px "Plus Jakarta Sans", sans-serif`;

    let currY = 225;
    bullets.forEach((bullet, idx) => {
      if (idx >= 8 || currY > h - 85) return;
      ctx.fillStyle = '#EAB308';
      ctx.beginPath();
      ctx.arc(contentStartX, currY - (fontSize * 0.35), 4.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      currY = wrapAndDraw(bullet, contentStartX + 22, currY, contentWidth, lineSpacing);
      currY += bulletGap;
    });

    if (hasImage) {
      const slideImgSrc = slide.image || (slide.images && slide.images[0]);
      const img = new Image();
      img.onload = () => {
        ctx.save();
        ctx.drawImage(img, 680, 175, 520, 480);
        ctx.strokeStyle = 'rgba(234, 179, 8, 0.45)';
        ctx.lineWidth = 2;
        ctx.strokeRect(680, 175, 520, 480);
        ctx.restore();
      };
      img.src = slideImgSrc;
    }

    ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.font = '15px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`Slide ${slide.slideNumber} • BizmaticX Management Portal`, w - 380, h - 45);
  }

  function goToAdminSlide(idx) {
    if (idx < 0 || idx >= adminDeckSlides.length) return;
    adminCurrentSlideIdx = idx;
    const slide = adminDeckSlides[adminCurrentSlideIdx];
    const slideVideo = slide.video || (slide.videos && slide.videos[0]) || null;
    const videoEl = document.getElementById('adminSlideVideo');

    if (slideVideo && videoEl) {
      if (adminSlideCanvas) adminSlideCanvas.style.display = 'none';
      videoEl.style.display = 'block';
      if (videoEl.src !== slideVideo) videoEl.src = slideVideo;
      videoEl.play().catch(() => {});
    } else {
      if (videoEl) {
        videoEl.pause();
        videoEl.style.display = 'none';
      }
      if (adminSlideCanvas) {
        adminSlideCanvas.style.display = 'block';
        renderAdminSlideCanvas(slide, adminSlideCanvas);
      }
    }

    if (adminSlideCounter) {
      adminSlideCounter.textContent = `Slide ${adminCurrentSlideIdx + 1} of ${adminDeckSlides.length}`;
    }

    if (adminStageArrowLeft) adminStageArrowLeft.disabled = adminCurrentSlideIdx === 0;
    if (adminStageArrowRight) adminStageArrowRight.disabled = adminCurrentSlideIdx === adminDeckSlides.length - 1;
    if (adminBtnPrevSlide) adminBtnPrevSlide.disabled = adminCurrentSlideIdx === 0;
    if (adminBtnNextSlide) adminBtnNextSlide.disabled = adminCurrentSlideIdx === adminDeckSlides.length - 1;

    if (adminThumbnailsScroll) {
      const items = adminThumbnailsScroll.querySelectorAll('.pptx-thumb-item');
      items.forEach((item, i) => {
        if (i === adminCurrentSlideIdx) {
          item.classList.add('active');
          item.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        } else {
          item.classList.remove('active');
        }
      });
    }
  }

  function buildAdminThumbnails() {
    if (!adminThumbnailsScroll) return;
    adminThumbnailsScroll.innerHTML = '';

    adminDeckSlides.forEach((slide, idx) => {
      const item = document.createElement('div');
      item.className = `pptx-thumb-item ${idx === adminCurrentSlideIdx ? 'active' : ''}`;
      item.title = `Slide ${idx + 1}: ${slide.title}`;

      const miniCanvas = document.createElement('canvas');
      miniCanvas.width = 320;
      miniCanvas.height = 180;
      renderAdminSlideCanvas(slide, miniCanvas);

      item.appendChild(miniCanvas);

      const num = document.createElement('span');
      num.className = 'pptx-thumb-num';
      num.textContent = `${idx + 1}`;
      item.appendChild(num);

      item.addEventListener('click', () => goToAdminSlide(idx));
      adminThumbnailsScroll.appendChild(item);
    });
  }

  function toggleAdminAutoplay() {
    if (adminIsPlaying) {
      clearInterval(adminAutoplayTimer);
      adminAutoplayTimer = null;
      adminIsPlaying = false;
      if (adminBtnPlayPause) {
        adminBtnPlayPause.classList.remove('active');
        adminBtnPlayPause.querySelector('span').textContent = 'Play';
      }
    } else {
      adminIsPlaying = true;
      if (adminBtnPlayPause) {
        adminBtnPlayPause.classList.add('active');
        adminBtnPlayPause.querySelector('span').textContent = 'Pause';
      }
      adminAutoplayTimer = setInterval(() => {
        if (adminCurrentSlideIdx < adminDeckSlides.length - 1) {
          goToAdminSlide(adminCurrentSlideIdx + 1);
        } else {
          goToAdminSlide(0);
        }
      }, 3500);
    }
  }

  function switchAdminPreviewMode(mode) {
    if (!currentAdminPreviewPres) return;
    if (adminPreviewIframe) adminPreviewIframe.style.display = 'none';
    if (adminPlayerContainer) adminPlayerContainer.style.display = 'flex';
    if (adminPreviewLoader) adminPreviewLoader.style.display = 'none';
    goToAdminSlide(adminCurrentSlideIdx);
  }

  function getOfficeViewerUrl(url) {
    if (!url) return '';
    return `https://view.officeapps.live.com/op/view.aspx?src=${encodeURIComponent(url)}`;
  }

  function openPptxInOfficeViewer(url) {
    if (!url) return;
    const viewerUrl = getOfficeViewerUrl(url);
    window.open(viewerUrl, '_blank', 'noopener,noreferrer');
  }

  function triggerDirectPptxDownloadAdmin(url, filename = 'presentation.pptx') {
    if (!url) return;
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      if (a.parentNode) a.parentNode.removeChild(a);
    }, 100);
  }

  function openAdminPreview(pres) {
    if (!pres) return;
    const pptxUrl = pres.pptxUrl || pres.pptx_url || '';
    const pdfUrl = pres.pdfUrl || pres.pdf_url || '';
    const isPdfOnly = Boolean(pdfUrl && pdfUrl.toLowerCase().includes('.pdf') && !pptxUrl);

    // If PPTX, directly open in Microsoft 365 PowerPoint Web
    if (!isPdfOnly && pptxUrl) {
      openPptxInOfficeViewer(pptxUrl);
      return;
    }

    if (!previewModal) return;
    currentAdminPreviewPres = pres;
    previewDeckTitle.textContent = pres.title || 'Presentation';
    previewDeckClient.textContent = pres.client || pres.client_name || '';

    // If PDF, display PDF in iframe
    if (adminPreviewIframe) {
      adminPreviewIframe.src = pdfUrl;
      adminPreviewIframe.style.display = 'block';
    }
    if (adminPlayerContainer) adminPlayerContainer.style.display = 'none';
    if (adminPreviewLoader) adminPreviewLoader.style.display = 'none';
    previewModal.style.display = 'flex';
  }

  function closeAdminPreview() {
    if (previewModal) previewModal.style.display = 'none';
    if (adminPreviewIframe) adminPreviewIframe.src = '';
    if (adminPreviewTimer) clearTimeout(adminPreviewTimer);
    if (adminAutoplayTimer) {
      clearInterval(adminAutoplayTimer);
      adminAutoplayTimer = null;
    }
    adminIsPlaying = false;
    currentAdminPreviewPres = null;
  }

  if (adminStageArrowLeft) adminStageArrowLeft.addEventListener('click', () => goToAdminSlide(adminCurrentSlideIdx - 1));
  if (adminStageArrowRight) adminStageArrowRight.addEventListener('click', () => goToAdminSlide(adminCurrentSlideIdx + 1));
  if (adminBtnPrevSlide) adminBtnPrevSlide.addEventListener('click', () => goToAdminSlide(adminCurrentSlideIdx - 1));
  if (adminBtnNextSlide) adminBtnNextSlide.addEventListener('click', () => goToAdminSlide(adminCurrentSlideIdx + 1));
  if (adminBtnPlayPause) adminBtnPlayPause.addEventListener('click', toggleAdminAutoplay);

  /**
   * =========================================
   * 8. SHOWCASE DROPZONES & MODALS
   * =========================================
   */
  function initShowcaseDropzones() {
    if (!showcaseVideoDropzone || !showcaseVideoFileInput) return;

    showcaseVideoDropzone.addEventListener('click', (e) => {
      if (e.target !== removeShowcaseVideoFileBtn) {
        showcaseVideoFileInput.click();
      }
    });

    showcaseVideoFileInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) handleShowcaseVideoFileSelect(file);
    });

    showcaseVideoDropzone.addEventListener('dragover', (e) => {
      e.preventDefault();
      showcaseVideoDropzone.classList.add('drag-active');
    });

    showcaseVideoDropzone.addEventListener('dragleave', () => {
      showcaseVideoDropzone.classList.remove('drag-active');
    });

    showcaseVideoDropzone.addEventListener('drop', (e) => {
      e.preventDefault();
      showcaseVideoDropzone.classList.remove('drag-active');
      const file = e.dataTransfer.files[0];
      if (file) handleShowcaseVideoFileSelect(file);
    });

    if (removeShowcaseVideoFileBtn) {
      removeShowcaseVideoFileBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        clearShowcaseVideoSelection();
      });
    }
  }

  function handleShowcaseVideoFileSelect(file) {
    if (showcaseUploadError) showcaseUploadError.style.display = 'none';

    if (file.size > MAX_FILE_SIZE_BYTES) {
      if (showcaseUploadError) {
        showcaseUploadError.textContent = `Selected video is ${formatBytes(file.size)}. Supabase Storage free tier allows max 50MB per file. Please compress your video to under 50MB before uploading.`;
        showcaseUploadError.style.display = 'block';
      }
      clearShowcaseVideoSelection();
      return;
    }

    selectedShowcaseVideoFile = file;
    if (showcaseVideoFileName) showcaseVideoFileName.textContent = file.name;
    if (showcaseVideoFileSize) showcaseVideoFileSize.textContent = formatBytes(file.size);
    if (showcaseVideoDropContent) showcaseVideoDropContent.style.display = 'none';
    if (showcaseVideoSelectedInfo) showcaseVideoSelectedInfo.style.display = 'flex';
  }

  function clearShowcaseVideoSelection() {
    selectedShowcaseVideoFile = null;
    if (showcaseVideoFileInput) showcaseVideoFileInput.value = '';
    if (showcaseVideoDropContent) showcaseVideoDropContent.style.display = 'flex';
    if (showcaseVideoSelectedInfo) showcaseVideoSelectedInfo.style.display = 'none';
  }

  function openUploadShowcaseModal() {
    clearShowcaseVideoSelection();
    if (uploadShowcaseForm) uploadShowcaseForm.reset();
    if (showcaseUploadError) showcaseUploadError.style.display = 'none';
    if (uploadShowcaseProgressWrap) uploadShowcaseProgressWrap.style.display = 'none';
    
    // Default order
    let maxOrder = 0;
    showcaseVideosList.forEach(v => {
      const ord = typeof v.display_order === 'number' ? v.display_order : v.displayOrder || 0;
      if (ord > maxOrder) maxOrder = ord;
    });
    if (uploadShowcaseOrder) uploadShowcaseOrder.value = maxOrder + 1;

    if (uploadShowcaseModal) uploadShowcaseModal.style.display = 'flex';
  }

  function closeUploadShowcaseModal() {
    if (uploadShowcaseModal) uploadShowcaseModal.style.display = 'none';
  }

  if (uploadShowcaseForm) {
    uploadShowcaseForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const title = uploadShowcaseTitle.value.trim();
      const orderVal = parseInt(uploadShowcaseOrder.value, 10) || (showcaseVideosList.length + 1);

      if (!selectedShowcaseVideoFile) {
        if (showcaseUploadError) {
          showcaseUploadError.textContent = 'Please select a video file to upload.';
          showcaseUploadError.style.display = 'block';
        }
        showToast('Please select a video file.', 'error');
        return;
      }

      setBtnLoading(submitUploadShowcaseBtn, true);
      if (uploadShowcaseProgressWrap) uploadShowcaseProgressWrap.style.display = 'block';

      try {
        const fileExt = selectedShowcaseVideoFile.name.split('.').pop() || 'mp4';
        const storagePath = `videos/${Date.now()}_${Math.random().toString(36).substring(2, 8)}.${fileExt}`;

        const uploadResult = await backend.uploadShowcaseVideo(
          selectedShowcaseVideoFile,
          storagePath,
          (pct) => {
            if (uploadShowcaseProgressBar) uploadShowcaseProgressBar.style.width = `${pct}%`;
            if (uploadShowcaseProgressPct) uploadShowcaseProgressPct.textContent = `${pct}%`;
          }
        );

        await backend.createShowcaseVideoDoc({
          title,
          video_url: uploadResult.url,
          video_path: uploadResult.path,
          display_order: orderVal
        });

        showToast('Showcase video published successfully!', 'success');
        closeUploadShowcaseModal();
        loadShowcaseDashboardData();
      } catch (err) {
        console.error('Showcase video upload error:', err);
        showToast(err.message || 'Failed to upload showcase video.', 'error');
      } finally {
        setBtnLoading(submitUploadShowcaseBtn, false);
      }
    });
  }

  function openEditShowcaseModal(video) {
    if (!editShowcaseModal) return;
    editShowcaseId.value = video.id;
    editShowcaseTitle.value = video.title || '';
    editShowcaseOrder.value = typeof video.display_order === 'number' ? video.display_order : (video.displayOrder || 1);
    currentShowcaseVideoName.textContent = video.video_path || video.videoPath || 'Current Video File';
    if (editShowcaseVideoFileInput) editShowcaseVideoFileInput.value = '';
    if (editShowcaseUploadError) editShowcaseUploadError.style.display = 'none';
    if (editShowcaseProgressWrap) editShowcaseProgressWrap.style.display = 'none';
    editShowcaseModal.style.display = 'flex';
  }

  function closeEditShowcaseModal() {
    if (editShowcaseModal) editShowcaseModal.style.display = 'none';
  }

  if (editShowcaseForm) {
    editShowcaseForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const id = editShowcaseId.value;
      const title = editShowcaseTitle.value.trim();
      const orderVal = parseInt(editShowcaseOrder.value, 10) || 1;
      const newFile = editShowcaseVideoFileInput.files[0];

      setBtnLoading(submitEditShowcaseBtn, true);

      try {
        const updateData = {
          title,
          display_order: orderVal
        };

        if (newFile) {
          if (newFile.size > MAX_FILE_SIZE_BYTES) {
            if (editShowcaseUploadError) {
              editShowcaseUploadError.textContent = `Selected video is ${formatBytes(newFile.size)}. Supabase Storage free tier allows max 50MB. Please compress your video to under 50MB.`;
              editShowcaseUploadError.style.display = 'block';
            }
            setBtnLoading(submitEditShowcaseBtn, false);
            return;
          }

          if (editShowcaseProgressWrap) editShowcaseProgressWrap.style.display = 'block';
          const fileExt = newFile.name.split('.').pop() || 'mp4';
          const storagePath = `videos/${Date.now()}_${Math.random().toString(36).substring(2, 8)}.${fileExt}`;

          const uploadResult = await backend.uploadShowcaseVideo(
            newFile,
            storagePath,
            (pct) => {
              if (editShowcaseProgressBar) editShowcaseProgressBar.style.width = `${pct}%`;
              if (editShowcaseProgressPct) editShowcaseProgressPct.textContent = `${pct}%`;
            }
          );

          updateData.video_url = uploadResult.url;
          updateData.video_path = uploadResult.path;
        }

        await backend.updateShowcaseVideoDoc(id, updateData);
        showToast('Showcase video updated successfully.', 'success');
        closeEditShowcaseModal();
        loadShowcaseDashboardData();
      } catch (err) {
        console.error('Showcase edit error:', err);
        showToast(err.message || 'Failed to update showcase video.', 'error');
      } finally {
        setBtnLoading(submitEditShowcaseBtn, false);
      }
    });
  }


  function openAdminVideoPreview(video) {
    if (!previewVideoModal) return;
    const videoUrl = video.video_url || video.videoUrl || '';
    if (previewVideoTitle) previewVideoTitle.textContent = video.title || 'Showcase Video';
    if (adminVideoPlayer) {
      adminVideoPlayer.src = videoUrl;
      adminVideoPlayer.play().catch(() => {});
    }
    previewVideoModal.style.display = 'flex';
  }

  function closeAdminVideoPreview() {
    if (previewVideoModal) previewVideoModal.style.display = 'none';
    if (adminVideoPlayer) {
      adminVideoPlayer.pause();
      adminVideoPlayer.removeAttribute('src');
      adminVideoPlayer.load();
    }
  }

  /**
   * =========================================
   * 9. EVENT LISTENERS
   * =========================================
   */
  function initEventListeners() {
    // Presentations Upload Modal
    if (openUploadModalBtn) openUploadModalBtn.addEventListener('click', openUploadModal);
    if (closeUploadModalBtn) closeUploadModalBtn.addEventListener('click', closeUploadModal);
    if (cancelUploadBtn) cancelUploadBtn.addEventListener('click', closeUploadModal);
    if (uploadModalBackdrop) uploadModalBackdrop.addEventListener('click', closeUploadModal);

    // Presentations Edit Modal
    if (closeEditModalBtn) closeEditModalBtn.addEventListener('click', closeEditModal);
    if (cancelEditBtn) cancelEditBtn.addEventListener('click', closeEditModal);
    if (editModalBackdrop) editModalBackdrop.addEventListener('click', closeEditModal);

    // Presentations Delete Modal
    if (closeDeleteModalBtn) closeDeleteModalBtn.addEventListener('click', closeDeleteModal);
    if (cancelDeleteBtn) cancelDeleteBtn.addEventListener('click', closeDeleteModal);
    if (deleteModalBackdrop) deleteModalBackdrop.addEventListener('click', closeDeleteModal);

    // Presentations Preview Modal
    if (closePreviewModalBtn) closePreviewModalBtn.addEventListener('click', closeAdminPreview);
    if (previewModalBackdrop) previewModalBackdrop.addEventListener('click', closeAdminPreview);

    // Showcase Upload Modal
    if (openUploadShowcaseModalBtn) openUploadShowcaseModalBtn.addEventListener('click', openUploadShowcaseModal);
    if (closeUploadShowcaseModalBtn) closeUploadShowcaseModalBtn.addEventListener('click', closeUploadShowcaseModal);
    if (cancelUploadShowcaseBtn) cancelUploadShowcaseBtn.addEventListener('click', closeUploadShowcaseModal);
    if (uploadShowcaseModalBackdrop) uploadShowcaseModalBackdrop.addEventListener('click', closeUploadShowcaseModal);

    // Showcase Edit Modal
    if (closeEditShowcaseModalBtn) closeEditShowcaseModalBtn.addEventListener('click', closeEditShowcaseModal);
    if (cancelEditShowcaseBtn) cancelEditShowcaseBtn.addEventListener('click', closeEditShowcaseModal);
    if (editShowcaseModalBackdrop) editShowcaseModalBackdrop.addEventListener('click', closeEditShowcaseModal);

    // Showcase Delete Modal
    if (closeDeleteShowcaseModalBtn) closeDeleteShowcaseModalBtn.addEventListener('click', closeDeleteShowcaseModal);
    if (cancelDeleteShowcaseBtn) cancelDeleteShowcaseBtn.addEventListener('click', closeDeleteShowcaseModal);
    if (deleteShowcaseModalBackdrop) deleteShowcaseModalBackdrop.addEventListener('click', closeDeleteShowcaseModal);

    // Showcase Video Preview Modal
    if (closePreviewVideoModalBtn) closePreviewVideoModalBtn.addEventListener('click', closeAdminVideoPreview);
    if (closePreviewVideoBtn) closePreviewVideoBtn.addEventListener('click', closeAdminVideoPreview);
    if (previewVideoModalBackdrop) previewVideoModalBackdrop.addEventListener('click', closeAdminVideoPreview);

    // ESC key closes all active modals
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (uploadModal && uploadModal.style.display === 'flex') closeUploadModal();
        if (editModal && editModal.style.display === 'flex') closeEditModal();
        if (deleteModal && deleteModal.style.display === 'flex') closeDeleteModal();
        if (previewModal && previewModal.style.display === 'flex') closeAdminPreview();
        if (uploadShowcaseModal && uploadShowcaseModal.style.display === 'flex') closeUploadShowcaseModal();
        if (editShowcaseModal && editShowcaseModal.style.display === 'flex') closeEditShowcaseModal();
        if (deleteShowcaseModal && deleteShowcaseModal.style.display === 'flex') closeDeleteShowcaseModal();
        if (previewVideoModal && previewVideoModal.style.display === 'flex') closeAdminVideoPreview();
      }
    });
  }

  /**
   * =========================================
   * 10. UI HELPERS & NOTIFICATIONS
   * =========================================
   */
  function showToast(message, type = 'info') {
    if (!toastContainer) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;

    let icon = 'ℹ️';
    if (type === 'success') icon = '✓';
    if (type === 'error') icon = '⚠️';

    toast.innerHTML = `
      <span class="toast-icon">${icon}</span>
      <span class="toast-msg">${escapeHtml(message)}</span>
      <button class="toast-close">✕</button>
    `;

    toast.querySelector('.toast-close').addEventListener('click', () => {
      toast.remove();
    });

    toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('fade-out');
      setTimeout(() => toast.remove(), 300);
    }, 4500);
  }

  function setBtnLoading(btn, loading) {
    if (!btn) return;
    btn.disabled = loading;
    const textSpan = btn.querySelector('.btn-text');
    const spinner = btn.querySelector('.btn-spinner');
    if (textSpan) textSpan.style.display = loading ? 'none' : 'inline';
    if (spinner) spinner.style.display = loading ? 'inline-block' : 'none';
  }

  function formatBytes(bytes) {
    if (!bytes || bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  }

  function formatDate(dateInput) {
    if (!dateInput) return '—';
    try {
      const d = new Date(dateInput);
      return d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
    } catch (e) {
      return '—';
    }
  }

  function escapeHtml(text) {
    if (!text) return '';
    const map = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;'
    };
    return String(text).replace(/[&<>"']/g, m => map[m]);
  }



})();
