const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const PROJECT_ROOT = path.resolve('c:/Users/amohd/Downloads/bizmatics');
const PORT = 8094;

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

async function run() {
  await new Promise(resolve => server.listen(PORT, resolve));
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const profileDir = path.join(PROJECT_ROOT, 'scratch/chrome-test-optional-title');
  if (!fs.existsSync(profileDir)) fs.mkdirSync(profileDir, { recursive: true });

  const chromeProcess = spawn(chromePath, [
    '--headless=new',
    '--remote-debugging-port=9229',
    '--no-sandbox',
    '--disable-gpu',
    `--user-data-dir=${profileDir}`
  ]);

  for (let i = 0; i < 30; i++) {
    try {
      const res = await fetch('http://127.0.0.1:9229/json/version');
      if (res.ok) break;
    } catch (e) {
      await new Promise(r => setTimeout(r, 200));
    }
  }

  const tabRes = await fetch('http://127.0.0.1:9229/json/new', { method: 'PUT' });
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

  await send('Page.navigate', { url: `http://localhost:${PORT}/admin.html` });
  await new Promise(r => setTimeout(r, 1500));

  // Log in
  await send('Runtime.evaluate', {
    expression: `(() => {
      document.getElementById('loginEmail').value = 'admin@bizmaticx.com';
      document.getElementById('loginPassword').value = 'admin123';
      document.getElementById('loginForm').dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
    })()`
  });

  await new Promise(r => setTimeout(r, 1000));

  // Switch to Showcase tab and open Upload Modal
  const modalCheck = await send('Runtime.evaluate', {
    expression: `(() => {
      document.getElementById('tabShowcase').click();
      document.getElementById('openUploadShowcaseModalBtn').click();
      const titleInput = document.getElementById('uploadShowcaseTitle');
      const isRequired = titleInput ? titleInput.hasAttribute('required') : null;
      return { isRequired, value: titleInput ? titleInput.value : null };
    })()`,
    returnByValue: true
  });

  console.log('Upload Modal Title Input Required Status:', modalCheck.result.value);

  // Test creating without title directly via backend doc function
  const createWithoutTitle = await send('Runtime.evaluate', {
    expression: `(async () => {
      const backend = window.BizmaticSupabase;
      const id = await backend.createShowcaseVideoDoc({
        title: '',
        video_url: './videos/project/IMG_6213.mp4',
        video_path: 'video-no-title.mp4',
        display_order: 8
      });
      document.getElementById('refreshShowcaseBtn').click();
      await new Promise(r => setTimeout(r, 400));
      const rows = document.querySelectorAll('#showcaseTableBody tr');
      const lastRow = rows[rows.length - 1];
      const titleText = lastRow ? lastRow.querySelector('.table-title-text')?.textContent : null;
      return { id, titleText, totalRows: rows.length };
    })()`,
    awaitPromise: true,
    returnByValue: true
  });

  console.log('Creation Without Title Result:', createWithoutTitle.result.value);

  // Navigate to public site to check card rendering with empty title
  await send('Page.navigate', { url: `http://localhost:${PORT}/index.html` });
  await new Promise(r => setTimeout(r, 2000));

  const publicCardCheck = await send('Runtime.evaluate', {
    expression: `(() => {
      const track = document.getElementById('showcaseTrack');
      const cards = track ? track.querySelectorAll('.showcase-card') : [];
      const lastCard = cards[cards.length - 1];
      const titleEl = lastCard ? lastCard.querySelector('.showcase-card-title') : null;
      const playBtn = lastCard ? lastCard.querySelector('.showcase-play-btn') : null;
      return {
        cardCount: cards.length,
        hasTitleElement: !!titleEl,
        titleText: titleEl ? titleEl.textContent : null,
        hasPlayBtn: !!playBtn
      };
    })()`,
    returnByValue: true
  });

  console.log('Public Site Card Without Title Result:', publicCardCheck.result.value);

  ws.close();
  chromeProcess.kill();
  server.close();
  console.log('Optional Title Test Finished Successfully!');
  process.exit(0);
}

run().catch(e => { console.error(e); process.exit(1); });
