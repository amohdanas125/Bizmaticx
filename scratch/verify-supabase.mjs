import fs from 'fs';
import https from 'https';
import zipfile from 'node:zlib';

console.log('=== BIZMATICX SUPABASE & PPTX VIEWER VERIFICATION ===\n');

let allPassed = true;
function assert(name, condition) {
  if (condition) {
    console.log(`✓ PASS: ${name}`);
  } else {
    console.error(`✗ FAIL: ${name}`);
    allPassed = false;
  }
}

// 1. Check Neon DB Removal
const pkgJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
assert('Neon package removed from package.json', !pkgJson.dependencies['@neondatabase/serverless']);
assert('Neon db.js file removed', !fs.existsSync('netlify/functions/utils/db.js'));

const dbConfig = fs.readFileSync('db-config.js', 'utf8');
assert('db-config.js targets Supabase Cloud', dbConfig.includes('https://hbzeltkgyllohhrifsxu.supabase.co'));
assert('db-config.js exports BizmaticSupabase', dbConfig.includes('window.BizmaticSupabase = BizmaticSupabase'));

const stylesCss = fs.readFileSync('styles.css', 'utf8');
assert('styles.css exists and defines presentation-card', stylesCss.includes('.presentation-card'));
assert('styles.css defines presentation-view-btn', stylesCss.includes('.presentation-view-btn'));

const presJs = fs.readFileSync('presentations.js', 'utf8');
assert('presentations.js implements word-wrapping paragraph engine', presJs.includes('wrapAndDrawParagraph'));
assert('presentations.js renders master silk background', presJs.includes('bgImg && (bgImg.naturalWidth || bgImg.width)'));
assert('presentations.js renders brand logo', presJs.includes('logoImg && (logoImg.naturalWidth || logoImg.width)'));

const indexHtml = fs.readFileSync('index.html', 'utf8');
assert('index.html includes Supabase JS SDK', indexHtml.includes('@supabase/supabase-js'));

const adminHtml = fs.readFileSync('admin.html', 'utf8');
assert('admin.html includes Supabase JS SDK', adminHtml.includes('@supabase/supabase-js'));
assert('admin.html displays Live Supabase environment tag', adminHtml.includes('Live Supabase'));

const adminCss = fs.readFileSync('admin.css', 'utf8');
assert('admin.css has sticky col-actions column', adminCss.includes('position: sticky') && adminCss.includes('col-actions'));
assert('admin.css has action-btn styles for edit and delete', adminCss.includes('.action-btn.edit-btn') && adminCss.includes('.action-btn.delete-btn'));

const adminJs = fs.readFileSync('admin.js', 'utf8');
assert('admin.js renders labeled Edit button', adminJs.includes('<span>Edit</span>'));
assert('admin.js renders labeled Delete button', adminJs.includes('<span>Delete</span>'));

assert('presentations.js renders presentation-card-desc', presJs.includes('presentation-card-desc'));
assert('presentations.js renders presentation-view-btn', presJs.includes('presentation-view-btn'));
assert('presentations.js implements getOfficeViewerUrl', presJs.includes('getOfficeViewerUrl'));
assert('presentations.js implements openPptxInOfficeViewer', presJs.includes('openPptxInOfficeViewer'));
assert('presentations.js renders Open in PowerPoint button', presJs.includes('<span>Open in PowerPoint</span>'));
assert('presentations.js keeps openPdfLightbox for PDFs', presJs.includes('openPdfLightbox'));
assert('admin.js renders Open in PPTX button', adminJs.includes('<span>Open in PPTX</span>'));
assert('admin.js implements openPptxInOfficeViewer', adminJs.includes('openPptxInOfficeViewer'));
assert('index.html contains deckViewerIframe for PDFs', indexHtml.includes('deckViewerIframe'));

// 2. Test Supabase REST API endpoints live
const SUPABASE_URL = 'https://hbzeltkgyllohhrifsxu.supabase.co';
const SUPABASE_KEY = 'sb_publishable_1eRP5BAMrouq2jQPQeaObw_ls5Pf19k';

async function testSupabaseLive() {
  console.log('\n--- Testing Supabase Live Database Connection ---');
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/presentations?select=*&limit=3`, {
      headers: {
        'apikey': SUPABASE_KEY,
        'Authorization': `Bearer ${SUPABASE_KEY}`
      }
    });
    assert('Supabase /rest/v1/presentations returns HTTP 200', res.status === 200);
    const presData = await res.json();
    assert('Supabase presentations records returned', Array.isArray(presData));

    const sRes = await fetch(`${SUPABASE_URL}/rest/v1/showcase_videos?select=*&limit=3`, {
      headers: {
        'apikey': SUPABASE_KEY,
        'Authorization': `Bearer ${SUPABASE_KEY}`
      }
    });
    assert('Supabase /rest/v1/showcase_videos returns HTTP 200', sRes.status === 200);
    const showData = await sRes.json();
    assert('Supabase showcase_videos records returned', Array.isArray(showData));

    const bRes = await fetch(`${SUPABASE_URL}/storage/v1/bucket`, {
      headers: {
        'apikey': SUPABASE_KEY,
        'Authorization': `Bearer ${SUPABASE_KEY}`
      }
    });
    assert('Supabase Storage service active', bRes.status === 200);

    if (allPassed) {
      console.log('\n ALL CHECKS PASSED SUCCESSFULLY! SUPABASE MIGRATION & PPTX VIEWER OVERHAUL COMPLETE.\n');
    } else {
      console.error('\n❌ SOME CHECKS FAILED.\n');
      process.exit(1);
    }
  } catch (err) {
    console.error('Supabase live check error:', err);
    process.exit(1);
  }
}

testSupabaseLive();
