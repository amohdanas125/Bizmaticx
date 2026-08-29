import { neon } from '@neondatabase/serverless';

const connectionString = "postgresql://neondb_owner:npg_Ix7Nar0zCHyk@ep-ancient-rice-aztpnwa0-pooler.c-3.ap-southeast-1.aws.neon.tech/neondb?sslmode=require";
const sql = neon(connectionString);

async function enrichDecks() {
  const rows = await sql`SELECT * FROM presentations ORDER BY created_at ASC;`;
  console.log(`Found ${rows.length} presentation rows.`);

  const samples = [
    {
      title: "Omnichannel Growth & AI Scaling Strategy",
      client_name: "Apex Global Retail",
      description: "Full-funnel digital marketing roadmap, paid social acquisition framework, and conversion rate optimization architecture.",
      slides_data: [
        {
          slideNumber: 1,
          type: "cover",
          title: "Omnichannel Growth & AI Scaling Strategy",
          subtitle: "APEX GLOBAL RETAIL • STRATEGIC DECK",
          client: "Apex Global Retail",
          bullets: [
            "✦ Custom Omnichannel Performance Architecture for Apex Global",
            "✦ High-converting Meta & Google Search ad campaigns",
            "✦ Scalable automated customer acquisition funnel"
          ]
        },
        {
          slideNumber: 2,
          type: "content",
          title: "Executive Summary & Growth Objectives",
          subtitle: "STRATEGIC ALIGNMENT",
          client: "Apex Global Retail",
          items: [
            { title: "Brand Domination", text: "Establish market leadership with viral video hooks and social reels." },
            { title: "Acquisition Funnel", text: "Capture high-intent in-market shoppers with hyper-targeted audience segments." },
            { title: "Profitable Scaling", text: "Drive 3.5x+ Return on Ad Spend across paid channels." }
          ]
        },
        {
          slideNumber: 3,
          type: "metrics",
          title: "Projected Key Performance Indicators",
          subtitle: "TARGET METRICS",
          client: "Apex Global Retail",
          metrics: [
            { value: "+380%", label: "Target ROAS Growth" },
            { value: "3.2x", label: "Conversion Lift" },
            { value: "-45%", label: "Customer Acquisition Cost" },
            { value: "150K+", label: "Monthly Targeted Reach" }
          ]
        },
        {
          slideNumber: 4,
          type: "content",
          title: "12-Month Deployment Roadmap",
          subtitle: "EXECUTION TIMELINE",
          client: "Apex Global Retail",
          items: [
            { title: "Phase 1: Creative & Setup", text: "Pixel setup, creative production & initial ad sets launch." },
            { title: "Phase 2: Funnel Scale", text: "Budget scaling, Google search expansion & dynamic retargeting." },
            { title: "Phase 3: Market Leadership", text: "Automated retention, VIP loyalty workflows & continuous optimization." }
          ]
        }
      ]
    },
    {
      title: "Performance Brand Marketing & Video Ad Strategy",
      client_name: "Luxe Health & Wellness",
      description: "Direct-to-consumer digital acquisition engine, influencer activation strategy, and customer retention systems.",
      slides_data: [
        {
          slideNumber: 1,
          type: "cover",
          title: "Performance Brand Marketing & Video Ad Strategy",
          subtitle: "LUXE HEALTH & WELLNESS • PITCH DECK",
          client: "Luxe Health & Wellness",
          bullets: [
            "✦ Video Ad Creative Engine tailored for Luxe Wellness",
            "✦ Direct-response Instagram & TikTok advertising",
            "✦ High-converting checkout funnels and retention emails"
          ]
        },
        {
          slideNumber: 2,
          type: "content",
          title: "Target Market & Creative Strategy",
          subtitle: "CREATIVE FRAMEWORK",
          client: "Luxe Health & Wellness",
          items: [
            { title: "UGC & Influencer Hooks", text: "Short-form authentic creator videos showcasing transformational benefits." },
            { title: "Pain-Point Positioning", text: "Direct-response ad copy solving specific wellness objections." },
            { title: "Frictionless Checkout", text: "Fast mobile checkout flow driving higher average order value." }
          ]
        },
        {
          slideNumber: 3,
          type: "metrics",
          title: "Expected ROI & Growth Projections",
          subtitle: "GROWTH BENCHMARKS",
          client: "Luxe Health & Wellness",
          metrics: [
            { value: "+420%", label: "Revenue Growth" },
            { value: "4.1x", label: "Blended ROAS" },
            { value: "+65%", label: "Repeat Purchase Rate" },
            { value: "85K+", label: "New Brand Followers" }
          ]
        }
      ]
    },
    {
      title: "B2B Lead Generation & Enterprise Growth Blueprint",
      client_name: "Nexus Tech Solutions",
      description: "High-ticket B2B client acquisition blueprint, LinkedIn outreach automation, and enterprise sales funnel architecture.",
      slides_data: [
        {
          slideNumber: 1,
          type: "cover",
          title: "B2B Lead Generation & Enterprise Growth Blueprint",
          subtitle: "NEXUS TECH SOLUTIONS • ENTERPRISE BLUEPRINT",
          client: "Nexus Tech Solutions",
          bullets: [
            "✦ High-Ticket B2B Lead Engine for Enterprise Tech",
            "✦ Account-Based Marketing (ABM) via LinkedIn & Google Search",
            "✦ Automated Sales Pipeline & CRM Lead Nurturing"
          ]
        },
        {
          slideNumber: 2,
          type: "content",
          title: "Account-Based Marketing & Sales Funnel",
          subtitle: "B2B PIPELINE",
          client: "Nexus Tech Solutions",
          items: [
            { title: "Decision-Maker Outreach", text: "Targeting CTOs, CIOs & Founders with hyper-personalized value decks." },
            { title: "Whitepaper Lead Magnets", text: "Gated enterprise technical reports capturing qualified business leads." },
            { title: "Automated Calendar Bookings", text: "Direct sync with sales calendar for high-intent demo calls." }
          ]
        },
        {
          slideNumber: 3,
          type: "metrics",
          title: "Enterprise Pipeline Targets",
          subtitle: "PIPELINE VALUE",
          client: "Nexus Tech Solutions",
          metrics: [
            { value: "$2.4M", label: "Target Pipeline Generated" },
            { value: "+180%", label: "Qualified Demo Calls" },
            { value: "-35%", label: "Sales Cycle Duration" },
            { value: "92%", label: "Lead Qualification Rate" }
          ]
        }
      ]
    }
  ];

  for (let i = 0; i < rows.length; i++) {
    const s = samples[i % samples.length];
    await sql`
      UPDATE presentations
      SET 
        title = ${s.title},
        client_name = ${s.client_name},
        description = ${s.description},
        slides_data = ${JSON.stringify(s.slides_data)},
        page_count = ${s.slides_data.length}
      WHERE id = ${rows[i].id};
    `;
    console.log(`✓ Updated row ${rows[i].id} to "${s.title}" (${s.client_name})`);
  }

  console.log("All existing presentation records enriched successfully!");
}

enrichDecks().catch(console.error);
