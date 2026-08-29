import { handler } from '../netlify/functions/cloudinary-sign.js';

async function testSign() {
  const event = {
    httpMethod: 'POST',
    body: JSON.stringify({
      cloudName: 'test_cloud',
      apiKey: '123456789012345',
      apiSecret: 'my_secret_key_123',
      folder: 'bizmaticx/showcase'
    })
  };

  const response = await handler(event, {});
  console.log("Status:", response.statusCode);
  console.log("Body:", response.body);
  const data = JSON.parse(response.body);
  if (data.signature && data.apiKey === '123456789012345') {
    console.log("✓ Cloudinary signature generation test PASSED!");
  } else {
    console.error("✗ Test failed");
  }
}

testSign();
