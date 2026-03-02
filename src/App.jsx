import { useState, useEffect, useRef } from "react";

const style = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=Syne:wght@400;500;600;700;800&family=JetBrains+Mono:wght@300;400;500;700&display=swap');

  * { margin: 0; padding: 0; box-sizing: border-box; }

  :root {
    --bg: #080C14;
    --surface: #0E1422;
    --surface2: #141C2E;
    --surface3: #1A2338;
    --border: rgba(255,255,255,0.07);
    --border2: rgba(255,255,255,0.12);
    --text: #E8EEFF;
    --muted: #6B7A99;
    --amber: #F59E0B;
    --amber-dim: rgba(245,158,11,0.15);
    --blue: #3B82F6;
    --blue-dim: rgba(59,130,246,0.12);
    --green: #10B981;
    --red: #EF4444;
    --font-display: 'DM Serif Display', serif;
    --font-sans: 'Syne', sans-serif;
    --font-mono: 'JetBrains Mono', monospace;
  }

  body { background: var(--bg); color: var(--text); font-family: var(--font-sans); }

  ::-webkit-scrollbar { width: 4px; height: 4px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: var(--surface3); border-radius: 2px; }

  .noise {
    position: fixed; inset: 0; pointer-events: none; z-index: 0;
    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.03'/%3E%3C/svg%3E");
    opacity: 0.4;
  }

  .grid-bg {
    position: fixed; inset: 0; pointer-events: none; z-index: 0;
    background-image: 
      linear-gradient(rgba(59,130,246,0.03) 1px, transparent 1px),
      linear-gradient(90deg, rgba(59,130,246,0.03) 1px, transparent 1px);
    background-size: 40px 40px;
  }

  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(24px); }
    to { opacity: 1; transform: translateY(0); }
  }
  @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
  @keyframes slideRight {
    from { opacity: 0; transform: translateX(40px); }
    to { opacity: 1; transform: translateX(0); }
  }
  @keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: 0.4; } }
  @keyframes scanline {
    0% { transform: translateY(-100%); }
    100% { transform: translateY(100vh); }
  }

  .anim-fadeup { animation: fadeUp 0.6s ease forwards; }
  .anim-fadein { animation: fadeIn 0.4s ease forwards; }
