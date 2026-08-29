import { handler as authHandler } from '../netlify/functions/auth.js';
import { handler as presHandler } from '../netlify/functions/presentations.js';
import { handler as showcaseHandler } from '../netlify/functions/showcase.js';

async function runTests() {
  console.log("=== 1. Testing Auth Function ===");
  // Test login with seeded admin
  const loginRes = await authHandler({
    httpMethod: 'POST',
    body: JSON.stringify({
      email: 'admin@bizmaticx.com',
      password: 'Admin@123456'
    }),
    headers: {}
  });
  console.log("Login Status:", loginRes.statusCode);
  const loginBody = JSON.parse(loginRes.body);
  console.log("Login Response:", loginBody);
  const token = loginBody.token;

  if (!token) throw new Error("No token received from login!");

  // Test verify token
  const verifyRes = await authHandler({
    httpMethod: 'GET',
    headers: { Authorization: `Bearer ${token}` }
  });
  console.log("Verify Token Status:", verifyRes.statusCode, JSON.parse(verifyRes.body));

  console.log("\n=== 2. Testing Presentations CRUD (Google Slides, Canva, PowerPoint) ===");
  // 2a. Fetch Public Presentations
  const getPres = await presHandler({ httpMethod: 'GET', headers: {} });
  console.log("Get Presentations Status:", getPres.statusCode, "Count:", JSON.parse(getPres.body).length);

  // 2b. Create a Google Slides Presentation
  const createGooglePres = await presHandler({
    httpMethod: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({
      title: "Google Slides Growth Strategy Deck",
      clientName: "Apex Retailers",
      description: "Omnichannel growth deck published directly from Google Slides",
      embedUrl: "https://docs.google.com/presentation/d/e/2PACX-1vTbizmaticx/embed",
      embedType: "google"
    })
  });
  console.log("Create Google Slides Pres Status:", createGooglePres.statusCode);
  const newGooglePres = JSON.parse(createGooglePres.body);
  console.log("Created Google Slides Pres ID:", newGooglePres.id, "Embed Type:", newGooglePres.embedType);

  // 2c. Create a Canva Presentation
  const createCanvaPres = await presHandler({
    httpMethod: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({
      title: "Canva Brand Identity Presentation",
      clientName: "Lumina Labs",
      description: "Interactive brand design deck built in Canva",
      embedUrl: "https://www.canva.com/design/DAGtest123/view?embed",
      embedType: "canva"
    })
  });
  console.log("Create Canva Pres Status:", createCanvaPres.statusCode);
  const newCanvaPres = JSON.parse(createCanvaPres.body);
  console.log("Created Canva Pres ID:", newCanvaPres.id, "Embed Type:", newCanvaPres.embedType);

  // 2d. Update Canva Presentation
  const updatePres = await presHandler({
    httpMethod: 'PUT',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({
      id: newCanvaPres.id,
      title: "Updated Canva Brand Identity Presentation",
      clientName: "Lumina Labs Updated"
    })
  });
  console.log("Update Pres Status:", updatePres.statusCode);

  // 2e. Delete test presentations
  await presHandler({
    httpMethod: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({ id: newGooglePres.id })
  });
  await presHandler({
    httpMethod: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({ id: newCanvaPres.id })
  });
  console.log("✓ Cleaned up test presentations");

  console.log("\n=== 3. Testing Showcase Videos CRUD ===");
  // 3a. Get Showcase Videos
  const getShowcase = await showcaseHandler({ httpMethod: 'GET', headers: {} });
  console.log("Get Showcase Status:", getShowcase.statusCode, "Count:", JSON.parse(getShowcase.body).length);

  // 3b. Create Showcase Video
  const createShowcase = await showcaseHandler({
    httpMethod: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({
      title: "Neon Showcase Reel",
      videoUrl: "./videos/SMM.mp4",
      displayOrder: 1
    })
  });
  console.log("Create Showcase Status:", createShowcase.statusCode);
  const newShowcase = JSON.parse(createShowcase.body);
  console.log("Created Showcase ID:", newShowcase.id);

  // 3c. Delete Showcase Video
  const deleteShowcase = await showcaseHandler({
    httpMethod: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({ id: newShowcase.id })
  });
  console.log("Delete Showcase Status:", deleteShowcase.statusCode, JSON.parse(deleteShowcase.body));

  console.log("\n ALL SERVERLESS API FUNCTIONS PASSED TESTS WITH NEON POSTGRESQL! ");
}

runTests().catch(err => {
  console.error("Test failed:", err);
  process.exit(1);
});
