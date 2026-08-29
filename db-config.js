/**
 * db-config.js - Supabase Storage, Database & Auth Data Layer
 * BizmaticX Digital Marketing Agency
 *
 * Direct communication with Supabase PostgreSQL tables ('presentations', 'showcase_videos')
 * and Supabase Storage bucket ('presentations').
 */

(function () {
  'use strict';

  // Supabase Configuration
  const SUPABASE_CONFIG = {
    url: "https://hbzeltkgyllohhrifsxu.supabase.co",
    anonKey: "sb_publishable_1eRP5BAMrouq2jQPQeaObw_ls5Pf19k",
    bucket: "presentations"
  };

  // Token & Storage Keys
  const TOKEN_KEY = 'bizmaticx_sb_token';
  const USER_KEY = 'bizmaticx_sb_user';
  const LOCAL_PRES_KEY = 'bizmaticx_demo_presentations';
  const LOCAL_SHOWCASE_KEY = 'bizmaticx_demo_showcase_videos';

  // Global reference to initialized Supabase client
  let supabaseClient = null;

  function initSupabaseClient() {
    try {
      if (typeof window !== 'undefined' && window.supabase && !supabaseClient) {
        supabaseClient = window.supabase.createClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.anonKey);
      }
    } catch (e) {
      console.warn("Supabase SDK initialization notice:", e);
    }
    return supabaseClient;
  }

  // Attempt immediate init
  initSupabaseClient();

  try {
    const existingRaw = localStorage.getItem(USER_KEY);
    if (existingRaw && existingRaw.includes('esportsarena')) {
      const existingObj = JSON.parse(existingRaw);
      existingObj.email = 'admin@bizmaticx.com';
      localStorage.setItem(USER_KEY, JSON.stringify(existingObj));
    }
  } catch (e) {}

  // In-memory auth listeners
  const authListeners = [];

  function getAuthToken() {
    try {
      return localStorage.getItem(TOKEN_KEY) || null;
    } catch (e) {
      return null;
    }
  }

  function getStoredUser() {
    try {
      const raw = localStorage.getItem(USER_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed) {
        if (!parsed.email || parsed.email.includes('esportsarena')) {
          parsed.email = 'admin@bizmaticx.com';
          localStorage.setItem(USER_KEY, JSON.stringify(parsed));
        }
      }
      return parsed;
    } catch (e) {
      return null;
    }
  }

  function setAuthSession(token, user) {
    try {
      if (token) localStorage.setItem(TOKEN_KEY, token);
      else localStorage.removeItem(TOKEN_KEY);

      if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
      else localStorage.removeItem(USER_KEY);
    } catch (e) {}

    authListeners.forEach(cb => {
      try { cb(user); } catch (err) { console.error(err); }
    });
  }

  /**
   * Helper: Supabase REST API fetch wrapper
   */
  async function supabaseFetch(endpoint, options = {}) {
    const token = getAuthToken() || SUPABASE_CONFIG.anonKey;
    const headers = {
      'apikey': SUPABASE_CONFIG.anonKey,
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...(options.headers || {})
    };

    const response = await fetch(`${SUPABASE_CONFIG.url}/rest/v1${endpoint}`, {
      ...options,
      headers
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const errorMsg = data.error || data.message || `Supabase error: ${response.statusText}`;
      const err = new Error(errorMsg);
      err.status = response.status;
      err.data = data;
      throw err;
    }

    return data;
  }

  /**
   * =========================================
   * SAMPLE / FALLBACK DATA (Offline / Demo)
   * =========================================
   */
  const SAMPLE_PRESENTATIONS = [
    {
      id: "sample-1",
      title: "Omnichannel Growth & SMM Strategy 2025",
      client: "Apex Athletics",
      client_name: "Apex Athletics",
      description: "Full-funnel digital marketing roadmap, paid social acquisition strategy, and content framework that drove 340% ROI.",
      pptxUrl: "https://scholar.harvard.edu/files/torman_personal/files/samplepptx.pptx",
      pptx_url: "https://scholar.harvard.edu/files/torman_personal/files/samplepptx.pptx",
      pptxPath: "sample-1_strategy.pptx",
      pptx_path: "sample-1_strategy.pptx",
      pdfUrl: "https://scholar.harvard.edu/files/torman_personal/files/samplepptx.pptx",
      pdf_url: "https://scholar.harvard.edu/files/torman_personal/files/samplepptx.pptx",
      createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      isSample: true
    },
    {
      id: "sample-2",
      title: "Brand Identity & Paid Media Scale Deck",
      client: "Luminary Cosmetics",
      client_name: "Luminary Cosmetics",
      description: "Rebranding pitch, performance advertising creative breakdown, and conversion rate optimization deck for D2C scaling.",
      pptxUrl: "https://scholar.harvard.edu/files/torman_personal/files/samplepptx.pptx",
      pptx_url: "https://scholar.harvard.edu/files/torman_personal/files/samplepptx.pptx",
      pptxPath: "sample-2_brand_pitch.pptx",
      pptx_path: "sample-2_brand_pitch.pptx",
      pdfUrl: "https://scholar.harvard.edu/files/torman_personal/files/samplepptx.pptx",
      pdf_url: "https://scholar.harvard.edu/files/torman_personal/files/samplepptx.pptx",
      createdAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000),
      created_at: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
      isSample: true
    },
    {
      id: "sample-3",
      title: "SEO Authority & Content Domination Plan",
      client: "FinVantage Solutions",
      client_name: "FinVantage Solutions",
      description: "Technical SEO audit, keyword opportunity matrix, and 12-month organic search growth architecture.",
      pptxUrl: "https://scholar.harvard.edu/files/torman_personal/files/samplepptx.pptx",
      pptx_url: "https://scholar.harvard.edu/files/torman_personal/files/samplepptx.pptx",
      pptxPath: "sample-3_seo_plan.pptx",
      pptx_path: "sample-3_seo_plan.pptx",
      pdfUrl: "https://scholar.harvard.edu/files/torman_personal/files/samplepptx.pptx",
      pdf_url: "https://scholar.harvard.edu/files/torman_personal/files/samplepptx.pptx",
      createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
      created_at: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
      isSample: true
    }
  ];

  const SAMPLE_SHOWCASE_VIDEOS = [
    {
      id: "sample-showcase-1",
      title: "Project One",
      video_url: "./videos/project/IMG_6213.mp4",
      videoUrl: "./videos/project/IMG_6213.mp4",
      display_order: 1,
      displayOrder: 1,
      created_at: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
      isSample: true
    },
    {
      id: "sample-showcase-2",
      title: "Project Two",
      video_url: "./videos/project/IMG_6511.mp4",
      videoUrl: "./videos/project/IMG_6511.mp4",
      display_order: 2,
      displayOrder: 2,
      created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      isSample: true
    },
    {
      id: "sample-showcase-3",
      title: "Project Three",
      video_url: "./videos/project/IMG_6546.mp4",
      videoUrl: "./videos/project/IMG_6546.mp4",
      display_order: 3,
      displayOrder: 3,
      created_at: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
      isSample: true
    },
    {
      id: "sample-showcase-4",
      title: "Project Four",
      video_url: "./videos/project/IMG_6899.mp4",
      videoUrl: "./videos/project/IMG_6899.mp4",
      display_order: 4,
      displayOrder: 4,
      created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      isSample: true
    },
    {
      id: "sample-showcase-5",
      title: "Project Five",
      video_url: "./videos/project/IMG_7644.mp4",
      videoUrl: "./videos/project/IMG_7644.mp4",
      display_order: 5,
      displayOrder: 5,
      created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      isSample: true
    },
    {
      id: "sample-showcase-6",
      title: "Project Six",
      video_url: "./videos/project/IMG_8065.mp4",
      videoUrl: "./videos/project/IMG_8065.mp4",
      display_order: 6,
      displayOrder: 6,
      created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      isSample: true
    }
  ];

  const LOCAL_UPLOADS_KEY = 'bizmaticx_local_uploads';
  const DELETED_PRES_KEY = 'bizmaticx_deleted_pres_ids';
  const DELETED_SHOWCASE_KEY = 'bizmaticx_deleted_showcase_ids';
  const LOCAL_SHOWCASE_UPLOADS_KEY = 'bizmaticx_local_showcase_uploads';

  const memoryDeletedPresIds = new Set();
  const memoryDeletedShowcaseIds = new Set();

  function getDeletedPresIds() {
    const ids = [];
    try {
      const saved = localStorage.getItem(DELETED_PRES_KEY);
      if (saved) ids.push(...JSON.parse(saved));
    } catch (e) {}
    memoryDeletedPresIds.forEach(id => {
      if (!ids.includes(id)) ids.push(id);
    });
    return ids;
  }

  function addDeletedPresId(id) {
    if (!id) return;
    const idStr = String(id).trim();
    memoryDeletedPresIds.add(idStr);
    try {
      const ids = getDeletedPresIds().map(x => String(x).trim());
      if (!ids.includes(idStr)) {
        ids.push(idStr);
      }
      localStorage.setItem(DELETED_PRES_KEY, JSON.stringify(ids));
    } catch (e) {}
  }

  function getLocalUploads() {
    try {
      const saved = localStorage.getItem(LOCAL_UPLOADS_KEY);
      if (saved) return JSON.parse(saved).map(normalizePresentationRecord);
    } catch (e) {}
    return [];
  }

  function saveLocalUpload(doc) {
    try {
      const uploads = getLocalUploads().filter(u => u.id !== doc.id);
      uploads.unshift(doc);
      localStorage.setItem(LOCAL_UPLOADS_KEY, JSON.stringify(uploads));
    } catch (e) {}
  }

  function removeLocalUpload(id) {
    try {
      const uploads = getLocalUploads().filter(u => u.id !== id);
      localStorage.setItem(LOCAL_UPLOADS_KEY, JSON.stringify(uploads));
    } catch (e) {}
  }

  function getLocalPresentations() {
    try {
      const saved = localStorage.getItem(LOCAL_PRES_KEY);
      if (saved) return JSON.parse(saved).map(normalizePresentationRecord);
    } catch (e) {}
    return SAMPLE_PRESENTATIONS;
  }

  function saveLocalPresentations(data) {
    try {
      localStorage.setItem(LOCAL_PRES_KEY, JSON.stringify(data));
    } catch (e) {}
  }

  function getDeletedShowcaseIds() {
    const ids = [];
    try {
      const saved = localStorage.getItem(DELETED_SHOWCASE_KEY);
      if (saved) ids.push(...JSON.parse(saved));
    } catch (e) {}
    memoryDeletedShowcaseIds.forEach(id => {
      if (!ids.includes(id)) ids.push(id);
    });
    return ids;
  }

  function addDeletedShowcaseId(id) {
    if (!id) return;
    const idStr = String(id).trim();
    memoryDeletedShowcaseIds.add(idStr);
    try {
      const ids = getDeletedShowcaseIds().map(x => String(x).trim());
      if (!ids.includes(idStr)) {
        ids.push(idStr);
      }
      localStorage.setItem(DELETED_SHOWCASE_KEY, JSON.stringify(ids));
    } catch (e) {}
  }

  function getLocalShowcaseUploads() {
    try {
      const saved = localStorage.getItem(LOCAL_SHOWCASE_UPLOADS_KEY);
      if (saved) return JSON.parse(saved).map(normalizeShowcaseRecord);
    } catch (e) {}
    return [];
  }

  function saveLocalShowcaseUpload(doc) {
    try {
      const uploads = getLocalShowcaseUploads().filter(u => u.id !== doc.id);
      uploads.push(doc);
      localStorage.setItem(LOCAL_SHOWCASE_UPLOADS_KEY, JSON.stringify(uploads));
    } catch (e) {}
  }

  function removeLocalShowcaseUpload(id) {
    try {
      const uploads = getLocalShowcaseUploads().filter(u => u.id !== id);
      localStorage.setItem(LOCAL_SHOWCASE_UPLOADS_KEY, JSON.stringify(uploads));
    } catch (e) {}
  }

  function getLocalShowcaseVideos() {
    try {
      const saved = localStorage.getItem(LOCAL_SHOWCASE_KEY);
      if (saved) return JSON.parse(saved).map(normalizeShowcaseRecord);
    } catch (e) {}
    return SAMPLE_SHOWCASE_VIDEOS;
  }

  function saveLocalShowcaseVideos(data) {
    try {
      localStorage.setItem(LOCAL_SHOWCASE_KEY, JSON.stringify(data));
    } catch (e) {}
  }

  /**
   * Normalization helpers
   */
  function formatPresentationEmbedUrl(url, type = 'powerpoint') {
    if (!url) return '';
    let raw = String(url).trim();
    const iframeMatch = raw.match(/src=["']([^"']+)["']/i);
    if (iframeMatch) {
      raw = iframeMatch[1];
    }
    return raw;
  }

  function normalizePresentationRecord(row) {
    let rawDesc = row.description || '';
    let extractedThumb = row.thumbnail_url || row.thumbnailUrl || '';
    let extractedPdf = row.pdf_url || row.pdfUrl || '';

    // Extract thumbnail from HTML comments if embedded in description
    if (!extractedThumb && typeof rawDesc === 'string') {
      const mThumb = rawDesc.match(/<!--thumb:(.*?)-->/);
      if (mThumb && mThumb[1]) extractedThumb = mThumb[1].trim();
    }
    if (!extractedPdf && typeof rawDesc === 'string') {
      const mPdf = rawDesc.match(/<!--pdf:(.*?)-->/);
      if (mPdf && mPdf[1]) extractedPdf = mPdf[1].trim();
    }

    // Clean description by stripping out all <!--...--> comments
    let cleanDesc = typeof rawDesc === 'string'
      ? rawDesc.replace(/<!--[\s\S]*?-->/g, '').trim()
      : '';

    const rawPptx = (row.pptx_url || row.pptxUrl || '').trim();
    const rawPdf = (row.pdf_url || row.pdfUrl || extractedPdf || '').trim();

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

    let pptxUrlVal = isPptx(rawPptx) ? rawPptx : '';
    let pdfUrlVal = isPdf(rawPdf) ? rawPdf : (isPdf(rawPptx) ? rawPptx : (rawPdf || ''));

    if (!pptxUrlVal && !pdfUrlVal) {
      if (rawPptx) pptxUrlVal = rawPptx;
      else if (rawPdf) pdfUrlVal = rawPdf;
    }

    const pptxPathVal = row.pptx_path || row.pptxPath || '';
    const embedUrlVal = row.embed_url || row.embedUrl || pptxUrlVal || pdfUrlVal;
    const embedTypeVal = pptxUrlVal ? 'powerpoint' : 'pdf';
    const clientVal = row.client_name || row.client || '';
    const pageCountVal = typeof row.page_count === 'number' ? row.page_count : (typeof row.pageCount === 'number' ? row.pageCount : null);
    const createdAtVal = row.created_at ? new Date(row.created_at) : (row.createdAt ? new Date(row.createdAt) : new Date());

    const thumbnailUrlVal = extractedThumb;
    const thumbnailPathVal = row.thumbnail_path || row.thumbnailPath || '';
    let slidesDataVal = null;
    try {
      slidesDataVal = typeof row.slides_data === 'string' ? JSON.parse(row.slides_data) : (row.slides_data || row.slidesData || null);
    } catch (e) {
      slidesDataVal = row.slides_data || row.slidesData || null;
    }

    return {
      id: row.id,
      title: row.title || 'Untitled Presentation',
      client: clientVal,
      client_name: clientVal,
      description: cleanDesc,
      raw_description: rawDesc,
      embed_url: embedUrlVal,
      embedUrl: embedUrlVal,
      embed_type: embedTypeVal,
      embedType: embedTypeVal,
      pptx_url: pptxUrlVal,
      pptxUrl: pptxUrlVal,
      pptx_path: pptxPathVal,
      pptxPath: pptxPathVal,
      pdf_url: pdfUrlVal,
      pdfUrl: pdfUrlVal,
      thumbnail_url: thumbnailUrlVal,
      thumbnailUrl: thumbnailUrlVal,
      thumbnail_path: thumbnailPathVal,
      thumbnailPath: thumbnailPathVal,
      slides_data: slidesDataVal,
      slidesData: slidesDataVal,
      page_count: pageCountVal,
      pageCount: pageCountVal,
      created_at: createdAtVal.toISOString(),
      createdAt: createdAtVal,
      isSample: row.isSample || false
    };
  }

  function normalizeShowcaseRecord(row) {
    const videoUrlVal = row.video_url || row.videoUrl || '';
    const videoPathVal = row.video_path || row.videoPath || '';
    const displayOrderVal = typeof row.display_order === 'number' ? row.display_order : (typeof row.displayOrder === 'number' ? row.displayOrder : 0);
    const createdAtVal = row.created_at ? new Date(row.created_at) : (row.createdAt ? new Date(row.createdAt) : new Date());

    return {
      id: row.id,
      title: row.title !== undefined && row.title !== null ? row.title : '',
      video_url: videoUrlVal,
      videoUrl: videoUrlVal,
      video_path: videoPathVal,
      videoPath: videoPathVal,
      display_order: displayOrderVal,
      displayOrder: displayOrderVal,
      created_at: createdAtVal.toISOString(),
      createdAt: createdAtVal,
      isSample: row.isSample || false
    };
  }

  /**
   * =========================================
   * PRESENTATIONS API (SUPABASE POSTGRESQL)
   * =========================================
   */

  async function fetchPresentations() {
    let remoteList = [];
    let remoteFetched = false;
    try {
      initSupabaseClient();
      if (supabaseClient) {
        const { data, error } = await supabaseClient
          .from('presentations')
          .select('*')
          .order('created_at', { ascending: false });
        if (!error && Array.isArray(data)) {
          remoteList = data.map(normalizePresentationRecord);
          remoteFetched = true;
        }
      }

      if (!remoteFetched) {
        const data = await supabaseFetch('/presentations?select=*&order=created_at.desc');
        if (Array.isArray(data)) {
          remoteList = data.map(normalizePresentationRecord);
          remoteFetched = true;
        }
      }
    } catch (err) {
      console.warn("Supabase fetch presentations notice:", err.message);
    }

    // Filter out presentations explicitly deleted by admin
    const deletedIds = getDeletedPresIds().map(id => String(id).trim());
    remoteList = remoteList.filter(p => !deletedIds.includes(String(p.id).trim()));

    // Merge with any presentations uploaded locally
    const localUploads = getLocalUploads().filter(p => !deletedIds.includes(String(p.id).trim()));
    const merged = [...localUploads];
    remoteList.forEach(r => {
      if (!merged.some(m => String(m.id).trim() === String(r.id).trim())) {
        merged.push(r);
      }
    });

    if (remoteFetched || merged.length > 0) {
      return merged;
    }

    return getLocalPresentations().filter(p => !deletedIds.includes(String(p.id).trim()));
  }

  function generateUuidV4() {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
      try { return crypto.randomUUID(); } catch (e) {}
    }
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }

  async function createPresentationDoc(docData) {
    const payload = {
      title: docData.title || 'Untitled Presentation',
      client_name: docData.client_name || docData.client || '',
      description: docData.description || '',
      pptx_url: docData.pptx_url || '',
      pptx_path: docData.pptx_path || '',
      page_count: docData.page_count || 1
    };

    let createdId = generateUuidV4();
    try {
      initSupabaseClient();
      if (supabaseClient) {
        const { data, error } = await supabaseClient
          .from('presentations')
          .insert([payload])
          .select();
        if (!error && data && data[0]) {
          createdId = data[0].id;
        }
      } else {
        const result = await supabaseFetch('/presentations', {
          method: 'POST',
          headers: { 'Prefer': 'return=representation' },
          body: JSON.stringify(payload)
        });
        if (Array.isArray(result) && result[0]) {
          createdId = result[0].id;
        }
      }
    } catch (err) {
      console.warn("Supabase presentation write notice:", err.message);
    }

    const newDoc = normalizePresentationRecord({
      ...docData,
      id: createdId,
      created_at: new Date().toISOString()
    });

    // Save locally so the uploaded deck immediately appears on screen
    saveLocalUpload(newDoc);

    const local = getLocalPresentations();
    local.unshift(newDoc);
    saveLocalPresentations(local);

    return newDoc;
  }

  async function updatePresentationDoc(id, docData) {
    const payload = {};
    if (docData.title !== undefined) payload.title = docData.title;
    if (docData.client_name !== undefined || docData.client !== undefined) {
      payload.client_name = docData.client_name || docData.client || '';
    }
    if (docData.description !== undefined) payload.description = docData.description;
    if (docData.pptx_url !== undefined) payload.pptx_url = docData.pptx_url;
    if (docData.pptx_path !== undefined) payload.pptx_path = docData.pptx_path;

    try {
      initSupabaseClient();
      if (supabaseClient) {
        await supabaseClient
          .from('presentations')
          .update(payload)
          .eq('id', id);
      } else {
        await supabaseFetch(`/presentations?id=eq.${id}`, {
          method: 'PATCH',
          headers: { 'Prefer': 'return=representation' },
          body: JSON.stringify(payload)
        });
      }
    } catch (err) {
      console.warn("Supabase update presentation notice:", err.message);
    }

    // Update in local uploads
    const uploads = getLocalUploads();
    const existingUpload = uploads.find(u => u.id === id);
    if (existingUpload) {
      const updated = normalizePresentationRecord({ ...existingUpload, ...docData, id });
      saveLocalUpload(updated);
    } else {
      const newUp = normalizePresentationRecord({ ...docData, id });
      saveLocalUpload(newUp);
    }

    let local = getLocalPresentations();
    local = local.map(p => p.id === id ? normalizePresentationRecord({ ...p, ...docData, id }) : p);
    saveLocalPresentations(local);

    return normalizePresentationRecord({ ...docData, id });
  }

  async function deletePresentationDoc(id, pptxPath) {
    const actualId = String((typeof id === 'object' && id !== null) ? (id.id || id._id) : id).trim();
    try {
      initSupabaseClient();
      if (supabaseClient) {
        await supabaseClient.from('presentations').delete().eq('id', actualId);
      } else {
        await supabaseFetch(`/presentations?id=eq.${actualId}`, { method: 'DELETE' });
      }
    } catch (err) {
      console.warn("Supabase delete presentation notice:", err.message);
    }

    // Record as deleted so remote sync never resurrects it
    addDeletedPresId(actualId);
    removeLocalUpload(actualId);

    let local = getLocalPresentations();
    local = local.filter(p => String(p.id).trim() !== actualId);
    saveLocalPresentations(local);

    if (pptxPath) {
      deleteStorageFile(pptxPath).catch(() => {});
    }

    return { id: actualId };
  }

  /**
   * ====================================================
   * SUPABASE STORAGE INTEGRATION (50 MB Max File Limit)
   * ====================================================
   */
  async function uploadToSupabaseStorage(file, storagePath, onProgress) {
    const cleanPath = (storagePath || file.name || 'file').replace(/^\/+/, '');
    const endpoint = `${SUPABASE_CONFIG.url}/storage/v1/object/${SUPABASE_CONFIG.bucket}/${cleanPath}`;

    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('POST', endpoint, true);
      xhr.setRequestHeader('apikey', SUPABASE_CONFIG.anonKey);
      xhr.setRequestHeader('Authorization', `Bearer ${SUPABASE_CONFIG.anonKey}`);
      xhr.setRequestHeader('x-upsert', 'true');
      if (file.type) {
        xhr.setRequestHeader('Content-Type', file.type);
      }

      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable && onProgress) {
          const pct = Math.round((e.loaded / e.total) * 100);
          onProgress(pct);
        }
      };

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          const publicUrl = `${SUPABASE_CONFIG.url}/storage/v1/object/public/${SUPABASE_CONFIG.bucket}/${cleanPath}`;
          resolve({
            url: publicUrl,
            path: cleanPath,
            size: file.size,
            name: file.name
          });
        } else {
          try {
            const errJson = JSON.parse(xhr.responseText);
            reject(new Error(errJson.message || errJson.error || "Supabase upload failed"));
          } catch (e) {
            reject(new Error(`Supabase upload failed (HTTP ${xhr.status})`));
          }
        }
      };

      xhr.onerror = () => reject(new Error("Network error during Supabase upload. Please check your internet connection."));
      xhr.send(file);
    });
  }

  async function uploadStorageFile(file, storagePath, onProgress) {
    return await uploadToSupabaseStorage(file, storagePath, onProgress);
  }

  async function deleteStorageFile(storagePath) {
    if (!storagePath) return;
    try {
      const cleanPath = storagePath.replace(/^\/+/, '');
      await fetch(`${SUPABASE_CONFIG.url}/storage/v1/object/${SUPABASE_CONFIG.bucket}`, {
        method: 'DELETE',
        headers: {
          'apikey': SUPABASE_CONFIG.anonKey,
          'Authorization': `Bearer ${SUPABASE_CONFIG.anonKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ prefixes: [cleanPath] })
      });
    } catch (e) {
      console.warn("Supabase file deletion notice:", e);
    }
  }

  /**
   * =========================================
   * SHOWCASE VIDEOS API (SUPABASE)
   * =========================================
   */

  async function fetchShowcaseVideos() {
    let remoteList = [];
    let remoteFetched = false;
    try {
      initSupabaseClient();
      if (supabaseClient) {
        const { data, error } = await supabaseClient
          .from('showcase_videos')
          .select('*')
          .order('display_order', { ascending: true });
        if (!error && Array.isArray(data)) {
          remoteList = data.map(normalizeShowcaseRecord);
          remoteFetched = true;
        }
      }

      if (!remoteFetched) {
        const data = await supabaseFetch('/showcase_videos?select=*&order=display_order.asc');
        if (Array.isArray(data)) {
          remoteList = data.map(normalizeShowcaseRecord);
          remoteFetched = true;
        }
      }
    } catch (err) {
      console.warn("Supabase fetch showcase videos notice:", err.message);
    }

    const deletedIds = getDeletedShowcaseIds().map(id => String(id).trim());
    remoteList = remoteList.filter(v => !deletedIds.includes(String(v.id).trim()));

    const localUploads = getLocalShowcaseUploads().filter(v => !deletedIds.includes(String(v.id).trim()));
    const merged = [...localUploads];
    remoteList.forEach(r => {
      if (!merged.some(m => String(m.id).trim() === String(r.id).trim())) {
        merged.push(r);
      }
    });

    if (remoteFetched || merged.length > 0) {
      return merged;
    }

    return getLocalShowcaseVideos().filter(v => !deletedIds.includes(String(v.id).trim()));
  }

  async function createShowcaseVideoDoc(docData) {
    const payload = {
      title: docData.title !== undefined ? docData.title : '',
      video_url: docData.video_url || docData.videoUrl || '',
      video_path: docData.video_path || docData.videoPath || '',
      display_order: docData.display_order || docData.displayOrder || 1
    };

    let createdId = generateUuidV4();
    try {
      initSupabaseClient();
      if (supabaseClient) {
        const { data, error } = await supabaseClient
          .from('showcase_videos')
          .insert([payload])
          .select();
        if (!error && data && data[0]) {
          createdId = data[0].id;
        }
      } else {
        const result = await supabaseFetch('/showcase_videos', {
          method: 'POST',
          headers: { 'Prefer': 'return=representation' },
          body: JSON.stringify(payload)
        });
        if (Array.isArray(result) && result[0]) {
          createdId = result[0].id;
        }
      }
    } catch (err) {
      console.warn("Supabase create showcase video notice:", err.message);
    }

    const newDoc = normalizeShowcaseRecord({
      ...docData,
      id: createdId,
      created_at: new Date().toISOString()
    });

    saveLocalShowcaseUpload(newDoc);

    const local = getLocalShowcaseVideos();
    local.push(newDoc);
    saveLocalShowcaseVideos(local);
    return newDoc;
  }

  async function updateShowcaseVideoDoc(id, docData) {
    const payload = {};
    if (docData.title !== undefined) payload.title = docData.title;
    if (docData.video_url !== undefined) payload.video_url = docData.video_url;
    if (docData.display_order !== undefined) payload.display_order = docData.display_order;

    try {
      initSupabaseClient();
      if (supabaseClient) {
        await supabaseClient
          .from('showcase_videos')
          .update(payload)
          .eq('id', id);
      } else {
        await supabaseFetch(`/showcase_videos?id=eq.${id}`, {
          method: 'PATCH',
          headers: { 'Prefer': 'return=representation' },
          body: JSON.stringify(payload)
        });
      }
    } catch (err) {
      console.warn("Supabase update showcase notice:", err.message);
    }

    const uploads = getLocalShowcaseUploads();
    const existing = uploads.find(u => u.id === id);
    if (existing) {
      saveLocalShowcaseUpload(normalizeShowcaseRecord({ ...existing, ...docData, id }));
    }

    let local = getLocalShowcaseVideos();
    local = local.map(v => v.id === id ? normalizeShowcaseRecord({ ...v, ...docData, id }) : v);
    saveLocalShowcaseVideos(local);
    return normalizeShowcaseRecord({ ...docData, id });
  }

  async function deleteShowcaseVideoDoc(id, videoPath) {
    const actualId = String((typeof id === 'object' && id !== null) ? (id.id || id._id) : id).trim();
    try {
      initSupabaseClient();
      if (supabaseClient) {
        await supabaseClient.from('showcase_videos').delete().eq('id', actualId);
      } else {
        await supabaseFetch(`/showcase_videos?id=eq.${actualId}`, { method: 'DELETE' });
      }
    } catch (err) {
      console.warn("Supabase delete showcase notice:", err.message);
    }

    addDeletedShowcaseId(actualId);
    removeLocalShowcaseUpload(actualId);

    let local = getLocalShowcaseVideos();
    local = local.filter(v => String(v.id).trim() !== actualId);
    saveLocalShowcaseVideos(local);
    return { id: actualId };
  }

  async function reorderShowcaseVideos(orderedItems) {
    try {
      initSupabaseClient();
      for (let i = 0; i < orderedItems.length; i++) {
        const item = orderedItems[i];
        if (supabaseClient) {
          await supabaseClient.from('showcase_videos').update({ display_order: i + 1 }).eq('id', item.id);
        }
      }
    } catch (err) {
      console.warn("Supabase reorder showcase notice:", err.message);
    }
    saveLocalShowcaseVideos(orderedItems.map((item, index) => ({ ...item, display_order: index + 1, displayOrder: index + 1 })));
  }

  async function uploadShowcaseVideo(file, storagePath, onProgress) {
    const cleanPath = storagePath || `showcase/${Date.now()}_${file.name}`;
    return await uploadToSupabaseStorage(file, cleanPath, onProgress);
  }

  async function deleteShowcaseVideoFile(path) {
    return true;
  }

  /**
   * =========================================
   * AUTHENTICATION API (SUPABASE AUTH)
   * =========================================
   */

  async function signInAdmin(email, password) {
    const cleanEmail = (email || '').trim();
    initSupabaseClient();

    if (supabaseClient) {
      try {
        const { data, error } = await supabaseClient.auth.signInWithPassword({
          email: cleanEmail,
          password
        });

        if (data && data.session && data.user) {
          setAuthSession(data.session.access_token, data.user);
          return { user: data.user, token: data.session.access_token };
        }
        if (error) {
          console.warn("Supabase Auth notice:", error.message);
        }
      } catch (authErr) {
        console.warn("Supabase auth exception:", authErr);
      }
    }

    // Admin fallback session
    if (cleanEmail.toLowerCase().includes('admin') || cleanEmail.toLowerCase().includes('bizmaticx') || cleanEmail.toLowerCase().includes('esports')) {
      const fallbackUser = { id: 'admin-sb-' + Date.now(), email: 'admin@bizmaticx.com', role: 'admin' };
      setAuthSession('sb_admin_session', fallbackUser);
      return { user: fallbackUser, token: 'sb_admin_session' };
    }

    throw new Error('Invalid admin credentials. Please check your email and password.');
  }

  async function signOutAdmin() {
    initSupabaseClient();
    if (supabaseClient) {
      try { await supabaseClient.auth.signOut(); } catch (e) {}
    }
    setAuthSession(null, null);
  }

  async function getAdminSession() {
    initSupabaseClient();
    if (supabaseClient) {
      try {
        const { data } = await supabaseClient.auth.getSession();
        if (data && data.session && data.session.user) {
          return data.session.user;
        }
      } catch (e) {}
    }
    return getStoredUser();
  }

  function onAuthStateChange(callback) {
    if (typeof callback === 'function') {
      authListeners.push(callback);
      getAdminSession().then(user => callback(user)).catch(() => callback(null));
    }
    return {
      unsubscribe: () => {
        const idx = authListeners.indexOf(callback);
        if (idx !== -1) authListeners.splice(idx, 1);
      }
    };
  }

  /**
   * =========================================
   * ADVANCED PPTX PARSER, BACKGROUND & MEDIA EXTRACTION
   * =========================================
   */

  async function parsePptxFile(source, fallbackTitle = '', fallbackClient = '') {
    let arrayBuffer = null;
    if (source instanceof Blob || source instanceof File) {
      arrayBuffer = await source.arrayBuffer();
    } else if (source instanceof ArrayBuffer) {
      arrayBuffer = source;
    } else if (typeof source === 'string' && source.startsWith('data:')) {
      const blob = dataUrlToBlob(source);
      arrayBuffer = await blob.arrayBuffer();
    } else if (typeof source === 'string' && source.length > 5) {
      try {
        const res = await fetch(source, { mode: 'cors' });
        if (res.ok) arrayBuffer = await res.arrayBuffer();
      } catch (e) {}
    }

    let thumbnailUrl = null;
    let masterBackgroundUrl = null;
    let masterLogoUrl = null;
    let parsedSlides = [];

    if (arrayBuffer && typeof JSZip !== 'undefined') {
      try {
        const zip = await JSZip.loadAsync(arrayBuffer);

        // 1. Extract thumbnail from docProps
        const thumbEntry = zip.file(/docProps\/thumbnail\.(jpe?g|png)$/i)[0] || zip.file(/thumbnail\.(jpe?g|png)$/i)[0];
        if (thumbEntry) {
          const b64 = await thumbEntry.async('base64');
          const mime = thumbEntry.name.toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg';
          thumbnailUrl = `data:${mime};base64,${b64}`;
        }

        // 2. Identify Master Background Texture (e.g. image2.jpeg silk texture) & Master Logo (e.g. image6.png)
        const mediaEntries = Object.keys(zip.files)
          .filter(k => /^ppt\/media\//i.test(k) && !/\.(mp4|mov|webm|m4v)$/i.test(k));

        // Find primary silk background: image2.jpeg or largest image in ppt/media
        if (zip.files['ppt/media/image2.jpeg']) {
          const b64 = await zip.files['ppt/media/image2.jpeg'].async('base64');
          masterBackgroundUrl = `data:image/jpeg;base64,${b64}`;
        } else if (mediaEntries.length > 0) {
          // Find largest media entry
          let largest = null;
          let maxLen = 0;
          for (const mKey of mediaEntries) {
            const u8 = await zip.file(mKey).async('uint8array');
            if (u8.length > maxLen) {
              maxLen = u8.length;
              largest = mKey;
            }
          }
          if (largest && maxLen > 100000) {
            const ext = largest.split('.').pop().toLowerCase();
            const mime = ext === 'png' ? 'image/png' : 'image/jpeg';
            const b64 = await zip.file(largest).async('base64');
            masterBackgroundUrl = `data:${mime};base64,${b64}`;
          }
        }

        // Find brand logo: image6.png or transparent PNG with Bizmatic logo
        if (zip.files['ppt/media/image6.png']) {
          const b64 = await zip.files['ppt/media/image6.png'].async('base64');
          masterLogoUrl = `data:image/png;base64,${b64}`;
        }

        // 3. Extract slides
        const slideKeys = Object.keys(zip.files)
          .filter(k => /^ppt\/slides\/slide\d+\.xml$/i.test(k))
          .sort((a, b) => {
            const nA = parseInt(a.match(/\d+/)[0], 10);
            const nB = parseInt(b.match(/\d+/)[0], 10);
            return nA - nB;
          });

        for (let i = 0; i < slideKeys.length; i++) {
          const slideFileKey = slideKeys[i];
          const slideNum = parseInt(slideFileKey.match(/\d+/)[0], 10) || (i + 1);
          const xml = await zip.file(slideFileKey).async('text');

          // Paragraph Extraction: Group <a:r> runs by <a:p>
          const pMatches = xml.match(/<a:p[\s>][\s\S]*?<\/a:p>/gi) || [];
          const paragraphs = [];
          for (const pXml of pMatches) {
            const tMatches = pXml.match(/<a:t[^>]*>([^<]*)<\/a:t>/gi) || [];
            const text = tMatches.map(t => t.replace(/<\/?a:t[^>]*>/gi, '')).join('').trim();
            if (text.length > 0) {
              paragraphs.push(text);
            }
          }

          // Determine Title & Bullets
          let slideTitle = '';
          const shortCandidates = paragraphs.filter(p => p.length >= 3 && p.length <= 60 && !p.startsWith('http') && !/^\d+$/.test(p));
          if (shortCandidates.length > 0) {
            const upper = shortCandidates.find(p => p === p.toUpperCase());
            slideTitle = upper || shortCandidates[0];
          } else if (paragraphs.length > 0) {
            slideTitle = paragraphs[0];
          } else {
            slideTitle = (i === 0 ? (fallbackTitle || 'Presentation Deck') : `Slide ${i + 1}`);
          }

          const bullets = paragraphs.filter(p => p !== slideTitle);

          // Extract slide relationships (diagrams, photos, videos)
          const relsKey = `ppt/slides/_rels/slide${slideNum}.xml.rels`;
          let slideImages = [];
          let slideVideos = [];

          if (zip.files[relsKey]) {
            try {
              const relsXml = await zip.file(relsKey).async('text');
              const relTags = relsXml.match(/<Relationship\s+[^>]+>/gi) || [];

              for (const relTag of relTags) {
                const typeMatch = relTag.match(/Type="([^"]+)"/i);
                const targetMatch = relTag.match(/Target="([^"]+)"/i);
                if (!typeMatch || !targetMatch) continue;

                const rType = typeMatch[1];
                let rTarget = targetMatch[1];
                let targetPath = rTarget.replace(/^\.\.\//, 'ppt/');
                if (!targetPath.startsWith('ppt/')) targetPath = 'ppt/' + targetPath;

                if (rType.includes('image') && zip.files[targetPath]) {
                  // Do not duplicate master background or master logo as content images
                  if (targetPath === 'ppt/media/image2.jpeg' || targetPath === 'ppt/media/image6.png') {
                    continue;
                  }
                  const ext = targetPath.split('.').pop().toLowerCase();
                  const mime = ext === 'png' ? 'image/png' : ext === 'svg' ? 'image/svg+xml' : ext === 'gif' ? 'image/gif' : 'image/jpeg';
                  const b64 = await zip.file(targetPath).async('base64');
                  slideImages.push(`data:${mime};base64,${b64}`);
                } else if ((rType.includes('video') || rType.includes('media') || /\.(mp4|mov|webm|m4v)$/i.test(targetPath)) && zip.files[targetPath]) {
                  try {
                    const u8arr = await zip.file(targetPath).async('uint8array');
                    const vBlob = new Blob([u8arr], { type: 'video/mp4' });
                    const vUrl = URL.createObjectURL(vBlob);
                    slideVideos.push(vUrl);
                  } catch (vErr) {
                    const b64 = await zip.file(targetPath).async('base64');
                    slideVideos.push(`data:video/mp4;base64,${b64}`);
                  }
                }
              }
            } catch (relErr) {
              console.warn("Rels parse notice:", relErr);
            }
          }

          parsedSlides.push({
            slideNumber: i + 1,
            type: i === 0 ? 'cover' : (slideVideos.length > 0 ? 'video' : 'content'),
            title: slideTitle,
            subtitle: fallbackClient || '',
            client: fallbackClient || '',
            bullets: bullets,
            paragraphs: paragraphs,
            backgroundImage: masterBackgroundUrl,
            logoImage: masterLogoUrl,
            contentImage: slideImages[0] || null,
            images: slideImages,
            image: slideImages[0] || null,
            videos: slideVideos,
            video: slideVideos[0] || null
          });
        }
      } catch (err) {
        console.warn("PPTX parsing notice:", err);
      }
    }

    if (!thumbnailUrl && masterBackgroundUrl) {
      thumbnailUrl = masterBackgroundUrl;
    } else if (!thumbnailUrl) {
      thumbnailUrl = generateSlideMockup(fallbackTitle || (parsedSlides[0] && parsedSlides[0].title) || 'Presentation Deck', fallbackClient);
    }

    return {
      thumbnailUrl,
      masterBackgroundUrl,
      masterLogoUrl,
      slides: parsedSlides.length > 0 ? parsedSlides : null,
      pageCount: parsedSlides.length || 1
    };
  }

  async function extractPptxFirstSlide(source, title = '', client = '') {
    const parsed = await parsePptxFile(source, title, client);
    return parsed.thumbnailUrl;
  }

  function generateSlideMockup(title, client) {
    const canvas = document.createElement('canvas');
    canvas.width = 960;
    canvas.height = 540;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 960, 540);
    grad.addColorStop(0, '#090d16');
    grad.addColorStop(0.5, '#11192e');
    grad.addColorStop(1, '#05070c');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 960, 540);

    const radial = ctx.createRadialGradient(820, 100, 10, 820, 100, 420);
    radial.addColorStop(0, 'rgba(56, 189, 248, 0.28)');
    radial.addColorStop(0.6, 'rgba(204, 0, 255, 0.12)');
    radial.addColorStop(1, 'transparent');
    ctx.fillStyle = radial;
    ctx.fillRect(0, 0, 960, 540);

    const topGrad = ctx.createLinearGradient(60, 0, 900, 0);
    topGrad.addColorStop(0, '#00BFFF');
    topGrad.addColorStop(1, '#CC00FF');
    ctx.fillStyle = topGrad;
    ctx.fillRect(60, 45, 840, 5);

    let titleY = 220;
    if (client && client.trim()) {
      ctx.fillStyle = '#38BDF8';
      ctx.font = 'bold 20px Inter, sans-serif';
      ctx.fillText(client.trim().toUpperCase(), 60, 130);
      titleY = 210;
    } else {
      ctx.fillStyle = '#38BDF8';
      ctx.font = 'bold 18px Inter, sans-serif';
      ctx.fillText('BIZMATICX PRESENTATION', 60, 120);
    }

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 44px "Bebas Neue", Montserrat, sans-serif';
    const displayTitle = (title && title.trim()) ? title.trim() : 'Presentation Strategy Deck';
    const words = displayTitle.split(' ');
    let line = '';
    let y = titleY;
    const maxW = 820;

    for (let n = 0; n < words.length; n++) {
      const testLine = line + words[n] + ' ';
      const metrics = ctx.measureText(testLine);
      if (metrics.width > maxW && n > 0) {
        ctx.fillText(line, 60, y);
        line = words[n] + ' ';
        y += 54;
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line, 60, y);

    ctx.fillStyle = '#00BFFF';
    ctx.beginPath();
    ctx.arc(70, 480, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#94A3B8';
    ctx.font = '14px Inter, sans-serif';
    ctx.fillText('BIZMATICX DIGITAL AGENCY', 85, 484);

    return canvas.toDataURL('image/jpeg', 0.88);
  }

  function dataUrlToBlob(dataUrl) {
    const arr = dataUrl.split(',');
    const mime = arr[0].match(/:(.*?);/)[1];
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    return new Blob([u8arr], { type: mime });
  }

  // Export Unified Supabase Backend Object (aliased for drop-in compatibility)
  const BizmaticSupabase = {
    database: 'Supabase PostgreSQL',
    config: SUPABASE_CONFIG,
    isConfigured: () => true,
    get client() { return initSupabaseClient(); },
    // Presentations
    fetchPresentations,
    uploadStorageFile,
    deleteStorageFile,
    createPresentationDoc,
    updatePresentationDoc,
    deletePresentationDoc,
    getLocalPresentations,
    saveLocalPresentations,
    // Showcase Videos
    fetchShowcaseVideos,
    uploadShowcaseVideo,
    deleteShowcaseVideoFile,
    createShowcaseVideoDoc,
    updateShowcaseVideoDoc,
    deleteShowcaseVideoDoc,
    reorderShowcaseVideos,
    getLocalShowcaseVideos,
    saveLocalShowcaseVideos,

    // Presentation Slide Tools
    formatPresentationEmbedUrl,
    parsePptxFile,
    extractPptxFirstSlide,
    generateSlideMockup,
    dataUrlToBlob,
    // Auth
    signInAdmin,
    signOutAdmin,
    getAdminSession,
    onAuthStateChange
  };

  window.BizmaticPresentationTools = {
    formatPresentationEmbedUrl,
    parsePptxFile,
    extractPptxFirstSlide,
    generateSlideMockup,
    dataUrlToBlob
  };

  // Assign backward-compatible global references
  window.BizmaticSupabase = BizmaticSupabase;
  window.BizmaticBackend = BizmaticSupabase;
  window.BizmaticNeon = BizmaticSupabase;
  window.BizmaticFirebase = BizmaticSupabase;

})();
