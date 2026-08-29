/**
 * presentations.js - Client Presentation Deck Player & Multi-Format Viewer
 * BizmaticX Digital Marketing Agency
 *
 * Features:
 * - Native In-Browser PDF Engine (#toolbar=1&navpanes=1) with Google Docs PDF fallback
 * - Native In-Browser PPTX Slide Deck Player (prev, next, autoplay, thumbnails, canvas, video)
 * - Interactive Format Switcher ([📄 PDF View] & [📊 PPTX View])
 * - Microsoft Office Online & Google Docs Presentation Viewers for PPTX
 * - Direct 1-Click Downloads for PPTX and PDF
 * - Open in New Tab full-screen action
 * - Platform filter tabs (All, Google Slides, Canva, PowerPoint)
 * - Neon PostgreSQL backend & Supabase cloud storage
 */

(function () {
  'use strict';

  // State
  let allPresentationsList = [];
  let currentFilter = 'all';
  let currentPresentationData = null;
  let loadTimeoutTimer = null;

  // Slide Deck Player State
  let currentDeckSlides = [];
  let currentSlideIdx = 0;
  let isAutoplaying = false;
  let autoplayTimer = null;

  // DOM Elements
  let gridEl = null;
  let emptyEl = null;
  let filterBarEl = null;
  let lightboxEl = null;
  let lightboxBackdrop = null;
  let lightboxCloseBtn = null;
  let deckTitleEl = null;
  let deckClientEl = null;
  let pdfDeckBadge = null;

  // Format Switcher Tabs
  let pdfFormatSwitcher = null;
  let tabSwitchPdf = null;
  let tabSwitchPptx = null;

  // Controls & Action Buttons
  let openNewTabBtn = null;
  let downloadBtn = null;
  let pdfDownloadBtnText = null;
  let pdfSecondaryDownloadBtn = null;

  // Viewer Body Elements
  let deckLoader = null;
  let deckLoaderText = null;
  let deckIframe = null;
  let deckFallback = null;
  let fallbackDownloadBtn = null;

  // Native PPTX Slide Player Elements
  let pptxPlayerContainer = null;
  let pptxPlayerStage = null;
  let pptxSlideCanvas = null;
  let pptxSlideVideo = null;
  let stageArrowLeft = null;
  let stageArrowRight = null;
  let btnPrevSlide = null;
  let btnNextSlide = null;
  let btnPlayPause = null;
  let playIcon = null;
  let pauseIcon = null;
  let playPauseText = null;
  let pptxSlideCounter = null;
  let playerDeckSourceBadge = null;
  let pptxThumbnailsScroll = null;

  function init() {
    initDOMElements();
    initViewerEvents();
    initSlidePlayerControls();
    loadAndRenderPresentations();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  function initDOMElements() {
    gridEl = document.getElementById('presentationsGrid');
    emptyEl = document.getElementById('presentationsEmpty');

    lightboxEl = document.getElementById('pdfLightbox');
    lightboxBackdrop = document.getElementById('pdfLightboxBackdrop');
    lightboxCloseBtn = document.getElementById('pdfLightboxClose');
    deckTitleEl = document.getElementById('pdfLightboxTitle');
    deckClientEl = document.getElementById('pdfLightboxClient');
    pdfDeckBadge = document.getElementById('pdfDeckBadge');

    openNewTabBtn = document.getElementById('openNewTabBtn');
    downloadBtn = document.getElementById('pdfDownloadBtn');
    pdfDownloadBtnText = document.getElementById('pdfDownloadBtnText');

    deckLoader = document.getElementById('pdfLoader');
    deckLoaderText = document.getElementById('pdfLoaderText');

    // Slide Player Elements
    pptxPlayerContainer = document.getElementById('pptxPlayerContainer');
    pptxPlayerStage = document.getElementById('pptxPlayerStage');
    pptxSlideCanvas = document.getElementById('pptxSlideCanvas');
    pptxSlideVideo = document.getElementById('pptxSlideVideo');
    stageArrowLeft = document.getElementById('stageArrowLeft');
    stageArrowRight = document.getElementById('stageArrowRight');
    btnPrevSlide = document.getElementById('btnPrevSlide');
    btnNextSlide = document.getElementById('btnNextSlide');
    btnPlayPause = document.getElementById('btnPlayPause');
    playIcon = document.getElementById('playIcon');
    pauseIcon = document.getElementById('pauseIcon');
    playPauseText = document.getElementById('playPauseText');
    pptxSlideCounter = document.getElementById('pptxSlideCounter');
    playerDeckSourceBadge = document.getElementById('playerDeckSourceBadge');
    pptxThumbnailsScroll = document.getElementById('pptxThumbnailsScroll');
  }

  /**
   * Load presentations from Neon PostgreSQL API and render cards
   */
  async function loadAndRenderPresentations() {
    if (!gridEl) gridEl = document.getElementById('presentationsGrid');
    if (!gridEl) return;

    try {
      const backend = window.BizmaticNeon || window.BizmaticBackend || window.BizmaticSupabase;
      if (backend && typeof backend.fetchPresentations === 'function') {
        const presentations = await backend.fetchPresentations();
        allPresentationsList = Array.isArray(presentations) ? presentations : [];
      } else {
        allPresentationsList = [];
      }

      renderAllPresentations();
    } catch (err) {
      console.error('Error loading presentations:', err);
      if (emptyEl) emptyEl.style.display = 'block';
    }
  }

  /**
   * Render presentation cards
   */
  function renderAllPresentations() {
    if (!gridEl) return;

    if (allPresentationsList.length === 0) {
      gridEl.innerHTML = '';
      if (emptyEl) emptyEl.style.display = 'block';
      return;
    }

    if (emptyEl) emptyEl.style.display = 'none';
    gridEl.innerHTML = '';

    allPresentationsList.forEach((pres, index) => {
      const card = createPresentationCard(pres, index);
      gridEl.appendChild(card);
    });

    const newCards = gridEl.querySelectorAll('.presentation-card');
    newCards.forEach(card => {
      card.classList.add('visible');
      card.style.opacity = '1';
      card.style.transform = 'none';
    });
  }

  /**
   * Determine format badge information (PowerPoint only)
   */
  function getDeckBadgeInfo(pres) {
    return { text: 'PowerPoint Deck', color: '#ea580c', bg: 'rgba(234, 88, 12, 0.15)', border: 'rgba(234, 88, 12, 0.4)' };
  }

  /**
   * Construct card HTML element for a presentation
   */
  function createPresentationCard(pres, index) {
    const card = document.createElement('div');
    card.className = 'presentation-card visible';
    card.id = `pres-card-${pres.id}`;

    const clientName = pres.client || pres.client_name;
    const clientBadgeHtml = clientName
      ? `<div class="presentation-client-tag">${escapeHtml(clientName)}</div>`
      : '';

    const rawPptx = (pres.pptxUrl || pres.pptx_url || pres.embedUrl || pres.embed_url || '').trim();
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

    let pptxUrl = isPptx(rawPptx) ? rawPptx : '';
    let pdfUrl = isPdf(rawPdf) ? rawPdf : (isPdf(rawPptx) ? rawPptx : (rawPdf || ''));

    if (!pptxUrl && !pdfUrl) {
      if (rawPptx) pptxUrl = rawPptx;
      else if (rawPdf) pdfUrl = rawPdf;
    }

    const hasPptx = Boolean(pptxUrl);
    const isPdfOnly = !hasPptx && Boolean(pdfUrl);

    const pptxDownloadBadge = hasPptx && pptxUrl && !pptxUrl.startsWith('blob:')
      ? `<a href="${pptxUrl}" download="${escapeHtml(pres.title || 'presentation')}.pptx" class="presentation-pptx-badge" title="Download PowerPoint File (.pptx)" target="_blank" rel="noopener noreferrer">
           <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>
           PPTX
         </a>`
      : '';

    const pdfDownloadBadge = isPdfOnly && pdfUrl && !pdfUrl.startsWith('blob:')
      ? `<a href="${pdfUrl}" download="${escapeHtml(pres.title || 'presentation')}.pdf" class="presentation-pdf-badge" title="Download PDF Document (.pdf)" target="_blank" rel="noopener noreferrer">
           <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
           PDF
         </a>`
      : '';

    const officeViewerUrl = getOfficeViewerUrl(pptxUrl);

    const actionBtnHtml = hasPptx
      ? `<a href="${officeViewerUrl}" target="_blank" rel="noopener noreferrer" class="presentation-view-btn btn-play-pres">
           <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2">
             <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
             <polyline points="15 3 21 3 21 9"/>
             <line x1="10" y1="14" x2="21" y2="3"/>
           </svg>
           <span>Open in PowerPoint</span>
         </a>`
      : `<a href="${pdfUrl}" target="_blank" rel="noopener noreferrer" class="presentation-view-btn btn-play-pres">
           <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
           <span>View PDF</span>
         </a>`;

    const overlayLabel = hasPptx ? 'Open in PowerPoint' : 'View PDF';
    const overlayIcon = hasPptx
      ? `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>`
      : `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>`;

    const badgeInfo = getDeckBadgeInfo(pres);
    const tools = window.BizmaticPresentationTools || window.BizmaticNeon || window.BizmaticBackend;
    const initialThumb = pres.thumbnail_url || pres.thumbnailUrl || (tools && tools.generateSlideMockup ? tools.generateSlideMockup(pres.title, clientName) : '');

    card.innerHTML = `
      <div class="presentation-thumb-wrap" style="cursor: pointer;">
        <img class="presentation-thumb-img" src="${initialThumb}" alt="${escapeHtml(pres.title)}" style="display: block; width: 100%; height: 100%; object-fit: cover;">
        
        <div class="presentation-thumb-overlay">
          <div class="presentation-play-btn" title="${overlayLabel}">
            ${overlayIcon}
          </div>
          <span class="presentation-view-label">${overlayLabel}</span>
        </div>

        ${clientBadgeHtml}
      </div>

      <div class="presentation-card-body">
        <div class="presentation-title-row" style="display: flex; align-items: flex-start; justify-content: space-between; gap: 0.75rem; margin-bottom: 0.5rem;">
          <h3 class="presentation-card-title" style="margin-bottom: 0;">${escapeHtml(pres.title)}</h3>
          <div class="presentation-action-badges" style="display: inline-flex; align-items: center; gap: 0.35rem; flex-shrink: 0;">
            ${pptxDownloadBadge || pdfDownloadBadge}
          </div>
        </div>

        <p class="presentation-card-desc">${escapeHtml(pres.description || 'Full interactive digital presentation and campaign strategy deck.')}</p>

        <div class="presentation-card-footer">
          ${actionBtnHtml}
        </div>
      </div>
    `;

    // Click handlers: PPTX opens directly in Microsoft 365 Web Viewer, PDF opens viewer
    const thumbWrap = card.querySelector('.presentation-thumb-wrap');
    const playBtn = card.querySelector('.btn-play-pres');

    function handleTrigger(e) {
      if (e && e.target && (e.target.closest('.presentation-pptx-badge') || e.target.closest('.presentation-pdf-badge'))) return;
      if (hasPptx) {
        if (e && e.currentTarget && e.currentTarget.tagName === 'BUTTON') e.preventDefault();
        openPptxInOfficeViewer(pptxUrl);
      } else if (pdfUrl) {
        window.open(pdfUrl, '_blank', 'noopener,noreferrer');
      } else {
        openPresentationLightbox(pres);
      }
    }

    if (thumbWrap) thumbWrap.addEventListener('click', handleTrigger);
    if (playBtn && playBtn.tagName === 'BUTTON') playBtn.addEventListener('click', handleTrigger);

    return card;
  }

  /**
   * Preload and cache slide images into memory using Promises
   */
  const slideImageObjectCache = new Map();

  function preloadSlideImage(url) {
    if (!url) return Promise.resolve(null);
    if (slideImageObjectCache.has(url)) {
      const cached = slideImageObjectCache.get(url);
      if (cached && (cached.complete || cached._loaded)) {
        return Promise.resolve(cached);
      }
    }

    return new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        img._loaded = true;
        slideImageObjectCache.set(url, img);
        resolve(img);
      };
      img.onerror = () => {
        console.warn('Could not load slide image from:', url);
        resolve(null);
      };
      img.src = url;
    });
  }

  /**
   * Generate default slide deck if no slides_data is attached
   */
  function generateDefaultDeck(pres) {
    const title = pres.title || 'Client Presentation Deck';
    const client = pres.client || pres.client_name || 'BizmaticX Growth Framework';
    const desc = pres.description || 'Digital Strategy and Performance Marketing Campaign Blueprint.';

    return [
      {
        slideNumber: 1,
        type: 'cover',
        title: title,
        subtitle: client,
        client: client,
        bullets: []
      },
      {
        slideNumber: 2,
        type: 'content',
        title: 'Strategy & Campaign Blueprint',
        subtitle: client,
        client: client,
        bullets: [
          desc,
          'Strategic discovery & target audience analysis',
          'High-converting multi-channel funnel strategy',
          'Data-driven performance benchmarks and scaling milestones'
        ]
      }
    ];
  }

  /**
   * Helper to generate official Microsoft 365 PowerPoint Web Viewer URL
   */
  function getOfficeViewerUrl(url) {
    if (!url) return '';
    return `https://view.officeapps.live.com/op/view.aspx?src=${encodeURIComponent(url)}`;
  }

  /**
   * Directly opens PPTX presentation in official Microsoft 365 PowerPoint Web
   */
  function openPptxInOfficeViewer(url) {
    if (!url) return;
    const viewerUrl = getOfficeViewerUrl(url);
    window.open(viewerUrl, '_blank', 'noopener,noreferrer');
  }

  /**
   * Helper to trigger standard direct file download/open in OS default app
   */
  function triggerDirectPptxDownload(url, filename = 'presentation.pptx') {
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

  /**
   * Open the Presentation Lightbox — ONLY for PDF files.
   * PPTX presentations directly open in Microsoft 365 PowerPoint Web Viewer.
   */
  function openPresentationLightbox(pres) {
    if (!pres) return;
    const pptxUrl = pres.pptxUrl || pres.pptx_url || pres.embedUrl || pres.embed_url || '';
    const pdfUrl = pres.pdfUrl || pres.pdf_url || '';
    const isPdfOnly = Boolean(pdfUrl && pdfUrl.toLowerCase().includes('.pdf') && !pptxUrl);

    // If it's a PPTX file, open directly in Microsoft 365 Web Viewer
    if (!isPdfOnly && pptxUrl) {
      openPptxInOfficeViewer(pptxUrl);
      return;
    }

    // If it's a PDF document, open the PDF viewer
    if (isPdfOnly && pdfUrl) {
      openPdfLightbox(pres);
      return;
    }

    if (pptxUrl) {
      openPptxInOfficeViewer(pptxUrl);
    }
  }

  /**
   * Dedicated PDF Lightbox Viewer for PDF documents
   */
  function openPdfLightbox(pres) {
    if (!lightboxEl) return;
    currentPresentationData = pres;
    const pdfUrl = pres.pdfUrl || pres.pdf_url || '';
    const clientName = pres.client || pres.client_name;

    if (deckTitleEl) deckTitleEl.textContent = pres.title || 'PDF Document';
    if (deckClientEl) deckClientEl.textContent = clientName ? `Client: ${clientName}` : '';
    if (pdfDeckBadge) pdfDeckBadge.textContent = 'PDF';

    if (pdfFormatSwitcher) pdfFormatSwitcher.style.display = 'none';
    if (pdfSecondaryDownloadBtn) pdfSecondaryDownloadBtn.style.display = 'none';

    // Hide slide-by-slide player
    if (pptxPlayerContainer) pptxPlayerContainer.style.display = 'none';

    // Show PDF iframe
    if (deckIframe) {
      deckIframe.src = pdfUrl;
      deckIframe.style.display = 'block';
    }

    if (downloadBtn) {
      downloadBtn.href = pdfUrl;
      downloadBtn.setAttribute('download', `${pres.title || 'document'}.pdf`);
      downloadBtn.style.display = 'inline-flex';
      if (pdfDownloadBtnText) pdfDownloadBtnText.textContent = 'Download PDF';
    }

    if (openNewTabBtn) {
      openNewTabBtn.href = pdfUrl;
      openNewTabBtn.style.display = 'inline-flex';
    }

    lightboxEl.classList.add('active');
    lightboxEl.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  let currentDeckMaster = { background: null, logo: null };

  /**
   * In-Browser PPTX Slide Player (disabled - PPTX opens directly in native PowerPoint)
   */
  function initPptxPlayer(slides) {
    // Disabled as requested: PPTX files download directly to open in PowerPoint
    if (pptxPlayerContainer) pptxPlayerContainer.style.display = 'none';
  }

  /**
   * Initialize thumbnails in left sidebar
   */
  function initThumbnails() {
    if (!pptxThumbnailsScroll) return;
    pptxThumbnailsScroll.innerHTML = '';

    const countBadge = document.getElementById('pptxSidebarCount');
    if (countBadge) {
      countBadge.textContent = currentDeckSlides.length;
    }

    currentDeckSlides.forEach((slide, idx) => {
      const item = document.createElement('div');
      item.className = `pptx-thumb-item ${idx === currentSlideIdx ? 'active' : ''}`;
      item.dataset.slideIdx = idx;

      const miniCanvas = document.createElement('canvas');
      miniCanvas.width = 320;
      miniCanvas.height = 180;
      item.appendChild(miniCanvas);

      const numBadge = document.createElement('span');
      numBadge.className = 'pptx-thumb-num';
      numBadge.textContent = idx + 1;
      item.appendChild(numBadge);

      if (slide.video || (slide.videos && slide.videos[0])) {
        const vidBadge = document.createElement('span');
        vidBadge.className = 'pptx-thumb-num';
        vidBadge.style.left = 'auto';
        vidBadge.style.right = '4px';
        vidBadge.style.color = '#eab308';
        vidBadge.textContent = '▶';
        item.appendChild(vidBadge);
      }

      item.addEventListener('click', () => goToSlide(idx));
      pptxThumbnailsScroll.appendChild(item);

      renderSlideToCanvas(slide, miniCanvas);
    });
  }

  /**
   * Render slide to a canvas at full resolution
   */
  async function renderSlideToCanvas(slide, canvas) {
    if (!canvas || !slide) return;

    const bgUrl = slide.backgroundImage || currentDeckMaster.background;
    const logoUrl = slide.logoImage || currentDeckMaster.logo;
    const contentUrl = slide.contentImage || slide.image || (slide.images && slide.images[0]);

    const [bgImg, logoImg, contentImg] = await Promise.all([
      bgUrl ? preloadSlideImage(bgUrl).catch(() => null) : Promise.resolve(null),
      logoUrl ? preloadSlideImage(logoUrl).catch(() => null) : Promise.resolve(null),
      contentUrl ? preloadSlideImage(contentUrl).catch(() => null) : Promise.resolve(null)
    ]);

    // Skip if user moved to another slide while images were loading
    if (canvas === pptxSlideCanvas && currentDeckSlides[currentSlideIdx] !== slide) {
      return;
    }

    drawSlideWithLoadedImage(slide, canvas, bgImg, logoImg, contentImg);
  }

  /**
   * Draw slide elements onto canvas with high fidelity
   */
  function drawSlideWithLoadedImage(slide, canvas, bgImg, logoImg, contentImg) {
    if (!canvas || !slide) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;

    ctx.clearRect(0, 0, w, h);

    // 1. Deep luxury silk / satin background
    if (bgImg && (bgImg.naturalWidth || bgImg.width)) {
      ctx.drawImage(bgImg, 0, 0, w, h);
      // Subtle contrast overlay for crystal-clear readability
      ctx.fillStyle = 'rgba(2, 4, 8, 0.28)';
      ctx.fillRect(0, 0, w, h);
    } else {
      const bgGrad = ctx.createLinearGradient(0, 0, w, h);
      bgGrad.addColorStop(0, '#030508');
      bgGrad.addColorStop(0.3, '#080C14');
      bgGrad.addColorStop(0.7, '#0D1422');
      bgGrad.addColorStop(1, '#05070B');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      const silkLight = ctx.createRadialGradient(w * 0.7, h * 0.3, 50, w * 0.7, h * 0.3, w * 0.6);
      silkLight.addColorStop(0, 'rgba(56, 189, 248, 0.08)');
      silkLight.addColorStop(0.5, 'rgba(168, 85, 247, 0.04)');
      silkLight.addColorStop(1, 'transparent');
      ctx.fillStyle = silkLight;
      ctx.fillRect(0, 0, w, h);
    }

    // 2. Top-Left Logo / Branding ("EX BizmaticX")
    if (logoImg && (logoImg.naturalWidth || logoImg.width)) {
      const aspect = logoImg.naturalWidth / (logoImg.naturalHeight || 1);
      const drawH = 48;
      const drawW = drawH * aspect;
      ctx.drawImage(logoImg, 55, 32, drawW, drawH);
    } else {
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
    }

    // 3. Bullets and Content Image Setup
    const bullets = Array.isArray(slide.bullets) ? slide.bullets : [];
    const hasBullets = bullets.length > 0;
    const hasImage = Boolean(contentImg && (contentImg.naturalWidth || contentImg.width));

    // 4. Slide Title & Golden Accent Divider
    const titleText = (slide.title || (slide.slideNumber === 1 ? 'BIZMATICX PRESENTATION' : `Slide ${slide.slideNumber}`)).trim();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 36px "Cinzel", "Georgia", "Plus Jakarta Sans", serif';
    ctx.fillText(titleText.toUpperCase(), w / 2, 132);

    // Glowing Gold Divider Bar
    const textW = ctx.measureText(titleText.toUpperCase()).width;
    const barW = Math.min(w * 0.7, Math.max(300, textW + 80));
    const barX = (w - barW) / 2;
    const barGrad = ctx.createLinearGradient(barX, 152, barX + barW, 152);
    barGrad.addColorStop(0, 'rgba(245, 158, 11, 0)');
    barGrad.addColorStop(0.2, '#F59E0B');
    barGrad.addColorStop(0.5, '#FDE047');
    barGrad.addColorStop(0.8, '#F59E0B');
    barGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = barGrad;
    ctx.fillRect(barX, 152, barW, 3.5);

    // Reset alignment
    ctx.textAlign = 'left';

    // 5. Word-Wrapping Paragraph Engine (Prevents Horizontal Squishing)
    function wrapAndDrawParagraph(text, x, y, maxW, lineH, maxLines = 5) {
      const words = String(text).trim().split(/\s+/);
      let curLine = '';
      let curY = y;
      let linesDrawn = 0;

      for (let n = 0; n < words.length; n++) {
        const testLine = curLine ? `${curLine} ${words[n]}` : words[n];
        const metrics = ctx.measureText(testLine);
        if (metrics.width > maxW && n > 0) {
          ctx.fillText(curLine, x, curY);
          curLine = words[n];
          curY += lineH;
          linesDrawn++;
          if (linesDrawn >= maxLines) break;
        } else {
          curLine = testLine;
        }
      }
      if (curLine && linesDrawn < maxLines) {
        ctx.fillText(curLine, x, curY);
        curY += lineH;
      }
      return curY;
    }

    // 6. Render Bullets / Body Content
    const contentStartX = hasImage ? 80 : 180;
    const contentWidth = hasImage ? 560 : 920;

    let fontSize = 22;
    let lineSpacing = 34;
    let bulletGap = 16;

    if (bullets.length <= 4) {
      fontSize = 24;
      lineSpacing = 38;
      bulletGap = 20;
    } else if (bullets.length > 7) {
      fontSize = 19;
      lineSpacing = 29;
      bulletGap = 10;
    }

    ctx.font = `bold ${fontSize}px "Plus Jakarta Sans", -apple-system, sans-serif`;

    let currY = 225;
    bullets.forEach((bullet, idx) => {
      if (idx >= 8 || currY > h - 85) return;

      // Gold bullet dot
      ctx.fillStyle = '#EAB308';
      ctx.beginPath();
      ctx.arc(contentStartX, currY - (fontSize * 0.35), 4.5, 0, Math.PI * 2);
      ctx.fill();

      // Clear, readable, word-wrapped white text
      ctx.fillStyle = '#FFFFFF';
      currY = wrapAndDrawParagraph(bullet, contentStartX + 22, currY, contentWidth, lineSpacing, 4);
      currY += bulletGap;
    });

    // 7. Render Content Image if present (diagram, photo, icon)
    if (hasImage) {
      const imgX = 680;
      const imgY = 175;
      const imgW = 520;
      const imgH = 480;

      ctx.save();
      // 12px rounded border clip
      ctx.beginPath();
      const r = 12;
      ctx.moveTo(imgX + r, imgY);
      ctx.lineTo(imgX + imgW - r, imgY);
      ctx.quadraticCurveTo(imgX + imgW, imgY, imgX + imgW, imgY + r);
      ctx.lineTo(imgX + imgW, imgY + imgH - r);
      ctx.quadraticCurveTo(imgX + imgW, imgY + imgH, imgX + imgW - r, imgY + imgH);
      ctx.lineTo(imgX + r, imgY + imgH);
      ctx.quadraticCurveTo(imgX, imgY + imgH, imgX, imgY + imgH - r);
      ctx.lineTo(imgX, imgY + r);
      ctx.quadraticCurveTo(imgX, imgY, imgX + r, imgY);
      ctx.closePath();
      ctx.clip();

      ctx.fillStyle = '#05070A';
      ctx.fillRect(imgX, imgY, imgW, imgH);

      // Aspect ratio containment
      const natW = contentImg.naturalWidth || contentImg.width || 1280;
      const natH = contentImg.naturalHeight || contentImg.height || 720;
      const imgRatio = natW / (natH || 1);
      const targetRatio = imgW / imgH;
      let drawW = imgW, drawH = imgH, drawX = imgX, drawY = imgY;

      if (imgRatio > targetRatio) {
        drawH = imgW / imgRatio;
        drawY = imgY + (imgH - drawH) / 2;
      } else {
        drawW = imgH * imgRatio;
        drawX = imgX + (imgW - drawW) / 2;
      }

      ctx.drawImage(contentImg, drawX, drawY, drawW, drawH);
      ctx.restore();

      // Subtle gold outline
      ctx.strokeStyle = 'rgba(234, 179, 8, 0.45)';
      ctx.lineWidth = 2;
      ctx.strokeRect(imgX, imgY, imgW, imgH);
    }

    // 8. Slide watermark bottom right
    ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.font = '15px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`Slide ${slide.slideNumber} • BizmaticX Client Presentation`, w - 380, h - 45);
  }

  /**
   * Navigate to slide by index with robust video / image switching
   */
  async function goToSlide(idx) {
    if (!currentDeckSlides || currentDeckSlides.length === 0) return;
    if (idx < 0) idx = 0;
    if (idx >= currentDeckSlides.length) idx = currentDeckSlides.length - 1;

    currentSlideIdx = idx;
    const slide = currentDeckSlides[currentSlideIdx];
    const slideVideo = slide.video || (slide.videos && slide.videos[0]);

    // Update slide counter
    if (pptxSlideCounter) {
      pptxSlideCounter.textContent = `Slide ${currentSlideIdx + 1} of ${currentDeckSlides.length}`;
    }

    // Update buttons disabled state
    if (stageArrowLeft) stageArrowLeft.disabled = currentSlideIdx === 0;
    if (stageArrowRight) stageArrowRight.disabled = currentSlideIdx === currentDeckSlides.length - 1;
    if (btnPrevSlide) btnPrevSlide.disabled = currentSlideIdx === 0;
    if (btnNextSlide) btnNextSlide.disabled = currentSlideIdx === currentDeckSlides.length - 1;

    // Update active thumbnail in left sidebar
    if (pptxThumbnailsScroll) {
      const items = pptxThumbnailsScroll.querySelectorAll('.pptx-thumb-item');
      items.forEach((item, i) => {
        const isActive = i === currentSlideIdx;
        item.classList.toggle('active', isActive);
        if (isActive) {
          item.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      });
    }

    // Video Handling vs Canvas Handling
    if (slideVideo && pptxSlideVideo) {
      // 1. Hide canvas, show video
      if (pptxSlideCanvas) pptxSlideCanvas.style.display = 'none';
      pptxSlideVideo.style.display = 'block';

      // 2. Set src if changed
      if (pptxSlideVideo.src !== slideVideo) {
        pptxSlideVideo.src = slideVideo;
      }
      pptxSlideVideo.currentTime = 0;

      // 3. Autoplay immediately as slide becomes active
      const playPromise = pptxSlideVideo.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          console.log('Autoplay waiting for user interaction');
        });
      }
      updatePlayPauseUI(true);
    } else {
      // 1. Pause and hide video completely
      if (pptxSlideVideo) {
        pptxSlideVideo.pause();
        pptxSlideVideo.currentTime = 0;
        pptxSlideVideo.style.display = 'none';
      }

      // 2. Show canvas and render slide with loaded image
      if (pptxSlideCanvas) {
        pptxSlideCanvas.style.display = 'block';
        await renderSlideToCanvas(slide, pptxSlideCanvas);
      }
      updatePlayPauseUI(isAutoplaying);
    }
  }

  function updatePlayPauseUI(playing) {
    if (playing) {
      if (playIcon) playIcon.style.display = 'none';
      if (pauseIcon) pauseIcon.style.display = 'block';
      if (playPauseText) playPauseText.textContent = 'Pause';
      if (btnPlayPause) btnPlayPause.classList.add('active');
    } else {
      if (playIcon) playIcon.style.display = 'block';
      if (pauseIcon) pauseIcon.style.display = 'none';
      if (playPauseText) playPauseText.textContent = 'Play';
      if (btnPlayPause) btnPlayPause.classList.remove('active');
    }
  }

  function handlePlayPauseClick() {
    const currentSlide = currentDeckSlides ? currentDeckSlides[currentSlideIdx] : null;
    const hasVideo = currentSlide && (currentSlide.video || (currentSlide.videos && currentSlide.videos[0]));

    if (hasVideo && pptxSlideVideo && pptxSlideVideo.style.display !== 'none') {
      if (pptxSlideVideo.paused) {
        pptxSlideVideo.play().catch(() => {});
      } else {
        pptxSlideVideo.pause();
      }
    } else {
      toggleAutoplay();
    }
  }

  function toggleAutoplay() {
    isAutoplaying = !isAutoplaying;
    if (isAutoplaying) {
      updatePlayPauseUI(true);
      autoplayTimer = setInterval(() => {
        let next = currentSlideIdx + 1;
        if (next >= currentDeckSlides.length) next = 0;
        goToSlide(next);
      }, 3500);
    } else {
      stopAutoPlay();
    }
  }

  function stopAutoPlay() {
    isAutoplaying = false;
    if (autoplayTimer) {
      clearInterval(autoplayTimer);
      autoplayTimer = null;
    }
    updatePlayPauseUI(false);
  }

  function initSlidePlayerControls() {
    if (stageArrowLeft) stageArrowLeft.addEventListener('click', () => goToSlide(currentSlideIdx - 1));
    if (stageArrowRight) stageArrowRight.addEventListener('click', () => goToSlide(currentSlideIdx + 1));
    if (btnPrevSlide) btnPrevSlide.addEventListener('click', () => goToSlide(currentSlideIdx - 1));
    if (btnNextSlide) btnNextSlide.addEventListener('click', () => goToSlide(currentSlideIdx + 1));
    if (btnPlayPause) btnPlayPause.addEventListener('click', handlePlayPauseClick);

    // Sync video play/pause with bar UI
    if (pptxSlideVideo) {
      pptxSlideVideo.addEventListener('play', () => updatePlayPauseUI(true));
      pptxSlideVideo.addEventListener('pause', () => {
        if (!isAutoplaying) updatePlayPauseUI(false);
      });
      pptxSlideVideo.addEventListener('ended', () => {
        updatePlayPauseUI(false);
        if (isAutoplaying) {
          goToSlide((currentSlideIdx + 1) % currentDeckSlides.length);
        }
      });
    }

    // Keyboard navigation (Arrow keys)
    window.addEventListener('keydown', (e) => {
      if (!lightboxEl || !lightboxEl.classList.contains('active')) return;
      if (pptxPlayerContainer && pptxPlayerContainer.style.display !== 'none') {
        if (e.key === 'ArrowLeft') goToSlide(currentSlideIdx - 1);
        if (e.key === 'ArrowRight') goToSlide(currentSlideIdx + 1);
      }
    });

    // Resize listener with debounce to re-render canvas correctly
    let resizeDebounceTimer = null;
    window.addEventListener('resize', () => {
      if (!lightboxEl || !lightboxEl.classList.contains('active')) return;
      if (resizeDebounceTimer) clearTimeout(resizeDebounceTimer);
      resizeDebounceTimer = setTimeout(() => {
        if (currentDeckSlides && currentDeckSlides[currentSlideIdx]) {
          const slide = currentDeckSlides[currentSlideIdx];
          if (!slide.video && pptxSlideCanvas) {
            renderSlideToCanvas(slide, pptxSlideCanvas);
          }
        }
      }, 150);
    });
  }

  /**
   * Close Lightbox
   */
  function closePresentationLightbox() {
    if (!lightboxEl) return;
    lightboxEl.classList.remove('active');
    lightboxEl.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';

    stopAutoPlay();

    // Stop and clear video
    if (pptxSlideVideo) {
      pptxSlideVideo.pause();
      pptxSlideVideo.currentTime = 0;
      pptxSlideVideo.src = '';
    }

    if (pptxPlayerContainer) pptxPlayerContainer.style.display = 'none';
    currentPresentationData = null;
  }

  /**
   * Initialize modal event listeners & Escape key handler
   */
  function initViewerEvents() {
    if (lightboxCloseBtn) {
      lightboxCloseBtn.addEventListener('click', (e) => {
        e.preventDefault();
        closePresentationLightbox();
      });
    }

    if (lightboxBackdrop) {
      lightboxBackdrop.addEventListener('click', () => {
        closePresentationLightbox();
      });
    }

    // Escape key closes modal
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && lightboxEl && lightboxEl.classList.contains('active')) {
        closePresentationLightbox();
      }
    });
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
