import https from 'https';

async function testUpload() {
  console.log("Testing Cloudinary upload endpoint...");
  // Check if tgmyjlj2 cloud exists
  const options = {
    hostname: 'api.cloudinary.com',
    port: 443,
    path: '/v1_1/tgmyjlj2/image/upload',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    }
  };

  const req = https.request(options, (res) => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => {
      console.log('Status Code:', res.statusCode);
      console.log('Response:', data);
    });
  });

  req.on('error', (e) => {
    console.error('Request error:', e);
  });

  req.write(JSON.stringify({}));
  req.end();
}

testUpload();
