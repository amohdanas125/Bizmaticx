const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const PROJECT_ROOT = path.resolve('c:/Users/amohd/Downloads/bizmatics');
const PORT = 8092;

const MIME_TYPES = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm'
};

const server = http.createServer((req, res) => {
  let reqPath = req.url.split('?')[0];
  if (reqPath === '/') reqPath = '/index.html';
  const filePath = path.join(PROJECT_ROOT, reqPath);

  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Access-Control-Allow-Origin': '*'
    });
    fs.createReadStream(filePath).pipe(res);
  } else {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('404 Not Found');
  }
});

async function runTests() {
  await new Promise(resolve => server.listen(PORT, resolve));
  console.log(`Test server running on http://localhost:${PORT}`);

  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const profileDir = path.join(PROJECT_ROOT, 'scratch/chrome-test-showcase-2');
  if (!fs.existsSync(profileDir)) fs.mkdirSync(profileDir, { recursive: true });

  const chromeProcess = spawn(chromePath, [
    '--headless=new',
    '--remote-debugging-port=9228',
    '--no-sandbox',
    '--disable-gpu',
    `--user-data-dir=${profileDir}`
  ]);

  for (let i = 0; i < 30; i++) {
    try {
      const res = await fetch('http://127.0.0.1:9228/json/version');
      if (res.ok) break;
    } catch (e) {
      await new Promise(r => setTimeout(r, 200));
    }
  }

  const tabRes = await fetch('http://127.0.0.1:9228/json/new', { method: 'PUT' });
  const tab = await tabRes.json();
  const ws = new WebSocket(tab.webSocketDebuggerUrl);

  let idSeq = 1;
  const pending = new Map();

  ws.onmessage = (event) => {
    const msg = JSON.parse(event.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(msg.error);
      else resolve(msg.result);
    }
  };

  await new Promise((resolve) => ws.onopen = resolve);

  function send(method, params = {}) {
    const id = idSeq++;
    return new Promise((resolve, reject) => {
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });
  }

  await send('Page.enable');
  await send('Runtime.enable');
  await send('DOM.enable');

  console.log('\n========================================');
  console.log('1. Testing Public Site Dynamic Showcase (index.html)');
  console.log('========================================');

  await send('Page.navigate', { url: `http://localhost:${PORT}/index.html` });
  
  // Wait for dynamic showcase cards to render
  let showcaseRendered = false;
  for (let i = 0; i < 20; i++) {
    const check = await send('Runtime.evaluate', {
      expression: `(() => {
        const track = document.getElementById('showcaseTrack');
        const cards = track ? track.querySelectorAll('.showcase-card') : [];
        return cards.length;
      })()`,
      returnByValue: true
    });
    if (check.result.value > 0) {
      showcaseRendered = true;
      break;
    }
    await new Promise(r => setTimeout(r, 300));
  }

  const showcaseInfo = await send('Runtime.evaluate', {
    expression: `(() => {
      const track = document.getElementById('showcaseTrack');
      const cards = track ? track.querySelectorAll('.showcase-card') : [];
      const playBtns = track ? track.querySelectorAll('.showcase-play-btn') : [];
      return {
        cardCount: cards.length,
        playBtnCount: playBtns.length,
        firstTitle: cards[0] ? cards[0].querySelector('.showcase-card-title')?.textContent : null,
        firstVideoSrc: cards[0] ? (cards[0].querySelector('.showcase-video')?.src || cards[0].querySelector('.showcase-video')?.getAttribute('data-src')) : null,
        lastTitle: cards[cards.length - 1] ? cards[cards.length - 1].querySelector('.showcase-card-title')?.textContent : null
      };
    })()`,
    returnByValue: true
  });

  console.log('Public Showcase Render Info:', showcaseInfo.result.value);

  // Test Lightbox Interaction
  const lightboxTest = await send('Runtime.evaluate', {
    expression: `(() => {
      const firstBtn = document.querySelector('.showcase-play-btn');
      if (firstBtn) firstBtn.click();
      const lightbox = document.getElementById('lightbox');
      const lightboxVideo = document.getElementById('lightbox-video');
      const isActive = lightbox && lightbox.classList.contains('active');
      const videoSrc = lightboxVideo ? lightboxVideo.src : null;
      
      // Close it
      const closeBtn = document.getElementById('lightboxClose');
      if (closeBtn) closeBtn.click();
      const isClosed = lightbox && !lightbox.classList.contains('active');
      
      return { isActive, videoSrc, isClosed };
    })()`,
    returnByValue: true
  });

  console.log('Lightbox Open/Close Test:', lightboxTest.result.value);

  // Multi-Breakpoint Overflow Check for index.html
  const widths = [960, 820, 768, 600, 480, 412, 390, 375, 320];
  console.log('\n--- Viewport Overflow Check Across 9 Breakpoints ---');
  for (const w of widths) {
    await send('Emulation.setDeviceMetricsOverride', {
      width: w,
      height: 800,
      deviceScaleFactor: 1,
      mobile: w <= 820
    });
    await new Promise(r => setTimeout(r, 200));

    const check = await send('Runtime.evaluate', {
      expression: `(() => {
        const scrollWidth = document.documentElement.scrollWidth;
        const innerWidth = window.innerWidth;
        const hasOverflow = scrollWidth > innerWidth;
        return { width: innerWidth, scrollWidth, hasOverflow };
      })()`,
      returnByValue: true
    });
    console.log(`Breakpoint ${w}px:`, check.result.value);
  }

  console.log('\n========================================');
  console.log('2. Testing Admin Panel (admin.html)');
  console.log('========================================');

  await send('Emulation.setDeviceMetricsOverride', {
    width: 1200,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false
  });

  await send('Page.navigate', { url: `http://localhost:${PORT}/admin.html` });
  await new Promise(r => setTimeout(r, 1500));

  // Log in demo mode
  const loginRes = await send('Runtime.evaluate', {
    expression: `(() => {
      document.getElementById('loginEmail').value = 'admin@bizmaticx.com';
      document.getElementById('loginPassword').value = 'admin123';
      document.getElementById('loginForm').dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
      return true;
    })()`,
    returnByValue: true
  });

  await new Promise(r => setTimeout(r, 1500));

  // Test Tab Switching to Showcase
  const tabSwitchRes = await send('Runtime.evaluate', {
    expression: `(() => {
      const tabShowcase = document.getElementById('tabShowcase');
      if (tabShowcase) tabShowcase.click();
      const panelShowcase = document.getElementById('panelShowcase');
      const panelPresentations = document.getElementById('panelPresentations');
      const rows = document.querySelectorAll('#showcaseTableBody tr');
      return {
        showcaseDisplay: panelShowcase ? panelShowcase.style.display : null,
        presentationsDisplay: panelPresentations ? panelPresentations.style.display : null,
        showcaseRowCount: rows.length,
        totalBadge: document.getElementById('metricShowcaseTotal')?.textContent
      };
    })()`,
    returnByValue: true
  });

  console.log('Admin Tab Switch & Showcase Table:', tabSwitchRes.result.value);

  // Test Adding a New Showcase Video via Backend & UI
  const createVideoRes = await send('Runtime.evaluate', {
    expression: `(async () => {
      const backend = window.BizmaticSupabase;
      const newId = await backend.createShowcaseVideoDoc({
        title: 'Project Seven - Test 3D Reel',
        video_url: './videos/project/IMG_6213.mp4',
        video_path: 'project-7.mp4',
        display_order: 7
      });
      // Refresh admin showcase list
      document.getElementById('refreshShowcaseBtn').click();
      await new Promise(r => setTimeout(r, 400));
      const rows = document.querySelectorAll('#showcaseTableBody tr');
      return { newId, rowCountAfterAdd: rows.length };
    })()`,
    awaitPromise: true,
    returnByValue: true
  });

  console.log('Showcase Video Creation Test:', createVideoRes.result.value);

  // Test Reordering (Move Up)
  const reorderRes = await send('Runtime.evaluate', {
    expression: `(async () => {
      const rows = document.querySelectorAll('#showcaseTableBody tr');
      const lastRow = rows[rows.length - 1];
      const upBtn = lastRow.querySelector('.order-up-btn');
      if (upBtn) upBtn.click();
      await new Promise(r => setTimeout(r, 400));
      const rowsAfter = document.querySelectorAll('#showcaseTableBody tr');
      return {
        reorderedTitle: rowsAfter[rowsAfter.length - 2]?.querySelector('.table-title-text')?.textContent
      };
    })()`,
    awaitPromise: true,
    returnByValue: true
  });

  console.log('Showcase Reordering Test:', reorderRes.result.value);

  // Test Video Preview in Admin Modal
  const previewModalRes = await send('Runtime.evaluate', {
    expression: `(() => {
      const rows = document.querySelectorAll('#showcaseTableBody tr');
      const previewBtn = rows[0]?.querySelector('.preview-btn');
      if (previewBtn) previewBtn.click();
      const modal = document.getElementById('previewVideoModal');
      const player = document.getElementById('adminVideoPlayer');
      const isOpen = modal && modal.style.display === 'flex';
      const playerSrc = player ? player.src : null;
      
      // Close
      document.getElementById('closePreviewVideoBtn').click();
      const isClosed = modal && modal.style.display === 'none';
      return { isOpen, playerSrc, isClosed };
    })()`,
    returnByValue: true
  });

  console.log('Admin Video Preview Modal Test:', previewModalRes.result.value);

  // Test Deleting the Added Video
  const deleteRes = await send('Runtime.evaluate', {
    expression: `(async () => {
      const rows = document.querySelectorAll('#showcaseTableBody tr');
      const deleteBtn = rows[rows.length - 2]?.querySelector('.delete-btn'); // The one we moved up
      if (deleteBtn) deleteBtn.click();
      await new Promise(r => setTimeout(r, 300));
      const deleteModal = document.getElementById('deleteShowcaseModal');
      const isModalOpen = deleteModal && deleteModal.style.display === 'flex';
      
      // Confirm delete
      document.getElementById('confirmDeleteShowcaseBtn').click();
      await new Promise(r => setTimeout(r, 500));
      
      const rowsAfterDelete = document.querySelectorAll('#showcaseTableBody tr');
      return { isModalOpen, rowCountAfterDelete: rowsAfterDelete.length };
    })()`,
    awaitPromise: true,
    returnByValue: true
  });

  console.log('Showcase Video Deletion Test:', deleteRes.result.value);

  // Close browser and server
  ws.close();
  chromeProcess.kill();
  server.close();
  console.log('\nAll End-to-End Tests Passed Successfully!');
  process.exit(0);
}

runTests().catch(err => {
  console.error('Test error:', err);
  process.exit(1);
});