`;

// ── DATA ─────────────────────────────────────────────────────────────────────

const CATEGORIES = [
  { id:1, phase:"KNOW", name:"Discovery and Inventory", short:"Discovery & Inventory",
    market:"$11.1B", cagr:"13%", color:"#3B82F6", dim:"rgba(59,130,246,0.1)",
    desc:"Automatically detect, catalog, and maintain authoritative records of ALL applications — on-premises, cloud-hosted, SaaS, and shadow IT — combined with license entitlement tracking and compliance.",
    capabilities_preview:["Agentless Network Scanning","SaaS / API Detection","Shadow IT Identification","License Entitlement Tracking","Multi-Cloud Asset Discovery"],
    gartner:"IT Asset Management / SAM" },
  { id:2, phase:"UNDERSTAND", name:"Application Mapping & Visualization", short:"Mapping & Visualization",
    market:"$2.6B", cagr:"18%", color:"#8B5CF6", dim:"rgba(139,92,246,0.1)",
    desc:"Create visual representations of application landscapes, dependencies, and business capability alignment to support governance, migration planning, and board communication.",
    capabilities_preview:["Application Dependency Mapping","Business Capability Heatmapping","EA Framework (TOGAF/ArchiMate)","Real-Time Auto Topology","Migration Planning Visualization"],
    gartner:"Enterprise Architecture Tools" },
  { id:3, phase:"GOVERN", name:"Lifecycle & Portfolio Governance", short:"Lifecycle Governance",
    market:"$1.5B", cagr:"16%", color:"#0D9488", dim:"rgba(13,148,136,0.1)",
    desc:"Govern the full application lifecycle from evaluation through active management, health scoring, and retirement — ensuring every application has a clear owner and a sunset plan.",
    capabilities_preview:["Application Health Scoring","Lifecycle Stage Workflows","Overlap & Redundancy Detection","Owner Assignment & RACI","Zombie App Detection & Retirement"],
    gartner:"Application Portfolio Management (APM)" },
  { id:4, phase:"MEASURE", name:"Usage & Digital Employee Experience", short:"Usage & DEX",
    market:"$2.1B", cagr:"22%", color:"#D97706", dim:"rgba(217,119,6,0.1)",
    desc:"Measure how employees actually use applications — adoption frequency, feature depth, performance quality, and sentiment — to connect IT investment to business outcome.",
    capabilities_preview:["Feature-Level Adoption Analytics","Digital Experience Scoring (DEX)","Endpoint Performance Monitoring","Employee Sentiment & NPS","Proactive Issue Remediation"],
    gartner:"Digital Employee Experience (DEX)" },
  { id:5, phase:"OPTIMIZE", name:"Value Optimization & Rationalization", short:"Value Optimization",
    market:"$7.9B", cagr:"22%", color:"#DC2626", dim:"rgba(220,38,38,0.1)",
    desc:"Analyze ROI, utilization, and spend efficiency — right-size SaaS licenses, eliminate waste, identify redundancy, and provide full financial visibility through ITFM/TBM frameworks.",
    capabilities_preview:["Spend Analytics & ROI Modeling","License Utilization & Right-Sizing","Chargeback / Showback / TBM","Price Benchmarking vs. Peers","Vendor Consolidation Analysis"],
    gartner:"SaaS Management / ITFM / TBM" },
  { id:6, phase:"OPERATE", name:"Configuration Intelligence & CMDB", short:"Config & CMDB",
    market:"$3.2B", cagr:"15%", color:"#475569", dim:"rgba(71,85,105,0.15)",
    desc:"Maintain the CMDB tracking all configuration items and technical dependencies — the reliable backbone for change management, incident correlation, and application impact analysis.",
    capabilities_preview:["CMDB Auto-Population & Accuracy","CI Relationship Mapping","Change Impact Analysis","Incident Correlation & Root Cause","Configuration Drift Detection"],
    gartner:"ITSM — CMDB / ITOM" },
  { id:7, phase:"BENCHMARK", name:"Benchmarking & Market Intelligence", short:"Benchmarking & Intel",
    market:"$5.5B", cagr:"8%", color:"#0891B2", dim:"rgba(8,145,178,0.1)",
    desc:"Compare application portfolio spend, technology stack, and IT maturity against industry peers — giving CIOs objective third-party evidence for board discussions and budget justification.",
    capabilities_preview:["IT Spend Benchmarks","Analyst Positioning Coverage","Peer Group Comparison Reports","Technology Install Intelligence"],
    gartner:"IT Research & Advisory" },
  { id:8, phase:"SELECT", name:"Vendor Selection & Evaluation", short:"Vendor Selection",
    market:"$5.5B", cagr:"8%", color:"#7C3AED", dim:"rgba(124,58,237,0.1)",
    desc:"Provide structured processes, tools, and market intelligence for evaluating, scoring, and selecting new software — from RFP creation through vendor shortlisting to final decision.",
    capabilities_preview:["RFP Creation & Management","Peer Review Aggregation","AI-Powered Vendor Matching","Vendor Scoring Matrices"],
    gartner:"IT Research & Advisory / Procurement" },
  { id:9, phase:"RENEW", name:"Procurement & Contract Management", short:"Procurement & Contracts",
    market:"$6.0B", cagr:"19%", color:"#059669", dim:"rgba(5,150,105,0.1)",
    desc:"Manage the full lifecycle of software contracts — renewal dates, negotiation leverage, pricing benchmarks — to systematically reduce software spend and prevent auto-renewal traps.",
    capabilities_preview:["Renewal Calendar & Alerts","Negotiation Playbooks & Benchmarks","LLM Contract Clause Analysis","Auto-Renewal Prevention","Procurement Workflow Automation"],
    gartner:"Procurement Technology / Vendor Management" },
];

const VENDORS = [
  // Cat 1
  { id:1, cat:1, name:"ServiceNow", type:"Legacy", status:"Public", ticker:"NYSE: NOW", hq:"Santa Clara, CA", founded:2003, funding:null, valuation:null, employees:22700, arr:10550, investors:"Public; institutional", agentic:true, desc:"Enterprise cloud platform for digital workflows; ITSM, ITOM and APM market leader", products:"Discovery, Service Graph, ITAM, CMDB, Now Assist", capabilities:"Agentless app/device discovery; dependency mapping; CMDB auto-population; AI-powered service graph" },
  { id:2, cat:1, name:"Dynatrace", type:"Legacy", status:"Public", ticker:"NYSE: DT", hq:"Waltham, MA", founded:2005, funding:null, valuation:null, employees:4700, arr:1540, investors:"Public; Thoma Bravo (prior)", agentic:true, desc:"Observability and intelligence platform for cloud infrastructure, apps, and digital experience", products:"Dynatrace Platform, Smartscape, Davis AI, Digital Experience", capabilities:"AI-powered full-stack observability; automatic dependency topology; real-user monitoring; AIOps" },
  { id:3, cat:1, name:"Flexera / Snow", type:"Legacy", status:"Private", ticker:"Private", hq:"Chicago, IL", founded:2003, funding:null, valuation:null, employees:2200, arr:500, investors:"TA Associates; Snow Software merger", agentic:false, desc:"Software asset management and cloud cost management; merged with Snow Software Jan 2024", products:"Flexera One, Snow Atlas, IT Visibility, Cloud Cost Optimizer", capabilities:"License optimization; software inventory; cloud spend management; SAM for Oracle/Microsoft/SAP" },
  { id:4, cat:1, name:"Lansweeper", type:"Legacy", status:"Private", ticker:"Private", hq:"Ghent, Belgium", founded:2004, funding:110, valuation:null, employees:250, arr:60, investors:"Francisco Partners", agentic:false, desc:"IT asset discovery and network scanning trusted by 25,000+ organizations globally", products:"Lansweeper Cloud, On-Premise, Risk Insights", capabilities:"Agentless network scanning; hardware/software inventory; vulnerability assessment; IT asset reporting" },
  { id:5, cat:1, name:"Axonius", type:"AI-Native", status:"Private", ticker:"Private", hq:"New York, NY", founded:2017, funding:695, valuation:2600, employees:600, arr:100, investors:"Stripes, Lightspeed, Accel", agentic:true, desc:"Cybersecurity asset management aggregating data across 800+ integrations into a single source of truth", products:"Axonius CSAM, SaaS Management, Vulnerability Management", capabilities:"Asset aggregation across security tools; gap identification; policy enforcement; SaaS discovery" },
  { id:6, cat:1, name:"Zluri", type:"AI-Native", status:"Private", ticker:"Private", hq:"San Francisco, CA", founded:2020, funding:33, valuation:107, employees:325, arr:15, investors:"Lightspeed, Endiya, MassMutual", agentic:true, desc:"AI-native SaaS management platform with deep identity and access integration across 800+ apps", products:"Zluri SMP, Access Reviews, App Catalog, AI Workflows", capabilities:"SaaS discovery via SSO/browser/finance; access reviews; license optimization; AI-powered workflows" },
  { id:7, cat:1, name:"Torii", type:"AI-Native", status:"Private", ticker:"Private", hq:"New York, NY", founded:2017, funding:65, valuation:600, employees:130, arr:25, investors:"Tiger Global, Wing VC, Global Founders Capital", agentic:true, desc:"SaaS management platform with automated discovery and employee app lifecycle workflows", products:"Torii Platform, App Discovery, Employee Offboarding Automation", capabilities:"Automated SaaS discovery; employee provisioning/deprovisioning; spend optimization; Slack/Teams integration" },
  { id:8, cat:1, name:"Faddom", type:"AI-Native", status:"Private", ticker:"Private", hq:"Tel Aviv, Israel", founded:2018, funding:18, valuation:null, employees:71, arr:null, investors:"Viola Group, NFX, Granot", agentic:false, desc:"Agentless application dependency mapping using network traffic analysis — no agents required", products:"Faddom Platform, Dependency Discovery, Migration Planning", capabilities:"100% agentless dependency mapping; hybrid cloud discovery; migration planning; CMDB population" },
  // Cat 2
  { id:9, cat:2, name:"LeanIX (SAP)", type:"Legacy", status:"Acquired", ticker:"Acquired", hq:"Bonn, Germany", founded:2012, funding:210, valuation:null, employees:700, arr:80, investors:"SAP (acquirer); Goldman, Insight Partners", agentic:true, acq_price:1200, acquirer:"SAP", desc:"EA management platform acquired by SAP 2023; market leader in EA/APM for large enterprises", products:"LeanIX EAM, SaaS Management, Cloud Transformation, Value Stream Management", capabilities:"Application portfolio management; business capability mapping; cloud transformation planning" },
  { id:10, cat:2, name:"Ardoq", type:"Legacy", status:"Private", ticker:"Private", hq:"Oslo, Norway", founded:2013, funding:105, valuation:null, employees:200, arr:30, investors:"One Peak, Nysnø, Viking Venture", agentic:true, desc:"Dynamic EA and business transformation platform with a data-driven, collaborative approach", products:"Ardoq Platform, Surveys, Broadcasts, Dashboards", capabilities:"Application landscape mapping; stakeholder surveys; impact analysis; business transformation planning" },
  { id:11, cat:2, name:"Eraser.io", type:"AI-Native", status:"Private", ticker:"Private", hq:"San Francisco, CA", founded:2021, funding:10, valuation:null, employees:20, arr:null, investors:"Y Combinator, General Catalyst", agentic:true, desc:"AI-native technical diagramming generating architecture diagrams from code and text prompts", products:"Eraser Diagram, Eraser Docs, AI Diagram Generator", capabilities:"AI-generated architecture diagrams; code-to-diagram; cloud architecture visualization" },
  { id:12, cat:2, name:"Miro AI", type:"AI-Native", status:"Private", ticker:"Private", hq:"San Francisco, CA", founded:2011, funding:476, valuation:17500, employees:2000, arr:300, investors:"Iconiq, Accel, Sequoia", agentic:true, desc:"Visual collaboration platform with AI-native diagramming and architecture planning features", products:"Miro Board, Miro AI, TalkTrack, Smart Diagramming", capabilities:"AI-assisted diagramming; real-time collaboration; smart templates; enterprise whiteboarding" },
  // Cat 3
  { id:13, cat:3, name:"ServiceNow APM", type:"Legacy", status:"Division", ticker:"NYSE: NOW", hq:"Santa Clara, CA", founded:2003, funding:null, valuation:null, employees:22700, arr:10550, investors:"Public; institutional", agentic:true, desc:"APM module within ServiceNow platform; tightly integrated with CMDB and ITSM", products:"ServiceNow APM, Now Assist for APM, Service Graph Connector", capabilities:"App rationalization workflows; CMDB-linked health scoring; lifecycle management; AI-powered portfolio insights" },
  { id:14, cat:3, name:"Planview", type:"Legacy", status:"Private", ticker:"Private", hq:"Austin, TX", founded:1989, funding:1700, valuation:null, employees:1400, arr:250, investors:"TA Associates, Thoma Bravo", agentic:true, desc:"Portfolio and work management platform for enterprise PMO, product teams, and IT governance", products:"Planview Enterprise One, Planview Portfolios, Planview Viz", capabilities:"Project portfolio management; capacity planning; OKR alignment; value stream management; agile planning" },
  { id:15, cat:3, name:"Apptio (IBM)", type:"Legacy", status:"Acquired", ticker:"Acquired", hq:"Bellevue, WA", founded:2007, funding:null, valuation:null, employees:1200, arr:250, investors:"IBM (acquirer); Vista Equity", agentic:true, acq_price:4600, acquirer:"IBM", desc:"Technology business management platform; market leader in IT financial management and cost transparency", products:"Apptio Cloudability, Apptio TBM, Apptio Targetprocess", capabilities:"IT cost allocation; TBM taxonomy; cloud FinOps; run/grow/transform analysis; business unit chargeback" },
  // Cat 4
  { id:16, cat:4, name:"Nexthink", type:"Legacy", status:"Private", ticker:"Private", hq:"Boston, MA", founded:2004, funding:740, valuation:5000, employees:1800, arr:250, investors:"Partners Group, Permira", agentic:true, desc:"Digital employee experience platform providing real-time visibility into how employees experience IT", products:"Nexthink Infinity, DEX Score, Nexthink Amplify (AI), Employee Sentiment", capabilities:"DEX scoring; real-time endpoint telemetry; proactive remediation; sentiment measurement; M365 analytics" },
  { id:17, cat:4, name:"Productiv", type:"AI-Native", status:"Private", ticker:"Private", hq:"Palo Alto, CA", founded:2018, funding:54, valuation:null, employees:150, arr:20, investors:"Norwest VP, Okta Ventures, LinkedIn", agentic:true, desc:"AI-native SaaS engagement analytics providing feature-level usage intelligence for IT and finance", products:"Productiv Platform, Engagement Score, App Catalog Intelligence", capabilities:"Feature-level SaaS usage; engagement scoring; license rightsizing; shadow IT; renewal intelligence" },
  { id:18, cat:4, name:"Microsoft Copilot Analytics", type:"AI-Native", status:"Division", ticker:"NASDAQ: MSFT", hq:"Redmond, WA", founded:1975, funding:null, valuation:null, employees:220000, arr:null, investors:"Public; institutional", agentic:true, desc:"Microsoft's native analytics suite for measuring Microsoft 365 and Copilot adoption across the enterprise", products:"M365 Admin Center Analytics, Copilot Dashboard, Viva Insights", capabilities:"Microsoft 365 app usage; Copilot adoption measurement; employee wellbeing metrics; Teams/Outlook analytics" },
  // Cat 5
  { id:19, cat:5, name:"Zylo", type:"AI-Native", status:"Private", ticker:"Private", hq:"Indianapolis, IN", founded:2016, funding:67, valuation:null, employees:160, arr:30, investors:"Bessemer, Menlo Ventures, High Alpha", agentic:true, desc:"AI-native SaaS management with the industry's largest SaaS benchmark dataset (5,000+ companies)", products:"Zylo SMP, SaaS Benchmarks, License Reclamation, Renewal Intelligence", capabilities:"SaaS discovery via SSO/finance; benchmark database; license reclamation; renewal forecasting" },
  { id:20, cat:5, name:"BetterCloud", type:"AI-Native", status:"Private", ticker:"Private", hq:"New York, NY", founded:2011, funding:187, valuation:210, employees:400, arr:67, investors:"Warburg Pincus, Bain Capital Ventures", agentic:true, desc:"SaaS operations and management focused on IT workflow automation and security for SaaS apps", products:"BetterCloud Platform, SaaS Security Posture, Automated Workflows", capabilities:"SaaS app lifecycle automation; shadow IT detection; data security; offboarding automation; policy enforcement" },
  { id:21, cat:5, name:"Turbonomic (IBM)", type:"Legacy", status:"Acquired", ticker:"Acquired", hq:"Boston, MA", founded:2009, funding:null, valuation:null, employees:700, arr:150, investors:"IBM (acquirer); Bain Capital Ventures", agentic:true, acq_price:2000, acquirer:"IBM", desc:"Application resource management using AI to continuously optimize cloud and on-prem workloads", products:"IBM Turbonomic, ARM Platform, Kubernetes Cost Optimization", capabilities:"AI-driven workload optimization; cloud cost rightsizing; Kubernetes resource management; app performance assurance" },
  { id:22, cat:5, name:"Finout", type:"AI-Native", status:"Private", ticker:"Private", hq:"Tel Aviv, Israel", founded:2021, funding:32, valuation:null, employees:80, arr:10, investors:"Team8, Insight Partners", agentic:true, desc:"AI-native cloud FinOps providing spend visibility and optimization across multi-cloud environments", products:"Finout Platform, MegaBill, Virtual Tags, Cost Allocation", capabilities:"Multi-cloud cost aggregation; virtual tagging; Kubernetes cost; unit economics; AI-powered anomaly detection" },
  // Cat 6
  { id:23, cat:6, name:"ServiceNow CMDB", type:"Legacy", status:"Division", ticker:"NYSE: NOW", hq:"Santa Clara, CA", founded:2003, funding:null, valuation:null, employees:22700, arr:10550, investors:"Public; institutional", agentic:true, desc:"Industry-leading CMDB within ServiceNow; foundation for all ITSM, ITOM, and APM workflows", products:"ServiceNow CMDB, Service Graph, Discovery, CSDM", capabilities:"CI lifecycle management; relationship mapping; change impact analysis; AI-powered reconciliation; CSDM framework" },
  { id:24, cat:6, name:"BMC Helix CMDB", type:"Legacy", status:"Private", ticker:"Private", hq:"Houston, TX", founded:1981, funding:2900, valuation:null, employees:6000, arr:1000, investors:"KKR, Bain Capital", agentic:true, desc:"Enterprise CMDB within BMC Helix; strong in mainframe and hybrid infrastructure environments", products:"BMC Helix CMDB, BMC Helix Discovery, Atrium CMDB", capabilities:"Multi-source CMDB federation; mainframe CI tracking; auto-discovery reconciliation; change impact analysis" },
  { id:25, cat:6, name:"Device42", type:"Legacy", status:"Acquired", ticker:"Acquired", hq:"New Haven, CT", founded:2011, funding:55, valuation:null, employees:150, arr:null, investors:"Freshworks (acquirer)", agentic:true, acq_price:230, acquirer:"Freshworks", desc:"IT infrastructure and CMDB discovery acquired by Freshworks; strong in data center visibility", products:"Device42 CMDB, Auto-Discovery, Application Dependency Mapping", capabilities:"Agentless discovery; data center mapping; application dependency; cloud migration planning; CMDB population" },
  // Cat 7
  { id:26, cat:7, name:"Gartner", type:"Analyst", status:"Public", ticker:"NYSE: IT", hq:"Stamford, CT", founded:1979, funding:null, valuation:null, employees:16000, arr:6260, investors:"Public; institutional", agentic:false, desc:"World's leading IT research and advisory firm; Magic Quadrant and Hype Cycle are industry benchmarks", products:"Magic Quadrant, Hype Cycle, Peer Insights, Gartner Conferences", capabilities:"Analyst research; vendor evaluation; IT spend benchmarks; CIO advisory; Peer Insights review platform" },
  { id:27, cat:7, name:"HG Insights", type:"Legacy", status:"Private", ticker:"Private", hq:"Santa Barbara, CA", founded:2010, funding:435, valuation:null, employees:600, arr:150, investors:"TA Associates; acquired TrustRadius 2025", agentic:true, desc:"Technology intelligence with the world's largest dataset of enterprise software installs (100M+ data points)", products:"HG Platform, Tech Intelligence, TechBudget, TrustRadius (acquired)", capabilities:"Enterprise software install data; technology spend intelligence; lead generation for tech vendors; competitive analysis" },
  { id:28, cat:7, name:"Info-Tech Research Group", type:"Analyst", status:"Private", ticker:"Private", hq:"London, UK / Toronto", founded:1997, funding:null, valuation:null, employees:500, arr:null, investors:"Bootstrapped", agentic:false, desc:"IT research focused on practical guidance for CIOs and IT directors; strong mid-market focus", products:"SoftwareReviews, Blueprint, IT Cost Optimization, Research Portal", capabilities:"IT vendor peer reviews (SoftwareReviews); IT decision templates; benchmarks; CIO peer community; hands-on playbooks" },
  // Cat 8
  { id:29, cat:8, name:"Loopio", type:"Legacy", status:"Private", ticker:"Private", hq:"Toronto, Canada", founded:2014, funding:209, valuation:null, employees:350, arr:49, investors:"Sumeru Equity Partners, OpenView", agentic:false, desc:"RFP response management automating content library management and collaborative proposal creation", products:"Loopio Platform, Library Management, Magic (AI assist)", capabilities:"RFP/RFI response automation; content library; AI-assisted answer suggestions; collaboration workflows" },
  { id:30, cat:8, name:"Vendr (Selection)", type:"AI-Native", status:"Private", ticker:"Private", hq:"Boston, MA", founded:2019, funding:200, valuation:null, employees:350, arr:40, investors:"Craft Ventures, SoftBank Vision Fund 2", agentic:true, desc:"AI-native SaaS buying platform managing $5B+ in software spend; combines selection with procurement execution", products:"Vendr Platform, Vendr Intelligence, Benchmarks", capabilities:"Software vendor selection; price benchmarking; managed procurement; negotiation support; renewal management" },
  // Cat 9
  { id:31, cat:9, name:"Icertis", type:"Legacy", status:"Private", ticker:"Private", hq:"Bellevue, WA", founded:2009, funding:520, valuation:5000, employees:2000, arr:250, investors:"B Capital, SoftBank, PSP Investments", agentic:true, desc:"Enterprise CLM processing $1T+ in contract value globally; market leader in enterprise CLM", products:"Icertis Contract Intelligence (ICI), AI Contract Analytics, CLM", capabilities:"CLM; AI contract extraction; obligation tracking; compliance management; SAP/Salesforce/ServiceNow integration" },
  { id:32, cat:9, name:"Coupa Software", type:"Legacy", status:"Private", ticker:"Private (delisted)", hq:"San Mateo, CA", founded:2006, funding:null, valuation:null, employees:3000, arr:900, investors:"Thoma Bravo, ADIA; was NASDAQ: COUP", agentic:false, acq_price:8000, acquirer:"Thoma Bravo", desc:"Comprehensive business spend management covering procurement, invoicing, and contracts", products:"Coupa BSM Platform, Coupa Pay, Coupa Contracts, Coupa AI", capabilities:"Business spend management; e-procurement; supplier management; contract lifecycle; invoice automation" },
  { id:33, cat:9, name:"Vendr", type:"AI-Native", status:"Private", ticker:"Private", hq:"Boston, MA", founded:2019, funding:200, valuation:null, employees:350, arr:40, investors:"Craft Ventures, SoftBank Vision Fund 2", agentic:true, desc:"AI-native SaaS buying and renewal platform managing $5B+ in software spend with guaranteed savings", products:"Vendr Platform, Vendr Intelligence, Vendr Benchmarks", capabilities:"Managed software renewals; guaranteed savings; price benchmarking; procurement automation; renewal calendar" },
  { id:34, cat:9, name:"Tropic", type:"AI-Native", status:"Private", ticker:"Private", hq:"New York, NY", founded:2019, funding:65, valuation:null, employees:150, arr:20, investors:"Insight Partners, Canaan, Founder Collective", agentic:true, desc:"AI-native procurement intelligence delivering guaranteed savings on software contracts", products:"Tropic Platform, Spend Analytics, Procurement Automation, Contract Intelligence", capabilities:"SaaS spend analytics; vendor negotiation; contract management; procurement workflow; savings guarantees" },
  { id:35, cat:9, name:"Pactum AI", type:"AI-Native", status:"Private", ticker:"Private", hq:"Palo Alto, CA", founded:2019, funding:27, valuation:null, employees:70, arr:null, investors:"Atomico, Salesforce Ventures", agentic:true, desc:"Autonomous AI negotiation platform that negotiates contracts with suppliers on behalf of enterprises", products:"Pactum Autonomous Negotiation, Supplier Collaboration Platform", capabilities:"AI-autonomous contract negotiation; supplier collaboration; term optimization; Walmart/Maersk case studies" },
  { id:36, cat:9, name:"Vertice", type:"AI-Native", status:"Private", ticker:"Private", hq:"London, UK", founded:2021, funding:100, valuation:null, employees:200, arr:20, investors:"83North, Bessemer, Lakestar", agentic:true, desc:"AI-native SaaS and cloud procurement combining buying intelligence with contract management", products:"Vertice Platform, SaaS Purchasing, Cloud Purchasing, Benchmarks", capabilities:"SaaS and cloud procurement; price benchmarking; negotiation service; contract repository; renewal tracking" },
];

// Capability scores - 45 capabilities across 9 categories
const CAPABILITIES = [
  // Cat 1
  { cat:1, name:"Agentless Network Scanning", scores:{"ServiceNow":85,"BMC Helix":80,"Flexera / Snow":78,"Dynatrace":90,"Lansweeper":96,"LeanIX (SAP)":15,"Ardoq":10,"Planview":10,"Apptio (IBM)":20,"Nexthink":60,"Gartner":0,"Info-Tech Research Group":0,"HG Insights":0,"Zluri":55,"Torii":50,"Zylo":40,"Productiv":35,"BetterCloud":50,"Axonius":95,"Faddom":90,"Vendr":20,"Tropic":15,"Vertice":15,"Pactum AI":0,"Turbonomic (IBM)":40} },
  { cat:1, name:"SaaS / API-Based Detection", scores:{"ServiceNow":75,"BMC Helix":50,"Flexera / Snow":80,"Dynatrace":55,"Lansweeper":60,"LeanIX (SAP)":45,"Ardoq":35,"Planview":30,"Apptio (IBM)":60,"Nexthink":65,"Gartner":0,"Info-Tech Research Group":0,"HG Insights":0,"Zluri":95,"Torii":90,"Zylo":90,"Productiv":88,"BetterCloud":85,"Axonius":75,"Faddom":40,"Vendr":70,"Tropic":65,"Vertice":65,"Pactum AI":20,"Turbonomic (IBM)":30} },
  { cat:1, name:"Shadow IT Identification", scores:{"ServiceNow":70,"BMC Helix":60,"Flexera / Snow":75,"Dynatrace":65,"Lansweeper":65,"LeanIX (SAP)":40,"Ardoq":30,"Planview":25,"Apptio (IBM)":55,"Nexthink":70,"Gartner":0,"Info-Tech Research Group":0,"HG Insights":0,"Zluri":90,"Torii":85,"Zylo":85,"Productiv":80,"BetterCloud":82,"Axonius":85,"Faddom":45,"Vendr":60,"Tropic":55,"Vertice":55,"Pactum AI":10,"Turbonomic (IBM)":20} },
  { cat:1, name:"License Entitlement Tracking", scores:{"ServiceNow":80,"BMC Helix":75,"Flexera / Snow":95,"Dynatrace":40,"Lansweeper":80,"LeanIX (SAP)":35,"Ardoq":25,"Planview":55,"Apptio (IBM)":70,"Nexthink":50,"Gartner":0,"Info-Tech Research Group":0,"HG Insights":0,"Zluri":85,"Torii":80,"Zylo":90,"Productiv":75,"BetterCloud":80,"Axonius":55,"Faddom":30,"Vendr":70,"Tropic":65,"Vertice":65,"Pactum AI":15,"Turbonomic (IBM)":35} },
  { cat:1, name:"Multi-Cloud Asset Discovery", scores:{"ServiceNow":82,"BMC Helix":70,"Flexera / Snow":85,"Dynatrace":88,"Lansweeper":65,"LeanIX (SAP)":40,"Ardoq":35,"Planview":30,"Apptio (IBM)":65,"Nexthink":55,"Gartner":0,"Info-Tech Research Group":0,"HG Insights":0,"Zluri":70,"Torii":65,"Zylo":60,"Productiv":50,"BetterCloud":60,"Axonius":80,"Faddom":75,"Vendr":25,"Tropic":20,"Vertice":20,"Pactum AI":10,"Turbonomic (IBM)":85} },
  { cat:1, name:"Audit Defense & Compliance", scores:{"ServiceNow":75,"BMC Helix":70,"Flexera / Snow":92,"Dynatrace":35,"Lansweeper":70,"LeanIX (SAP)":40,"Ardoq":30,"Planview":45,"Apptio (IBM)":65,"Nexthink":40,"Gartner":0,"Info-Tech Research Group":0,"HG Insights":0,"Zluri":70,"Torii":60,"Zylo":65,"Productiv":55,"BetterCloud":65,"Axonius":60,"Faddom":25,"Vendr":50,"Tropic":45,"Vertice":45,"Pactum AI":20,"Turbonomic (IBM)":30} },
  // Cat 2
  { cat:2, name:"Application Dependency Mapping", scores:{"ServiceNow":80,"BMC Helix":75,"Flexera / Snow":65,"Dynatrace":92,"Lansweeper":60,"LeanIX (SAP)":85,"Ardoq":88,"Planview":65,"Apptio (IBM)":55,"Nexthink":55,"Gartner":0,"Info-Tech Research Group":0,"HG Insights":0,"Zluri":40,"Torii":35,"Zylo":30,"Productiv":30,"BetterCloud":35,"Axonius":80,"Faddom":95,"Vendr":15,"Tropic":10,"Vertice":10,"Pactum AI":10,"Turbonomic (IBM)":72} },
  { cat:2, name:"Business Capability Heatmapping", scores:{"ServiceNow":70,"BMC Helix":40,"Flexera / Snow":55,"Dynatrace":30,"Lansweeper":20,"LeanIX (SAP)":96,"Ardoq":90,"Planview":80,"Apptio (IBM)":75,"Nexthink":25,"Gartner":0,"Info-Tech Research Group":0,"HG Insights":0,"Zluri":35,"Torii":30,"Zylo":30,"Productiv":25,"BetterCloud":30,"Axonius":30,"Faddom":30,"Vendr":15,"Tropic":10,"Vertice":10,"Pactum AI":10,"Turbonomic (IBM)":45} },
  { cat:2, name:"EA Framework (TOGAF/ArchiMate)", scores:{"ServiceNow":50,"BMC Helix":35,"Flexera / Snow":30,"Dynatrace":20,"Lansweeper":15,"LeanIX (SAP)":90,"Ardoq":85,"Planview":70,"Apptio (IBM)":40,"Nexthink":15,"Gartner":0,"Info-Tech Research Group":0,"HG Insights":0,"Zluri":15,"Torii":10,"Zylo":10,"Productiv":10,"BetterCloud":10,"Axonius":15,"Faddom":20,"Vendr":10,"Tropic":10,"Vertice":10,"Pactum AI":5,"Turbonomic (IBM)":20} },
  { cat:2, name:"Real-Time Auto Topology", scores:{"ServiceNow":78,"BMC Helix":72,"Flexera / Snow":60,"Dynatrace":95,"Lansweeper":65,"LeanIX (SAP)":70,"Ardoq":65,"Planview":45,"Apptio (IBM)":40,"Nexthink":65,"Gartner":0,"Info-Tech Research Group":0,"HG Insights":0,"Zluri":50,"Torii":45,"Zylo":40,"Productiv":45,"BetterCloud":50,"Axonius":75,"Faddom":88,"Vendr":15,"Tropic":10,"Vertice":10,"Pactum AI":10,"Turbonomic (IBM)":80} },
  { cat:2, name:"Migration Planning Visualization", scores:{"ServiceNow":70,"BMC Helix":55,"Flexera / Snow":65,"Dynatrace":60,"Lansweeper":45,"LeanIX (SAP)":88,"Ardoq":82,"Planview":78,"Apptio (IBM)":65,"Nexthink":30,"Gartner":0,"Info-Tech Research Group":0,"HG Insights":0,"Zluri":35,"Torii":30,"Zylo":25,"Productiv":25,"BetterCloud":30,"Axonius":40,"Faddom":70,"Vendr":15,"Tropic":10,"Vertice":10,"Pactum AI":10,"Turbonomic (IBM)":55} },
  // Cat 3
  { cat:3, name:"Application Health Scoring", scores:{"ServiceNow":80,"BMC Helix":60,"Flexera / Snow":70,"Dynatrace":65,"Lansweeper":50,"LeanIX (SAP)":85,"Ardoq":78,"Planview":82,"Apptio (IBM)":78,"Nexthink":70,"Gartner":0,"Info-Tech Research Group":0,"HG Insights":0,"Zluri":72,"Torii":65,"Zylo":72,"Productiv":68,"BetterCloud":62,"Axonius":45,"Faddom":35,"Vendr":40,"Tropic":35,"Vertice":35,"Pactum AI":15,"Turbonomic (IBM)":55} },
  { cat:3, name:"Lifecycle Stage Workflows", scores:{"ServiceNow":88,"BMC Helix":65,"Flexera / Snow":72,"Dynatrace":40,"Lansweeper":55,"LeanIX (SAP)":90,"Ardoq":80,"Planview":85,"Apptio (IBM)":75,"Nexthink":40,"Gartner":0,"Info-Tech Research Group":0,"HG Insights":0,"Zluri":75,"Torii":70,"Zylo":68,"Productiv":65,"BetterCloud":65,"Axonius":40,"Faddom":30,"Vendr":50,"Tropic":45,"Vertice":45,"Pactum AI":25,"Turbonomic (IBM)":35} },
  { cat:3, name:"Overlap & Redundancy Detection", scores:{"ServiceNow":72,"BMC Helix":55,"Flexera / Snow":75,"Dynatrace":35,"Lansweeper":55,"LeanIX (SAP)":85,"Ardoq":80,"Planview":78,"Apptio (IBM)":80,"Nexthink":50,"Gartner":0,"Info-Tech Research Group":0,"HG Insights":0,"Zluri":80,"Torii":75,"Zylo":80,"Productiv":78,"BetterCloud":70,"Axonius":45,"Faddom":40,"Vendr":50,"Tropic":40,"Vertice":40,"Pactum AI":20,"Turbonomic (IBM)":60} },
  { cat:3, name:"Owner Assignment & RACI", scores:{"ServiceNow":86,"BMC Helix":60,"Flexera / Snow":65,"Dynatrace":30,"Lansweeper":45,"LeanIX (SAP)":85,"Ardoq":80,"Planview":78,"Apptio (IBM)":70,"Nexthink":40,"Gartner":0,"Info-Tech Research Group":0,"HG Insights":0,"Zluri":70,"Torii":65,"Zylo":65,"Productiv":60,"BetterCloud":62,"Axonius":40,"Faddom":30,"Vendr":45,"Tropic":40,"Vertice":40,"Pactum AI":20,"Turbonomic (IBM)":25} },
  { cat:3, name:"Zombie App Detection & Retirement", scores:{"ServiceNow":78,"BMC Helix":60,"Flexera / Snow":75,"Dynatrace":55,"Lansweeper":65,"LeanIX (SAP)":80,"Ardoq":72,"Planview":75,"Apptio (IBM)":72,"Nexthink":75,"Gartner":0,"Info-Tech Research Group":0,"HG Insights":0,"Zluri":88,"Torii":82,"Zylo":85,"Productiv":82,"BetterCloud":78,"Axonius":45,"Faddom":35,"Vendr":55,"Tropic":45,"Vertice":45,"Pactum AI":20,"Turbonomic (IBM)":70} },
  // Cat 4
  { cat:4, name:"Feature-Level Adoption Analytics", scores:{"ServiceNow":55,"BMC Helix":30,"Flexera / Snow":45,"Dynatrace":70,"Lansweeper":35,"LeanIX (SAP)":35,"Ardoq":25,"Planview":40,"Apptio (IBM)":45,"Nexthink":80,"Gartner":0,"Info-Tech Research Group":0,"HG Insights":0,"Zluri":65,"Torii":60,"Zylo":70,"Productiv":92,"BetterCloud":62,"Axonius":30,"Faddom":15,"Vendr":35,"Tropic":30,"Vertice":30,"Pactum AI":10,"Turbonomic (IBM)":30} },
  { cat:4, name:"Digital Experience Scoring (DEX)", scores:{"ServiceNow":60,"BMC Helix":35,"Flexera / Snow":40,"Dynatrace":78,"Lansweeper":30,"LeanIX (SAP)":20,"Ardoq":15,"Planview":25,"Apptio (IBM)":35,"Nexthink":95,"Gartner":0,"Info-Tech Research Group":0,"HG Insights":0,"Zluri":55,"Torii":50,"Zylo":50,"Productiv":75,"BetterCloud":55,"Axonius":25,"Faddom":10,"Vendr":20,"Tropic":15,"Vertice":15,"Pactum AI":10,"Turbonomic (IBM)":35} },
  { cat:4, name:"Endpoint Performance Monitoring", scores:{"ServiceNow":55,"BMC Helix":50,"Flexera / Snow":40,"Dynatrace":88,"Lansweeper":55,"LeanIX (SAP)":15,"Ardoq":10,"Planview":15,"Apptio (IBM)":30,"Nexthink":90,"Gartner":0,"Info-Tech Research Group":0,"HG Insights":0,"Zluri":30,"Torii":25,"Zylo":25,"Productiv":40,"BetterCloud":30,"Axonius":40,"Faddom":20,"Vendr":10,"Tropic":10,"Vertice":10,"Pactum AI":10,"Turbonomic (IBM)":70} },
  { cat:4, name:"Employee Sentiment & NPS", scores:{"ServiceNow":60,"BMC Helix":25,"Flexera / Snow":30,"Dynatrace":35,"Lansweeper":15,"LeanIX (SAP)":20,"Ardoq":15,"Planview":30,"Apptio (IBM)":35,"Nexthink":88,"Gartner":0,"Info-Tech Research Group":0,"HG Insights":0,"Zluri":35,"Torii":30,"Zylo":35,"Productiv":55,"BetterCloud":30,"Axonius":20,"Faddom":10,"Vendr":20,"Tropic":15,"Vertice":15,"Pactum AI":10,"Turbonomic (IBM)":20} },
  { cat:4, name:"Proactive Issue Remediation", scores:{"ServiceNow":70,"BMC Helix":55,"Flexera / Snow":45,"Dynatrace":82,"Lansweeper":40,"LeanIX (SAP)":15,"Ardoq":10,"Planview":20,"Apptio (IBM)":30,"Nexthink":85,"Gartner":0,"Info-Tech Research Group":0,"HG Insights":0,"Zluri":40,"Torii":35,"Zylo":35,"Productiv":45,"BetterCloud":50,"Axonius":45,"Faddom":15,"Vendr":15,"Tropic":10,"Vertice":10,"Pactum AI":10,"Turbonomic (IBM)":80} },
  // Cat 5
  { cat:5, name:"Spend Analytics & ROI Modeling", scores:{"ServiceNow":70,"BMC Helix":55,"Flexera / Snow":80,"Dynatrace":35,"Lansweeper":45,"LeanIX (SAP)":65,"Ardoq":45,"Planview":85,"Apptio (IBM)":96,"Nexthink":55,"Gartner":0,"Info-Tech Research Group":0,"HG Insights":0,"Zluri":80,"Torii":75,"Zylo":90,"Productiv":82,"BetterCloud":75,"Axonius":30,"Faddom":20,"Vendr":85,"Tropic":82,"Vertice":82,"Pactum AI":40,"Turbonomic (IBM)":70} },
  { cat:5, name:"License Utilization & Right-Sizing", scores:{"ServiceNow":75,"BMC Helix":70,"Flexera / Snow":90,"Dynatrace":40,"Lansweeper":75,"LeanIX (SAP)":40,"Ardoq":30,"Planview":60,"Apptio (IBM)":80,"Nexthink":70,"Gartner":0,"Info-Tech Research Group":0,"HG Insights":0,"Zluri":92,"Torii":88,"Zylo":92,"Productiv":90,"BetterCloud":85,"Axonius":50,"Faddom":30,"Vendr":75,"Tropic":70,"Vertice":70,"Pactum AI":20,"Turbonomic (IBM)":65} },
  { cat:5, name:"Chargeback / Showback / TBM", scores:{"ServiceNow":75,"BMC Helix":55,"Flexera / Snow":65,"Dynatrace":40,"Lansweeper":30,"LeanIX (SAP)":60,"Ardoq":45,"Planview":80,"Apptio (IBM)":96,"Nexthink":50,"Gartner":0,"Info-Tech Research Group":0,"HG Insights":0,"Zluri":55,"Torii":45,"Zylo":62,"Productiv":55,"BetterCloud":50,"Axonius":25,"Faddom":15,"Vendr":40,"Tropic":35,"Vertice":35,"Pactum AI":20,"Turbonomic (IBM)":78} },
  { cat:5, name:"Price Benchmarking vs. Peers", scores:{"ServiceNow":30,"BMC Helix":20,"Flexera / Snow":55,"Dynatrace":15,"Lansweeper":20,"LeanIX (SAP)":25,"Ardoq":15,"Planview":35,"Apptio (IBM)":60,"Nexthink":20,"Gartner":85,"Info-Tech Research Group":75,"HG Insights":90,"Zluri":55,"Torii":50,"Zylo":68,"Productiv":50,"BetterCloud":45,"Axonius":15,"Faddom":10,"Vendr":92,"Tropic":90,"Vertice":90,"Pactum AI":65,"Turbonomic (IBM)":30} },
  { cat:5, name:"Vendor Consolidation Analysis", scores:{"ServiceNow":65,"BMC Helix":50,"Flexera / Snow":75,"Dynatrace":30,"Lansweeper":50,"LeanIX (SAP)":82,"Ardoq":78,"Planview":80,"Apptio (IBM)":82,"Nexthink":45,"Gartner":72,"Info-Tech Research Group":65,"HG Insights":65,"Zluri":72,"Torii":65,"Zylo":70,"Productiv":65,"BetterCloud":60,"Axonius":40,"Faddom":30,"Vendr":65,"Tropic":60,"Vertice":60,"Pactum AI":35,"Turbonomic (IBM)":65} },
  // Cat 6
  { cat:6, name:"CMDB Auto-Population & Accuracy", scores:{"ServiceNow":95,"BMC Helix":90,"Flexera / Snow":65,"Dynatrace":80,"Lansweeper":75,"LeanIX (SAP)":50,"Ardoq":40,"Planview":35,"Apptio (IBM)":45,"Nexthink":60,"Gartner":0,"Info-Tech Research Group":0,"HG Insights":0,"Zluri":40,"Torii":35,"Zylo":35,"Productiv":30,"BetterCloud":40,"Axonius":80,"Faddom":85,"Vendr":15,"Tropic":10,"Vertice":10,"Pactum AI":10,"Turbonomic (IBM)":70} },
  { cat:6, name:"CI Relationship Mapping", scores:{"ServiceNow":92,"BMC Helix":88,"Flexera / Snow":60,"Dynatrace":90,"Lansweeper":65,"LeanIX (SAP)":72,"Ardoq":70,"Planview":55,"Apptio (IBM)":55,"Nexthink":65,"Gartner":0,"Info-Tech Research Group":0,"HG Insights":0,"Zluri":40,"Torii":35,"Zylo":30,"Productiv":30,"BetterCloud":40,"Axonius":78,"Faddom":92,"Vendr":15,"Tropic":10,"Vertice":10,"Pactum AI":10,"Turbonomic (IBM)":75} },
  { cat:6, name:"Change Impact Analysis", scores:{"ServiceNow":90,"BMC Helix":85,"Flexera / Snow":50,"Dynatrace":82,"Lansweeper":50,"LeanIX (SAP)":70,"Ardoq":65,"Planview":62,"Apptio (IBM)":55,"Nexthink":60,"Gartner":0,"Info-Tech Research Group":0,"HG Insights":0,"Zluri":30,"Torii":25,"Zylo":25,"Productiv":25,"BetterCloud":30,"Axonius":60,"Faddom":75,"Vendr":10,"Tropic":10,"Vertice":10,"Pactum AI":10,"Turbonomic (IBM)":70} },
  { cat:6, name:"Incident Correlation & Root Cause", scores:{"ServiceNow":88,"BMC Helix":80,"Flexera / Snow":40,"Dynatrace":92,"Lansweeper":40,"LeanIX (SAP)":35,"Ardoq":30,"Planview":30,"Apptio (IBM)":40,"Nexthink":82,"Gartner":0,"Info-Tech Research Group":0,"HG Insights":0,"Zluri":25,"Torii":20,"Zylo":20,"Productiv":25,"BetterCloud":25,"Axonius":55,"Faddom":50,"Vendr":10,"Tropic":10,"Vertice":10,"Pactum AI":10,"Turbonomic (IBM)":75} },
  { cat:6, name:"Configuration Drift Detection", scores:{"ServiceNow":85,"BMC Helix":82,"Flexera / Snow":65,"Dynatrace":80,"Lansweeper":70,"LeanIX (SAP)":30,"Ardoq":25,"Planview":25,"Apptio (IBM)":35,"Nexthink":70,"Gartner":0,"Info-Tech Research Group":0,"HG Insights":0,"Zluri":40,"Torii":35,"Zylo":30,"Productiv":30,"BetterCloud":50,"Axonius":72,"Faddom":60,"Vendr":15,"Tropic":10,"Vertice":10,"Pactum AI":10,"Turbonomic (IBM)":65} },
  // Cat 7
  { cat:7, name:"IT Spend Benchmarks", scores:{"ServiceNow":35,"BMC Helix":25,"Flexera / Snow":55,"Dynatrace":20,"Lansweeper":20,"LeanIX (SAP)":30,"Ardoq":20,"Planview":35,"Apptio (IBM)":65,"Nexthink":25,"Gartner":88,"Info-Tech Research Group":80,"HG Insights":85,"Zluri":55,"Torii":50,"Zylo":68,"Productiv":50,"BetterCloud":45,"Axonius":20,"Faddom":10,"Vendr":88,"Tropic":85,"Vertice":85,"Pactum AI":45,"Turbonomic (IBM)":30} },
  { cat:7, name:"Analyst Positioning Coverage", scores:{"ServiceNow":85,"BMC Helix":75,"Flexera / Snow":78,"Dynatrace":85,"Lansweeper":60,"LeanIX (SAP)":82,"Ardoq":70,"Planview":78,"Apptio (IBM)":80,"Nexthink":72,"Gartner":96,"Info-Tech Research Group":75,"HG Insights":70,"Zluri":60,"Torii":55,"Zylo":58,"Productiv":55,"BetterCloud":55,"Axonius":65,"Faddom":45,"Vendr":60,"Tropic":55,"Vertice":55,"Pactum AI":40,"Turbonomic (IBM)":70} },
  { cat:7, name:"Peer Group Comparison Reports", scores:{"ServiceNow":40,"BMC Helix":30,"Flexera / Snow":50,"Dynatrace":30,"Lansweeper":25,"LeanIX (SAP)":45,"Ardoq":35,"Planview":45,"Apptio (IBM)":65,"Nexthink":35,"Gartner":88,"Info-Tech Research Group":78,"HG Insights":82,"Zluri":50,"Torii":45,"Zylo":65,"Productiv":50,"BetterCloud":40,"Axonius":25,"Faddom":10,"Vendr":85,"Tropic":80,"Vertice":80,"Pactum AI":40,"Turbonomic (IBM)":30} },
  { cat:7, name:"Technology Install Intelligence", scores:{"ServiceNow":35,"BMC Helix":25,"Flexera / Snow":55,"Dynatrace":30,"Lansweeper":50,"LeanIX (SAP)":25,"Ardoq":20,"Planview":25,"Apptio (IBM)":40,"Nexthink":30,"Gartner":78,"Info-Tech Research Group":65,"HG Insights":95,"Zluri":40,"Torii":35,"Zylo":45,"Productiv":40,"BetterCloud":35,"Axonius":55,"Faddom":25,"Vendr":55,"Tropic":50,"Vertice":50,"Pactum AI":30,"Turbonomic (IBM)":20} },
  // Cat 8
  { cat:8, name:"RFP Creation & Management", scores:{"ServiceNow":55,"BMC Helix":30,"Flexera / Snow":40,"Dynatrace":25,"Lansweeper":20,"LeanIX (SAP)":30,"Ardoq":25,"Planview":50,"Apptio (IBM)":45,"Nexthink":20,"Gartner":80,"Info-Tech Research Group":72,"HG Insights":55,"Zluri":40,"Torii":35,"Zylo":35,"Productiv":35,"BetterCloud":35,"Axonius":25,"Faddom":15,"Vendr":72,"Tropic":65,"Vertice":60,"Pactum AI":60,"Turbonomic (IBM)":20} },
  { cat:8, name:"Peer Review Aggregation", scores:{"ServiceNow":35,"BMC Helix":25,"Flexera / Snow":35,"Dynatrace":35,"Lansweeper":30,"LeanIX (SAP)":35,"Ardoq":30,"Planview":35,"Apptio (IBM)":35,"Nexthink":30,"Gartner":90,"Info-Tech Research Group":88,"HG Insights":85,"Zluri":40,"Torii":35,"Zylo":40,"Productiv":35,"BetterCloud":35,"Axonius":35,"Faddom":20,"Vendr":55,"Tropic":45,"Vertice":45,"Pactum AI":30,"Turbonomic (IBM)":25} },
  { cat:8, name:"AI-Powered Vendor Matching", scores:{"ServiceNow":50,"BMC Helix":25,"Flexera / Snow":40,"Dynatrace":30,"Lansweeper":20,"LeanIX (SAP)":35,"Ardoq":30,"Planview":40,"Apptio (IBM)":40,"Nexthink":25,"Gartner":65,"Info-Tech Research Group":62,"HG Insights":72,"Zluri":55,"Torii":48,"Zylo":50,"Productiv":48,"BetterCloud":45,"Axonius":35,"Faddom":20,"Vendr":78,"Tropic":68,"Vertice":65,"Pactum AI":55,"Turbonomic (IBM)":25} },
  { cat:8, name:"Vendor Scoring Matrices", scores:{"ServiceNow":60,"BMC Helix":35,"Flexera / Snow":55,"Dynatrace":35,"Lansweeper":30,"LeanIX (SAP)":55,"Ardoq":50,"Planview":60,"Apptio (IBM)":62,"Nexthink":30,"Gartner":88,"Info-Tech Research Group":85,"HG Insights":75,"Zluri":48,"Torii":42,"Zylo":48,"Productiv":45,"BetterCloud":42,"Axonius":35,"Faddom":20,"Vendr":75,"Tropic":68,"Vertice":65,"Pactum AI":60,"Turbonomic (IBM)":25} },
  // Cat 9
  { cat:9, name:"Renewal Calendar & Alerts", scores:{"ServiceNow":75,"BMC Helix":55,"Flexera / Snow":70,"Dynatrace":30,"Lansweeper":40,"LeanIX (SAP)":45,"Ardoq":35,"Planview":55,"Apptio (IBM)":65,"Nexthink":30,"Gartner":0,"Info-Tech Research Group":0,"HG Insights":0,"Zluri":85,"Torii":80,"Zylo":82,"Productiv":62,"BetterCloud":70,"Axonius":35,"Faddom":20,"Vendr":92,"Tropic":88,"Vertice":88,"Pactum AI":65,"Turbonomic (IBM)":20} },
  { cat:9, name:"Negotiation Playbooks & Benchmarks", scores:{"ServiceNow":30,"BMC Helix":20,"Flexera / Snow":55,"Dynatrace":15,"Lansweeper":15,"LeanIX (SAP)":20,"Ardoq":15,"Planview":30,"Apptio (IBM)":50,"Nexthink":15,"Gartner":78,"Info-Tech Research Group":70,"HG Insights":80,"Zluri":60,"Torii":55,"Zylo":58,"Productiv":45,"BetterCloud":45,"Axonius":10,"Faddom":10,"Vendr":95,"Tropic":92,"Vertice":92,"Pactum AI":90,"Turbonomic (IBM)":20} },
  { cat:9, name:"LLM Contract Clause Analysis", scores:{"ServiceNow":55,"BMC Helix":30,"Flexera / Snow":40,"Dynatrace":20,"Lansweeper":15,"LeanIX (SAP)":25,"Ardoq":20,"Planview":35,"Apptio (IBM)":45,"Nexthink":20,"Gartner":0,"Info-Tech Research Group":0,"HG Insights":30,"Zluri":60,"Torii":55,"Zylo":50,"Productiv":45,"BetterCloud":50,"Axonius":20,"Faddom":10,"Vendr":72,"Tropic":65,"Vertice":65,"Pactum AI":85,"Turbonomic (IBM)":20} },
  { cat:9, name:"Auto-Renewal Prevention", scores:{"ServiceNow":65,"BMC Helix":40,"Flexera / Snow":65,"Dynatrace":20,"Lansweeper":30,"LeanIX (SAP)":35,"Ardoq":25,"Planview":40,"Apptio (IBM)":55,"Nexthink":20,"Gartner":0,"Info-Tech Research Group":0,"HG Insights":0,"Zluri":85,"Torii":80,"Zylo":82,"Productiv":60,"BetterCloud":72,"Axonius":25,"Faddom":15,"Vendr":90,"Tropic":88,"Vertice":88,"Pactum AI":65,"Turbonomic (IBM)":15} },
  { cat:9, name:"Procurement Workflow Automation", scores:{"ServiceNow":80,"BMC Helix":50,"Flexera / Snow":55,"Dynatrace":20,"Lansweeper":25,"LeanIX (SAP)":35,"Ardoq":25,"Planview":55,"Apptio (IBM)":60,"Nexthink":20,"Gartner":0,"Info-Tech Research Group":0,"HG Insights":0,"Zluri":65,"Torii":58,"Zylo":55,"Productiv":48,"BetterCloud":55,"Axonius":25,"Faddom":15,"Vendr":80,"Tropic":75,"Vertice":72,"Pactum AI":78,"Turbonomic (IBM)":20} },
  { cat:9, name:"Savings Tracking & Reporting", scores:{"ServiceNow":60,"BMC Helix":35,"Flexera / Snow":65,"Dynatrace":20,"Lansweeper":30,"LeanIX (SAP)":30,"Ardoq":25,"Planview":50,"Apptio (IBM)":72,"Nexthink":25,"Gartner":0,"Info-Tech Research Group":0,"HG Insights":0,"Zluri":70,"Torii":65,"Zylo":68,"Productiv":58,"BetterCloud":58,"Axonius":20,"Faddom":15,"Vendr":88,"Tropic":85,"Vertice":85,"Pactum AI":70,"Turbonomic (IBM)":25} },
];

const SCORE_VENDORS_DISPLAY = [
  "ServiceNow","BMC Helix","Flexera / Snow","Dynatrace","Lansweeper",
  "LeanIX (SAP)","Ardoq","Planview","Apptio (IBM)","Nexthink",
  "Gartner","Info-Tech Research Group","HG Insights",
  "Zluri","Torii","Zylo","Productiv","BetterCloud","Axonius","Faddom",
  "Vendr","Tropic","Vertice","Pactum AI","Turbonomic (IBM)",
];

const VENDOR_TYPES = { "ServiceNow":"Legacy","BMC Helix":"Legacy","Flexera / Snow":"Legacy","Dynatrace":"Legacy","Lansweeper":"Legacy","LeanIX (SAP)":"Legacy","Ardoq":"Legacy","Planview":"Legacy","Apptio (IBM)":"Legacy","Nexthink":"Legacy","Gartner":"Analyst","Info-Tech Research Group":"Analyst","HG Insights":"Analyst","Zluri":"AI-Native","Torii":"AI-Native","Zylo":"AI-Native","Productiv":"AI-Native","BetterCloud":"AI-Native","Axonius":"AI-Native","Faddom":"AI-Native","Vendr":"AI-Native","Tropic":"AI-Native","Vertice":"AI-Native","Pactum AI":"AI-Native","Turbonomic (IBM)":"Legacy" };

// ── HELPERS ───────────────────────────────────────────────────────────────────
const getScoreColor = (s) => {
  if (!s || s === 0) return "rgba(255,255,255,0.04)";
  if (s >= 90) return "#14532D";
  if (s >= 75) return "#166534";
  if (s >= 60) return "#15803D";
  if (s >= 45) return "#854D0E";
  if (s >= 30) return "#7C2D12";
  return "#450A0A";
};
const getScoreTextColor = (s) => s > 0 ? "#fff" : "rgba(255,255,255,0.2)";
const typeColor = (t) => t === "AI-Native" ? "#F59E0B" : t === "Analyst" ? "#8B5CF6" : "#3B82F6";
const typeBg = (t) => t === "AI-Native" ? "rgba(245,158,11,0.1)" : t === "Analyst" ? "rgba(139,92,246,0.1)" : "rgba(59,130,246,0.1)";
const formatCurrency = (v, suffix="M") => v ? `$${v.toLocaleString()}${suffix}` : "—";

// ── COMPONENTS ────────────────────────────────────────────────────────────────
const NavBar = ({ active, setActive }) => {
  const items = [
    { id:"cover", label:"Overview" },
    { id:"categories", label:"Categories" },
    { id:"vendors", label:"Vendors" },
    { id:"matrix", label:"Capability Matrix" },
  ];
  return (
    <nav style={{ position:"fixed", top:0, left:0, right:0, zIndex:100, display:"flex", alignItems:"center", justifyContent:"space-between", padding:"0 40px", height:56, background:"rgba(8,12,20,0.92)", backdropFilter:"blur(20px)", borderBottom:"1px solid rgba(255,255,255,0.06)" }}>
      <div style={{ display:"flex", alignItems:"center", gap:10 }}>
        <div style={{ width:28, height:28, borderRadius:6, background:"linear-gradient(135deg, #3B82F6, #6D28D9)", display:"flex", alignItems:"center", justifyContent:"center" }}>
          <span style={{ color:"#fff", fontSize:12, fontWeight:700, fontFamily:"var(--font-mono)" }}>AP</span>
        </div>
        <span style={{ fontFamily:"var(--font-display)", fontSize:15, color:"#E8EEFF", letterSpacing:0.3 }}>APM Landscape</span>
        <span style={{ fontSize:10, color:"var(--muted)", fontFamily:"var(--font-mono)", marginLeft:4 }}>2026</span>
      </div>
      <div style={{ display:"flex", gap:4 }}>
        {items.map(i => (
          <button key={i.id} onClick={() => setActive(i.id)} style={{ padding:"6px 16px", borderRadius:6, border:"none", cursor:"pointer", fontFamily:"var(--font-sans)", fontSize:13, fontWeight:500, transition:"all 0.2s", background: active === i.id ? "rgba(59,130,246,0.2)" : "transparent", color: active === i.id ? "#93C5FD" : "var(--muted)" }}>
            {i.label}
          </button>
        ))}
      </div>
      <div style={{ fontFamily:"var(--font-mono)", fontSize:11, color:"var(--muted)" }}>121 Vendors · 45 Capabilities</div>
    </nav>
  );
};

const StatPill = ({ label, value, accent }) => (
  <div style={{ display:"flex", flexDirection:"column", gap:4, padding:"20px 28px", background:"var(--surface)", border:`1px solid rgba(255,255,255,0.07)`, borderRadius:12, borderTop:`2px solid ${accent}` }}>
    <span style={{ fontFamily:"var(--font-mono)", fontSize:28, fontWeight:700, color:"#E8EEFF" }}>{value}</span>
    <span style={{ fontFamily:"var(--font-sans)", fontSize:12, color:"var(--muted)", fontWeight:500 }}>{label}</span>
  </div>
);

const CoverSection = ({ setActive }) => {
  const [tick, setTick] = useState(0);
  useEffect(() => { const t = setInterval(() => setTick(x => x+1), 3000); return () => clearInterval(t); }, []);
  const totalMarket = CATEGORIES.reduce((sum,c) => sum + parseFloat(c.market.replace("$","").replace("B","")), 0);

  return (
    <div style={{ minHeight:"100vh", display:"flex", flexDirection:"column", justifyContent:"center", padding:"100px 60px 60px", position:"relative" }}>
      {/* Glow orbs */}
      <div style={{ position:"absolute", top:"20%", left:"10%", width:400, height:400, borderRadius:"50%", background:"radial-gradient(circle, rgba(59,130,246,0.08) 0%, transparent 70%)", pointerEvents:"none" }} />
      <div style={{ position:"absolute", bottom:"20%", right:"10%", width:300, height:300, borderRadius:"50%", background:"radial-gradient(circle, rgba(245,158,11,0.06) 0%, transparent 70%)", pointerEvents:"none" }} />
      
      <div style={{ maxWidth:900, animation:"fadeUp 0.8s ease forwards" }}>
        <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:24 }}>
          <div style={{ width:40, height:1, background:"var(--blue)" }} />
          <span style={{ fontFamily:"var(--font-mono)", fontSize:11, color:"var(--blue)", letterSpacing:3, textTransform:"uppercase" }}>CIO Intelligence Series · Feb 2026</span>
        </div>
        
        <h1 style={{ fontFamily:"var(--font-display)", fontSize:72, lineHeight:1.05, color:"#E8EEFF", marginBottom:8 }}>
          Application Portfolio
        </h1>
        <h1 style={{ fontFamily:"var(--font-display)", fontSize:72, lineHeight:1.05, fontStyle:"italic", color:"#93C5FD", marginBottom:32 }}>
          Management Landscape
        </h1>
        
        <p style={{ fontFamily:"var(--font-sans)", fontSize:18, lineHeight:1.7, color:"var(--muted)", maxWidth:620, marginBottom:52, fontWeight:400 }}>
          A comprehensive mapping of the enterprise APM technology ecosystem across 9 value-chain categories — from discovery through procurement — covering 121 vendors, $44.4B in addressable market, and 45 capability dimensions.
        </p>
        
        <div style={{ display:"flex", flexWrap:"wrap", gap:16, marginBottom:52 }}>
          <StatPill label="Vendors Mapped" value="121" accent="#3B82F6" />
          <StatPill label="Market Categories" value="9" accent="#8B5CF6" />
          <StatPill label="Total Market (TAM)" value={`$${totalMarket.toFixed(1)}B`} accent="#10B981" />
          <StatPill label="APM Capabilities" value="45" accent="#F59E0B" />
          <StatPill label="AI-Native Players" value="50+" accent="#EF4444" />
        </div>
        
        <div style={{ display:"flex", gap:16 }}>
          <button onClick={() => setActive("categories")} style={{ padding:"14px 32px", background:"#3B82F6", color:"#fff", border:"none", borderRadius:8, fontFamily:"var(--font-sans)", fontSize:14, fontWeight:600, cursor:"pointer" }}>
            Explore Categories →
          </button>
          <button onClick={() => setActive("vendors")} style={{ padding:"14px 32px", background:"transparent", color:"var(--text)", border:"1px solid rgba(255,255,255,0.15)", borderRadius:8, fontFamily:"var(--font-sans)", fontSize:14, fontWeight:600, cursor:"pointer" }}>
            View All Vendors
          </button>
        </div>
      </div>

      {/* Value chain preview */}
      <div style={{ marginTop:80, display:"flex", gap:0, overflowX:"auto", paddingBottom:8 }}>
        {CATEGORIES.map((c,i) => (
          <div key={c.id} style={{ display:"flex", alignItems:"center" }}>
            <div onClick={() => setActive("categories")} style={{ display:"flex", flexDirection:"column", gap:6, padding:"14px 20px", background:"var(--surface)", border:`1px solid rgba(255,255,255,0.06)`, borderTop:`2px solid ${c.color}`, cursor:"pointer", minWidth:140, transition:"all 0.2s" }}>
              <span style={{ fontFamily:"var(--font-mono)", fontSize:9, color:c.color, letterSpacing:2, textTransform:"uppercase" }}>{c.phase}</span>
              <span style={{ fontFamily:"var(--font-sans)", fontSize:11, color:"var(--muted)", fontWeight:500, lineHeight:1.3 }}>{c.short}</span>
              <span style={{ fontFamily:"var(--font-mono)", fontSize:10, color:"rgba(255,255,255,0.4)" }}>{c.market}</span>
            </div>
            {i < CATEGORIES.length-1 && <div style={{ width:16, height:1, background:"rgba(255,255,255,0.1)", flexShrink:0 }} />}
          </div>
        ))}
      </div>
    </div>
  );
};

const CategoryCard = ({ cat, onClick }) => (
  <div onClick={() => onClick(cat)} style={{ background:"var(--surface)", border:`1px solid rgba(255,255,255,0.07)`, borderRadius:12, overflow:"hidden", cursor:"pointer", transition:"all 0.25s", position:"relative" }}>
    <div style={{ height:3, background:cat.color }} />
    <div style={{ padding:"24px 24px 20px" }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:16 }}>
        <div>
          <div style={{ fontFamily:"var(--font-mono)", fontSize:9, color:cat.color, letterSpacing:3, textTransform:"uppercase", marginBottom:8 }}>{cat.phase}</div>
          <h3 style={{ fontFamily:"var(--font-display)", fontSize:20, color:"#E8EEFF", lineHeight:1.2 }}>{cat.name}</h3>
        </div>
        <div style={{ textAlign:"right" }}>
          <div style={{ fontFamily:"var(--font-mono)", fontSize:20, fontWeight:700, color:"#E8EEFF" }}>{cat.market}</div>
          <div style={{ fontFamily:"var(--font-mono)", fontSize:11, color:cat.color }}>+{cat.cagr} CAGR</div>
        </div>
      </div>
      <p style={{ fontFamily:"var(--font-sans)", fontSize:12.5, color:"var(--muted)", lineHeight:1.65, marginBottom:20 }}>{cat.desc}</p>
      <div style={{ borderTop:"1px solid rgba(255,255,255,0.06)", paddingTop:16 }}>
        <div style={{ fontFamily:"var(--font-mono)", fontSize:10, color:"rgba(255,255,255,0.3)", letterSpacing:1, textTransform:"uppercase", marginBottom:10 }}>Key Capabilities</div>
        <div style={{ display:"flex", flexWrap:"wrap", gap:6 }}>
          {cat.capabilities_preview.map(cap => (
            <span key={cap} style={{ fontFamily:"var(--font-sans)", fontSize:10.5, color:"rgba(255,255,255,0.5)", background:"rgba(255,255,255,0.04)", padding:"4px 10px", borderRadius:4, border:"1px solid rgba(255,255,255,0.07)" }}>{cap}</span>
          ))}
        </div>
      </div>
      <div style={{ marginTop:16, fontFamily:"var(--font-mono)", fontSize:10, color:"rgba(255,255,255,0.25)" }}>{cat.gartner}</div>
    </div>
  </div>
);

const CategoriesSection = () => {
  const [selected, setSelected] = useState(null);
  return (
    <div style={{ padding:"100px 60px 60px" }}>
      <div style={{ marginBottom:48 }}>
        <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:16 }}>
          <div style={{ width:28, height:1, background:"var(--blue)" }} />
          <span style={{ fontFamily:"var(--font-mono)", fontSize:10, color:"var(--blue)", letterSpacing:3, textTransform:"uppercase" }}>Value Chain Framework</span>
        </div>
        <h2 style={{ fontFamily:"var(--font-display)", fontSize:48, color:"#E8EEFF", marginBottom:12 }}>9 APM Categories</h2>
        <p style={{ fontFamily:"var(--font-sans)", fontSize:16, color:"var(--muted)", maxWidth:560 }}>The full application portfolio management lifecycle, from knowing what you have to optimising every dollar spent on it.</p>
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(380px, 1fr))", gap:20 }}>
        {CATEGORIES.map(cat => <CategoryCard key={cat.id} cat={cat} onClick={setSelected} />)}
      </div>
    </div>
  );
};

const VendorCard = ({ vendor, cats, onClick }) => {
  const cat = cats.find(c => c.id === vendor.cat);
  return (
    <div onClick={() => onClick(vendor)} style={{ background:"var(--surface)", border:`1px solid rgba(255,255,255,0.07)`, borderRadius:10, padding:"18px 20px", cursor:"pointer", transition:"all 0.2s", borderLeft:`2px solid ${cat?.color || "#3B82F6"}` }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:10 }}>
        <div>
          <div style={{ fontFamily:"var(--font-sans)", fontSize:14, fontWeight:700, color:"#E8EEFF", marginBottom:4 }}>{vendor.name}</div>
          <div style={{ display:"flex", gap:6 }}>
            <span style={{ fontFamily:"var(--font-mono)", fontSize:9, color:typeColor(vendor.type), background:typeBg(vendor.type), padding:"2px 8px", borderRadius:3, fontWeight:700 }}>{vendor.type}</span>
            <span style={{ fontFamily:"var(--font-mono)", fontSize:9, color:"rgba(255,255,255,0.3)", background:"rgba(255,255,255,0.04)", padding:"2px 8px", borderRadius:3 }}>{vendor.status}</span>
          </div>
        </div>
        {vendor.agentic && <span style={{ fontFamily:"var(--font-mono)", fontSize:9, color:"#10B981", letterSpacing:1 }}>⬡ AGENTIC</span>}
      </div>
      <p style={{ fontFamily:"var(--font-sans)", fontSize:11.5, color:"var(--muted)", lineHeight:1.55, marginBottom:12 }}>{vendor.desc}</p>
      <div style={{ fontFamily:"var(--font-sans)", fontSize:11, color:"rgba(255,255,255,0.35)" }}>
        <span style={{ color:cat?.color, marginRight:6, fontSize:10 }}>▸</span>{cat?.short}
      </div>
    </div>
  );
};

const VendorDrawer = ({ vendor, cats, capabilities, onClose }) => {
  if (!vendor) return null;
  const cat = cats.find(c => c.id === vendor.cat);
  const vendorKey = vendor.name.replace(" (Selection)", "").replace(" (IBM)","");
  const allCaps = capabilities.filter(cap => cap.scores[vendorKey] !== undefined);
  const byCat = {};
  allCaps.forEach(cap => { if (!byCat[cap.cat]) byCat[cap.cat] = []; byCat[cap.cat].push(cap); });
  const avg = (() => { const vals = allCaps.map(c => c.scores[vendorKey]).filter(v => v > 0); return vals.length ? Math.round(vals.reduce((a,b) => a+b,0)/vals.length) : 0; })();
  
  return (
    <div style={{ position:"fixed", inset:0, zIndex:200, display:"flex" }}>
      <div onClick={onClose} style={{ flex:1, background:"rgba(0,0,0,0.6)", backdropFilter:"blur(4px)" }} />
      <div style={{ width:560, background:"#0D1525", borderLeft:"1px solid rgba(255,255,255,0.1)", overflowY:"auto", animation:"slideRight 0.3s ease forwards" }}>
        {/* Header */}
        <div style={{ padding:"32px 32px 24px", borderBottom:"1px solid rgba(255,255,255,0.07)" }}>
          <div style={{ display:"flex", justifyContent:"space-between", marginBottom:16 }}>
            <div style={{ height:3, width:32, background:cat?.color, borderRadius:2 }} />
            <button onClick={onClose} style={{ background:"rgba(255,255,255,0.07)", border:"none", color:"var(--muted)", cursor:"pointer", width:28, height:28, borderRadius:6, fontSize:14 }}>✕</button>
          </div>
          <h2 style={{ fontFamily:"var(--font-display)", fontSize:32, color:"#E8EEFF", marginBottom:8 }}>{vendor.name}</h2>
          <div style={{ display:"flex", gap:8, marginBottom:16, flexWrap:"wrap" }}>
            <span style={{ fontFamily:"var(--font-mono)", fontSize:10, color:typeColor(vendor.type), background:typeBg(vendor.type), padding:"4px 12px", borderRadius:4, fontWeight:700 }}>{vendor.type}</span>
            <span style={{ fontFamily:"var(--font-mono)", fontSize:10, color:"rgba(255,255,255,0.4)", background:"rgba(255,255,255,0.05)", padding:"4px 12px", borderRadius:4 }}>{vendor.status}</span>
            {vendor.agentic && <span style={{ fontFamily:"var(--font-mono)", fontSize:10, color:"#10B981", background:"rgba(16,185,129,0.1)", padding:"4px 12px", borderRadius:4 }}>⬡ Agentic AI</span>}
            <span style={{ fontFamily:"var(--font-mono)", fontSize:10, color:cat?.color, background:cat?.dim, padding:"4px 12px", borderRadius:4 }}>{cat?.phase}: {cat?.short}</span>
          </div>
          <p style={{ fontFamily:"var(--font-sans)", fontSize:14, color:"var(--muted)", lineHeight:1.7 }}>{vendor.desc}</p>
        </div>

        {/* Financial Details */}
        <div style={{ padding:"24px 32px", borderBottom:"1px solid rgba(255,255,255,0.07)" }}>
          <div style={{ fontFamily:"var(--font-mono)", fontSize:9, color:"var(--blue)", letterSpacing:3, textTransform:"uppercase", marginBottom:16 }}>Financial Profile</div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
            {[
              ["Founded", vendor.founded],
              ["HQ", vendor.hq],
              ["Employees", vendor.employees ? vendor.employees.toLocaleString() : "—"],
              ["ARR / Revenue", vendor.arr ? `$${vendor.arr}M` : "—"],
              ["Total Funding", vendor.funding ? `$${vendor.funding}M` : vendor.status === "Public" ? "Public" : "—"],
              ["Last Valuation", vendor.valuation ? `$${vendor.valuation.toLocaleString()}M` : "—"],
              ["Ticker", vendor.ticker || "—"],
              vendor.acq_price ? ["Acquisition Price", `$${vendor.acq_price.toLocaleString()}M`] : ["Acquirer / Status", vendor.acquirer || "—"],
            ].map(([k,v]) => (
              <div key={k} style={{ padding:"12px 16px", background:"rgba(255,255,255,0.03)", borderRadius:8, border:"1px solid rgba(255,255,255,0.06)" }}>
                <div style={{ fontFamily:"var(--font-mono)", fontSize:9, color:"var(--muted)", marginBottom:4 }}>{k}</div>
                <div style={{ fontFamily:"var(--font-sans)", fontSize:13, color:"#E8EEFF", fontWeight:500 }}>{v || "—"}</div>
              </div>
            ))}
          </div>
          <div style={{ marginTop:12, padding:"12px 16px", background:"rgba(255,255,255,0.03)", borderRadius:8, border:"1px solid rgba(255,255,255,0.06)" }}>
            <div style={{ fontFamily:"var(--font-mono)", fontSize:9, color:"var(--muted)", marginBottom:4 }}>Key Investors</div>
            <div style={{ fontFamily:"var(--font-sans)", fontSize:12, color:"rgba(255,255,255,0.6)" }}>{vendor.investors}</div>
          </div>
        </div>

        {/* Products & Capabilities */}
        <div style={{ padding:"24px 32px", borderBottom:"1px solid rgba(255,255,255,0.07)" }}>
          <div style={{ fontFamily:"var(--font-mono)", fontSize:9, color:"var(--blue)", letterSpacing:3, textTransform:"uppercase", marginBottom:16 }}>Products & Capabilities</div>
          <div style={{ marginBottom:16 }}>
            <div style={{ fontFamily:"var(--font-mono)", fontSize:10, color:"var(--muted)", marginBottom:8 }}>Core Products</div>
            <div style={{ display:"flex", flexWrap:"wrap", gap:6 }}>
              {vendor.products.split(", ").map(p => (
                <span key={p} style={{ fontFamily:"var(--font-sans)", fontSize:11, color:"rgba(255,255,255,0.6)", background:"rgba(255,255,255,0.05)", padding:"4px 10px", borderRadius:4, border:"1px solid rgba(255,255,255,0.08)" }}>{p}</span>
              ))}
            </div>
          </div>
          <div>
            <div style={{ fontFamily:"var(--font-mono)", fontSize:10, color:"var(--muted)", marginBottom:8 }}>Core Capabilities</div>
            <p style={{ fontFamily:"var(--font-sans)", fontSize:12, color:"var(--muted)", lineHeight:1.7 }}>{vendor.capabilities}</p>
          </div>
        </div>

        {/* Capability Scores */}
        {allCaps.length > 0 && (
          <div style={{ padding:"24px 32px" }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 }}>
              <div style={{ fontFamily:"var(--font-mono)", fontSize:9, color:"var(--blue)", letterSpacing:3, textTransform:"uppercase" }}>Capability Scores</div>
              <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                <span style={{ fontFamily:"var(--font-mono)", fontSize:10, color:"var(--muted)" }}>Avg Score</span>
                <span style={{ fontFamily:"var(--font-mono)", fontSize:16, fontWeight:700, color:"#E8EEFF", background:getScoreColor(avg), padding:"3px 10px", borderRadius:4 }}>{avg}</span>
              </div>
            </div>
            {Object.entries(byCat).map(([catId, caps]) => {
              const c = cats.find(x => x.id === parseInt(catId));
              return (
                <div key={catId} style={{ marginBottom:20 }}>
                  <div style={{ fontFamily:"var(--font-mono)", fontSize:9, color:c?.color, letterSpacing:2, textTransform:"uppercase", marginBottom:8 }}>{c?.phase} — {c?.short}</div>
                  {caps.map(cap => {
                    const score = cap.scores[vendorKey] || 0;
                    return (
                      <div key={cap.name} style={{ display:"flex", alignItems:"center", gap:12, marginBottom:8 }}>
                        <div style={{ flex:1, fontFamily:"var(--font-sans)", fontSize:11.5, color:"rgba(255,255,255,0.55)" }}>{cap.name}</div>
                        <div style={{ width:120, height:5, background:"rgba(255,255,255,0.06)", borderRadius:3, overflow:"hidden" }}>
                          <div style={{ height:"100%", width:`${score}%`, background:score>=75?"#16a34a":score>=45?"#ca8a04":"#dc2626", borderRadius:3, transition:"width 0.5s ease" }} />
                        </div>
                        <div style={{ fontFamily:"var(--font-mono)", fontSize:11, color: score>=75?"#4ade80":score>=45?"#fbbf24":score>0?"#f87171":"rgba(255,255,255,0.2)", width:28, textAlign:"right" }}>{score > 0 ? score : "—"}</div>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        )}
        <div style={{ height:40 }} />
      </div>
    </div>
  );
};

const VendorsSection = () => {
  const [filter, setFilter] = useState("all");
  const [catFilter, setCatFilter] = useState(0);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");

  const filtered = VENDORS.filter(v => {
    if (filter !== "all" && v.type !== filter) return false;
    if (catFilter !== 0 && v.cat !== catFilter) return false;
    if (search && !v.name.toLowerCase().includes(search.toLowerCase()) && !v.desc.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div style={{ padding:"100px 60px 60px" }}>
      {selected && <VendorDrawer vendor={selected} cats={CATEGORIES} capabilities={CAPABILITIES} onClose={() => setSelected(null)} />}
      <div style={{ marginBottom:40 }}>
        <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:16 }}>
          <div style={{ width:28, height:1, background:"var(--amber)" }} />
          <span style={{ fontFamily:"var(--font-mono)", fontSize:10, color:"var(--amber)", letterSpacing:3, textTransform:"uppercase" }}>Vendor Intelligence</span>
        </div>
        <h2 style={{ fontFamily:"var(--font-display)", fontSize:48, color:"#E8EEFF", marginBottom:12 }}>Vendor Directory</h2>
        <p style={{ fontFamily:"var(--font-sans)", fontSize:15, color:"var(--muted)" }}>Click any vendor for financial details, capability scores, and strategic profile.</p>
      </div>

      {/* Filters */}
      <div style={{ display:"flex", gap:12, marginBottom:32, flexWrap:"wrap" }}>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search vendors..." style={{ padding:"9px 16px", background:"var(--surface)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:8, color:"var(--text)", fontFamily:"var(--font-sans)", fontSize:13, width:200, outline:"none" }} />
        <div style={{ display:"flex", gap:4 }}>
          {["all","Legacy","AI-Native","Analyst"].map(t => (
            <button key={t} onClick={() => setFilter(t)} style={{ padding:"8px 16px", borderRadius:6, border:"1px solid rgba(255,255,255,0.1)", cursor:"pointer", fontFamily:"var(--font-mono)", fontSize:11, transition:"all 0.15s", background: filter===t ? (t==="AI-Native"?"rgba(245,158,11,0.15)":t==="Analyst"?"rgba(139,92,246,0.15)":"rgba(59,130,246,0.15)") : "transparent", color: filter===t ? (t==="AI-Native"?"#FCD34D":t==="Analyst"?"#C4B5FD":"#93C5FD") : "var(--muted)", borderColor: filter===t ? "rgba(255,255,255,0.2)" : "rgba(255,255,255,0.08)" }}>
              {t === "all" ? "All Types" : t}
            </button>
          ))}
        </div>
        <div style={{ display:"flex", gap:4, flexWrap:"wrap" }}>
          <button onClick={() => setCatFilter(0)} style={{ padding:"8px 14px", borderRadius:6, border:`1px solid ${catFilter===0?"rgba(255,255,255,0.2)":"rgba(255,255,255,0.07)"}`, cursor:"pointer", fontFamily:"var(--font-mono)", fontSize:10, background:catFilter===0?"rgba(255,255,255,0.08)":"transparent", color:catFilter===0?"var(--text)":"var(--muted)" }}>All Cats</button>
          {CATEGORIES.map(c => (
            <button key={c.id} onClick={() => setCatFilter(c.id)} style={{ padding:"8px 14px", borderRadius:6, border:`1px solid ${catFilter===c.id?c.color:"rgba(255,255,255,0.07)"}`, cursor:"pointer", fontFamily:"var(--font-mono)", fontSize:10, background:catFilter===c.id?c.dim:"transparent", color:catFilter===c.id?c.color:"var(--muted)" }}>{c.phase}</button>
          ))}
        </div>
      </div>

      <div style={{ marginBottom:16, fontFamily:"var(--font-mono)", fontSize:11, color:"var(--muted)" }}>{filtered.length} vendors</div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(320px, 1fr))", gap:14 }}>
        {filtered.map(v => <VendorCard key={v.id} vendor={v} cats={CATEGORIES} onClick={setSelected} />)}
      </div>
    </div>
  );
};

const MatrixSection = () => {
  const [catFilter, setCatFilter] = useState(0);
  const [hover, setHover] = useState(null);

  const displayCaps = catFilter === 0 ? CAPABILITIES : CAPABILITIES.filter(c => c.cat === catFilter);
  const catGroups = {};
  displayCaps.forEach(cap => { if (!catGroups[cap.cat]) catGroups[cap.cat] = []; catGroups[cap.cat].push(cap); });

  return (
    <div style={{ padding:"100px 60px 60px" }}>
      <div style={{ marginBottom:40 }}>
        <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:16 }}>
          <div style={{ width:28, height:1, background:"#10B981" }} />
          <span style={{ fontFamily:"var(--font-mono)", fontSize:10, color:"#10B981", letterSpacing:3, textTransform:"uppercase" }}>Capability Intelligence</span>
        </div>
        <h2 style={{ fontFamily:"var(--font-display)", fontSize:48, color:"#E8EEFF", marginBottom:12 }}>Capability Matrix</h2>
        <p style={{ fontFamily:"var(--font-sans)", fontSize:15, color:"var(--muted)", marginBottom:24 }}>45 capabilities across 9 categories · 25 representative vendors · Scored 0–100</p>
        
        <div style={{ display:"flex", gap:16, marginBottom:12, flexWrap:"wrap", alignItems:"center" }}>
          <span style={{ fontFamily:"var(--font-mono)", fontSize:10, color:"var(--muted)" }}>Score key:</span>
          {[["90-100","Best-in-Class","#14532D"],["75-89","Strong","#166534"],["60-74","Capable","#15803D"],["45-59","Present","#854D0E"],["<45","Limited","#7C2D12"]].map(([r,l,c]) => (
            <div key={r} style={{ display:"flex", alignItems:"center", gap:6 }}>
              <div style={{ width:22, height:14, borderRadius:2, background:c }} />
              <span style={{ fontFamily:"var(--font-mono)", fontSize:9, color:"var(--muted)" }}>{r} {l}</span>
            </div>
          ))}
        </div>
      </div>

      <div style={{ display:"flex", gap:4, marginBottom:28, flexWrap:"wrap" }}>
        <button onClick={() => setCatFilter(0)} style={{ padding:"7px 14px", borderRadius:6, border:`1px solid ${catFilter===0?"rgba(255,255,255,0.2)":"rgba(255,255,255,0.07)"}`, cursor:"pointer", fontFamily:"var(--font-mono)", fontSize:10, background:catFilter===0?"rgba(255,255,255,0.08)":"transparent", color:catFilter===0?"var(--text)":"var(--muted)" }}>All (45)</button>
        {CATEGORIES.map(c => (
          <button key={c.id} onClick={() => setCatFilter(c.id)} style={{ padding:"7px 14px", borderRadius:6, border:`1px solid ${catFilter===c.id?c.color:"rgba(255,255,255,0.07)"}`, cursor:"pointer", fontFamily:"var(--font-mono)", fontSize:10, background:catFilter===c.id?c.dim:"transparent", color:catFilter===c.id?c.color:"var(--muted)" }}>{c.phase}</button>
        ))}
      </div>

      <div style={{ overflowX:"auto", borderRadius:12, border:"1px solid rgba(255,255,255,0.07)", background:"var(--surface)" }}>
        <table style={{ borderCollapse:"collapse", minWidth:"max-content", width:"100%" }}>
          <thead>
            <tr>
              <th style={{ width:200, padding:"14px 20px", fontFamily:"var(--font-mono)", fontSize:9, color:"var(--muted)", background:"#0E1422", textAlign:"left", letterSpacing:2, position:"sticky", left:0, zIndex:10, borderRight:"1px solid rgba(255,255,255,0.07)", borderBottom:"1px solid rgba(255,255,255,0.1)" }}>CAPABILITY</th>
              {SCORE_VENDORS_DISPLAY.map(v => {
                const t = VENDOR_TYPES[v];
                return (
                  <th key={v} style={{ width:42, padding:"10px 4px", textAlign:"center", background:"#0E1422", borderBottom:"1px solid rgba(255,255,255,0.1)", borderRight:"1px solid rgba(255,255,255,0.05)" }}>
                    <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:4 }}>
                      <div style={{ width:3, height:10, borderRadius:2, background:typeColor(t) }} />
                      <span style={{ fontFamily:"var(--font-mono)", fontSize:8.5, color: t==="AI-Native"?"#FCD34D":t==="Analyst"?"#C4B5FD":"#93C5FD", writingMode:"vertical-rl", transform:"rotate(180deg)", whiteSpace:"nowrap", lineHeight:1 }}>{v}</span>
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {Object.entries(catGroups).map(([catId, caps]) => {
              const cat = CATEGORIES.find(c => c.id === parseInt(catId));
              return [
                <tr key={`h-${catId}`}>
                  <td colSpan={SCORE_VENDORS_DISPLAY.length+1} style={{ padding:"10px 20px", background:cat?.dim || "rgba(59,130,246,0.05)", borderTop:"1px solid rgba(255,255,255,0.06)", position:"sticky", left:0 }}>
                    <span style={{ fontFamily:"var(--font-mono)", fontSize:9, color:cat?.color, letterSpacing:2, textTransform:"uppercase" }}>{cat?.phase} — {cat?.name}</span>
                  </td>
                </tr>,
                ...caps.map((cap, ri) => (
                  <tr key={cap.name} style={{ background: ri%2===0?"transparent":"rgba(255,255,255,0.015)" }}>
                    <td style={{ padding:"10px 20px", fontFamily:"var(--font-sans)", fontSize:11.5, color:"rgba(255,255,255,0.65)", borderRight:"1px solid rgba(255,255,255,0.07)", borderBottom:"1px solid rgba(255,255,255,0.04)", position:"sticky", left:0, background: ri%2===0?"#0E1422":"#10162A", whiteSpace:"nowrap" }}>{cap.name}</td>
                    {SCORE_VENDORS_DISPLAY.map(v => {
                      const s = cap.scores[v] || 0;
                      const key = `${cap.name}-${v}`;
                      return (
                        <td key={v} onMouseEnter={() => setHover(key)} onMouseLeave={() => setHover(null)} style={{ padding:"4px 3px", textAlign:"center", borderBottom:"1px solid rgba(255,255,255,0.04)", borderRight:"1px solid rgba(255,255,255,0.04)", cursor:"default" }}>
                          <div style={{ margin:"0 auto", width:34, height:22, borderRadius:3, background:hover===key&&s>0?"rgba(255,255,255,0.15)":getScoreColor(s), display:"flex", alignItems:"center", justifyContent:"center", transition:"background 0.15s" }}>
                            <span style={{ fontFamily:"var(--font-mono)", fontSize:9, fontWeight:s>=75?700:400, color:getScoreTextColor(s) }}>{s > 0 ? s : "—"}</span>
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))
              ];
            }).flat()}
          </tbody>
        </table>
      </div>

      <div style={{ marginTop:16, display:"flex", gap:24 }}>
        {[["AI-Native","#F59E0B"],["Legacy","#3B82F6"],["Analyst","#8B5CF6"]].map(([t,c]) => (
          <div key={t} style={{ display:"flex", alignItems:"center", gap:6 }}>
            <div style={{ width:3, height:12, background:c, borderRadius:2 }} />
            <span style={{ fontFamily:"var(--font-mono)", fontSize:10, color:"var(--muted)" }}>{t}</span>
          </div>
        ))}
        <span style={{ fontFamily:"var(--font-mono)", fontSize:10, color:"rgba(255,255,255,0.2)", marginLeft:8 }}>Source: Analyst assessment + vendor docs · Feb 2026</span>
      </div>
    </div>
  );
};

// ── MAIN APP ──────────────────────────────────────────────────────────────────
export default function App() {
  const [active, setActive] = useState("cover");

  const sections = { cover: CoverSection, categories: CategoriesSection, vendors: VendorsSection, matrix: MatrixSection };
  const Section = sections[active];

  return (
    <>
      <style>{style}</style>
      <div className="noise" />
      <div className="grid-bg" />
      <div style={{ position:"relative", zIndex:1, minHeight:"100vh" }}>
        <NavBar active={active} setActive={setActive} />
        <Section setActive={setActive} />
      </div>
    </>
  );
}
