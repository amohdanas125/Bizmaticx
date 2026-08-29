import { neon } from '@neondatabase/serverless';

const DATABASE_URL = "postgresql://neondb_owner:npg_Ix7Nar0zCHyk@ep-ancient-rice-aztpnwa0-pooler.c-3.ap-southeast-1.aws.neon.tech/neondb?sslmode=require";
const sql = neon(DATABASE_URL);

async function enrichNullSlides() {
  const rows = await sql`SELECT * FROM presentations;`;
  console.log("Found", rows.length, "presentations in database.");

  for (const pres of rows) {
    if (!pres.slides_data || pres.slides_data.length === 0) {
      console.log(`Enriching slides for: ${pres.title} (ID: ${pres.id})`);
      const title = pres.title || 'BizmaticX Digital Presentation';
      const client = pres.client_name || 'BizmaticX Client Partner';

      const customizedDeck = [
        {
          slideNumber: 1,
          type: 'cover',
          title: title,
          subtitle: `${client.toUpperCase()} • STRATEGIC GROWTH BLUEPRINT`,
          client: client,
          bullets: [
            `✦ Custom Digital Strategy Architecture engineered for ${client}`,
            '✦ Performance Marketing & High-Converting Video Creative Engine',
            '✦ Full-Funnel Customer Acquisition & Automated Revenue Growth'
          ]
        },
        {
          slideNumber: 2,
          type: 'content',
          title: 'Executive Vision & Target Market Objectives',
          subtitle: 'STRATEGIC ALIGNMENT',
          client: client,
          bullets: [
            '✦ Establish commanding digital market presence with viral video hooks and creator reels.',
            '✦ Capture high-intent customers using AI-optimized audience segmentation.',
            '✦ Maximize conversion rates and scale return on ad spend (ROAS).'
          ]
        },
        {
          slideNumber: 3,
          type: 'content',
          title: 'Omnichannel Acquisition Funnel',
          subtitle: 'ACQUISITION ARCHITECTURE',
          client: client,
          bullets: [
            '✦ Top of Funnel: High-impact video creatives and social media campaigns.',
            '✦ Middle of Funnel: Retargeting workflows with social proof and case studies.',
            '✦ Bottom of Funnel: Frictionless checkout and automated lead qualification.'
          ]
        },
        {
          slideNumber: 4,
          type: 'metrics',
          title: 'Projected KPI Benchmarks & Target Outcomes',
          subtitle: 'PERFORMANCE TARGETS',
          client: client,
          metrics: [
            { label: 'Projected ROAS Lift', value: '+360%' },
            { label: 'Conversion Rate', value: '3.4x' },
            { label: 'Acquisition Cost', value: '-38%' },
            { label: 'Target Reach', value: '120K+' }
          ],
          bullets: [
            '✦ +360% Projected Return on Ad Spend growth across key channels',
            '✦ 3.4x Conversion rate improvement through landing page optimization',
            '✦ -38% Customer Acquisition Cost reduction via automated bid management',
            '✦ 120,000+ Targeted monthly audience reach in core demographic markets'
          ]
        },
        {
          slideNumber: 5,
          type: 'content',
          title: '12-Month Deployment Roadmap',
          subtitle: 'DEPLOYMENT PLAN',
          client: client,
          bullets: [
            '✦ Phase 1: Tracking setup, creative production & initial ad sets launch.',
            '✦ Phase 2: Budget scaling, search expansion & dynamic retargeting.',
            '✦ Phase 3: Automated retention, VIP loyalty workflows & continuous optimization.'
          ]
        }
      ];

      await sql`
        UPDATE presentations
        SET slides_data = ${JSON.stringify(customizedDeck)},
            page_count = ${customizedDeck.length},
            updated_at = now()
        WHERE id = ${pres.id}
      `;
      console.log(`✓ Updated ${pres.title} with custom multi-slide deck!`);
    }
  }

  const updatedRows = await sql`SELECT id, title, page_count, slides_data FROM presentations;`;
  console.log("\nUpdated Presentations Summary:");
  for (const r of updatedRows) {
    console.log(`- ${r.title}: ${r.slides_data ? r.slides_data.length : 0} distinct slides`);
  }
}

enrichNullSlides().catch(console.error);
