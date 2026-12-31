// Projects, jobs, papers, certificates and posters live here. The sentences around them are in components/sections.tsx.

export const person = {
  name: 'Saiyam N Bothra',
  email: 'saiyam983@gmail.com',
  phone: '+91 86605 28056',
  city: 'Bengaluru, India',
  github: 'https://github.com/SaiyamJn',
  linkedin: 'https://linkedin.com/in/saiyamnbothra',
  designPortfolio: 'https://saiyamjn.github.io/Portfolio_Design/',
  // Served from the PDF in the project root, see app/SAIYAM_N_BOTHRA.pdf/route.ts
  resume: '/SAIYAM_N_BOTHRA.pdf',
};

/** The picture shown when a link to the site is shared. */
export const social = {
  url: `${process.env.NEXT_PUBLIC_BASE_PATH}/social.png`,
  width: 1200,
  height: 630,
  alt: 'Saiyam N Bothra. I build AI agents and full-stack products. I design them, too.',
};

export type ShapeName = 'loop' | 'films' | 'candles' | 'hollow' | 'wallet' | 'invoice' | 'at' | 'lost';

type Shot = { src: string; alt: string; caption: string; phone?: boolean };

export type Project = {
  slug: string;
  name: string;
  line: string;
  summary: string;
  year: string;
  role: string;
  /** The sculpture, what it shows for those who cannot see it, and a line under it. */
  shape: ShapeName;
  shapeAlt: string;
  shapeNote: string;
  /** The screens on its cover, from the `shots` below: one window, two that overlap, or three phones. */
  cover: string[];
  points: string[];
  /** Names that match a skill in `toolkit` light up there. */
  stack: string[];
  links: { label: string; href: string }[];
  /** Results out of a hundred, drawn as beads. */
  share?: { question: string; results: { hits: number; label: string }[] };
  figures?: { value: string; label: string }[];
  figuresNote?: string;
  mine: string[];
  system: { tier: string; nodes: [name: string, does: string][] }[];
  shots: Shot[];
  shotsNote?: string;
  credits?: string;
};

export const projects: Project[] = [
  {
    slug: 'airec',
    name: 'AiRec',
    line: 'Turns any table into a recommendation engine.',
    summary:
      'Upload a CSV, train a model on it, and query it from your own app through an API. Films, laptops, flats, freight carriers: any table works.',
    year: '2025–2026',
    role: 'Team of four',
    shape: 'films',
    shapeAlt: 'A landscape strung from beads along its contour lines, with hills where similar films crowd together. One group of hills is coral.',
    shapeNote: 'Real output: AiRec’s map of 9,737 films. Hills are crowds of similar ones, coral is animation.',
    cover: ['airec-agent.webp'],
    points: [
      'Four model types, and every result comes with the reasons behind its score.',
      'Plain-language questions, read against the table’s own columns and values.',
      'Webhooks, A/B tests and staged releases, with user feedback streaming through Kafka.',
    ],
    stack: ['Python', 'FastAPI', 'scikit-learn', 'MLflow', 'JavaScript', 'React', 'Next.js', 'three.js', 'Tailwind CSS', 'Node.js', 'Express', 'PostgreSQL', 'Kafka', 'Redis', 'Docker'],
    links: [{ label: 'Code on GitHub', href: 'https://github.com/VINYAS-BTW/ai-rec' }],
    share: {
      question: 'Hide a film someone loved. How often does it come back in ten suggestions?',
      results: [{ hits: 24, label: 'with AiRec' }, { hits: 11, label: 'by suggesting whatever is popular' }],
    },
    figures: [
      { value: '23 ms', label: 'median answer from a 1,000-row table, and 195 ms from 100,000 rows.' },
      { value: '10.5 s', label: 'to train on 100,000 rows, from upload to ready.' },
    ],
    figuresNote:
      'Measured on MovieLens ml-latest-small over 3,000 tests, and on one laptop for speed. The method is in the project’s README.',
    mine: [
      'Developed the secure REST APIs in FastAPI, and the modular services behind model inference and recommendation delivery.',
      'Delivered the pipeline end to end, from data ingestion to the frontend that uses it.',
    ],
    system: [
      { tier: 'Clients', nodes: [['Dashboard', 'Next.js and three.js'], ['Your app', 'API key and signed webhooks']] },
      { tier: 'Services', nodes: [['Auth', 'Accounts, Google sign-in, JWT'], ['ML backend', 'Training, recommendations, agents'], ['Webhooks', 'Public API and feedback events']] },
      { tier: 'Events', nodes: [['Kafka', 'Clicks, ratings and skips'], ['Consumer', 'Stores events, triggers retraining']] },
      { tier: 'Data', nodes: [['PostgreSQL', 'One schema per service'], ['Redis', 'Cached answers'], ['MLflow', 'Model versions']] },
    ],
    shots: [
      { src: 'airec-agent.webp', alt: 'AiRec’s agent page listing three carriers and three warehouses with match scores and reasons.', caption: 'One message, two questions. It reads “banglore” as Bangalore, and says so.' },
      { src: 'airec-home.webp', alt: 'AiRec’s home page with a 3D map of services and projects.', caption: 'Services and projects on a live 3D map.' },
      { src: 'airec-registry.webp', alt: 'AiRec’s model registry with three model versions on a podium.', caption: 'The model registry. Promote a version to make it live.' },
    ],
    credits: 'Built with Rohit R Bhat, Sai Vinyas BS and Sourabh Katti.',
  },
  {
    slug: 'financial-research-agent',
    name: 'Financial Research Agent',
    line: 'Agents that read the market and explain it.',
    summary:
      'Live prices for Indian stocks, news sentiment and technical indicators, pulled together by LangGraph workflows into one readable analysis.',
    year: '2025',
    role: 'Team lead, three people',
    shape: 'candles',
    shapeAlt: 'A candlestick chart built from beads: indigo candles for a rise, lilac for a fall, and a coral string for the moving average.',
    shapeNote: 'Candles, and the moving average they leave behind.',
    cover: ['fra-landing.webp'],
    points: [
      'Separate research, sentiment and portfolio agents, plus one that combines them.',
      'Price charts with a 20-day moving average and 14-day RSI, and any two stocks side by side.',
      'Watchlists kept in MongoDB, with Redis caching the market data.',
    ],
    stack: ['Python', 'FastAPI', 'LangGraph', 'LangChain', 'Groq', 'Gemini', 'JavaScript', 'React', 'MongoDB', 'Redis'],
    links: [
      { label: 'Live site', href: 'https://financial-research-agent-six.vercel.app' },
      { label: 'Code on GitHub', href: 'https://github.com/SaiyamJn/Financial-Research-Agent' },
    ],
    mine: [
      'Led the team of three and worked as its AI engineer.',
      'Built the modular agents in LangGraph and LangChain for research, sentiment analysis and insights.',
      'Designed the React dashboard, with live market data and watchlist management.',
    ],
    system: [
      { tier: 'Client', nodes: [['React dashboard', 'Charts, watchlists, agent chat']] },
      { tier: 'API', nodes: [['FastAPI', 'Stocks, news, watchlists, agents']] },
      { tier: 'Agents', nodes: [['Research', 'Fetch, sentiment, indicators, synthesis'], ['Sentiment', 'Scores headlines and text'], ['Portfolio', 'Up to 20 tickers at once']] },
      { tier: 'Sources', nodes: [['Yahoo Finance', 'Prices and company data'], ['Groq and Gemini', 'Language models'], ['MongoDB and Redis', 'Storage and cache']] },
    ],
    shots: [
      { src: 'fra-landing.webp', alt: 'The landing page of the Financial Research Agent, headed “Make it where it happens”.', caption: 'The landing page, live on Vercel.' },
    ],
    credits: 'Built with Sai Vinyas BS and Sourabh Katti.',
  },
  {
    slug: 'hollow',
    name: 'Hollow',
    line: 'Notes, tasks and a calendar on your own server.',
    summary:
      'Notebooks, quick notes, tasks and a calendar for web and phone. A page open on two computers stays in step as you type, and locked sections are encrypted, not just hidden.',
    year: '2026',
    role: 'Solo project',
    shape: 'hollow',
    shapeAlt: 'The Hollow logo in three dimensions: a square frame of indigo beads with a coral cube floating in its centre.',
    shapeNote: 'The Hollow logo: a frame, and the core it protects.',
    cover: ['hollow-home.webp'],
    points: [
      'Edit one page from two computers at once: Yjs merges the changes over WebSockets.',
      'Locked sections use AES-256-GCM, with a key derived from the password and never stored.',
      'Changes made offline queue up, and sync when the connection returns.',
    ],
    stack: ['TypeScript', 'React', 'React Native', 'Expo', 'Node.js', 'Express', 'Socket.io', 'Yjs', 'PostgreSQL', 'Tailwind CSS', 'three.js', 'Docker'],
    links: [{ label: 'Code on GitHub', href: 'https://github.com/SaiyamJn/Hollow' }],
    mine: [
      'Designed and built all of it: the API, the web app, the mobile app and the deployment.',
      'Wrote the live-editing layer, which keeps one Yjs document per open page and saves it encrypted.',
      'Runs in Docker Compose on a home Linux server, behind Nginx and a Cloudflare Tunnel.',
    ],
    system: [
      { tier: 'Clients', nodes: [['Web', 'React and BlockNote'], ['Mobile', 'React Native with Expo']] },
      { tier: 'Edge', nodes: [['Cloudflare Tunnel', 'No open inbound ports'], ['Nginx', 'Routes the API, sockets and site']] },
      { tier: 'Server', nodes: [['Express API', 'Notes, tasks, accounts'], ['Socket.io and Yjs', 'Live editing across sessions']] },
      { tier: 'Data', nodes: [['PostgreSQL', 'Encrypted at rest, through Prisma']] },
    ],
    shots: [
      { src: 'hollow-home.webp', alt: 'Hollow’s home screen with a capture field, recent pages, today’s tasks and the logo in 3D.', caption: 'Home. Write the thought down first, file it later.' },
      { src: 'hollow-page.webp', alt: 'A page in Hollow’s editor, with headings, a checklist, and lists of linked pages below.', caption: 'The editor. Links between pages work in both directions.' },
      { src: 'hollow-calendar.webp', alt: 'Hollow’s calendar for December with coloured tasks on their due dates.', caption: 'Every dated task on one calendar.' },
    ],
    shotsNote: 'Screens show sample data.',
  },
  {
    slug: 'wally',
    name: 'Wally',
    line: 'Personal finance that stays on your phone.',
    summary:
      'An offline-first money tracker with multiple accounts, spending reports, and Divido, a built-in way to split group expenses. No cloud, no ads, no tracking.',
    year: '2025–2026',
    role: 'Solo project',
    shape: 'wallet',
    shapeAlt: 'The Wally logo in three dimensions: a wallet with a coral clasp and two cards showing.',
    shapeNote: 'The Wally logo: two cards in a wallet.',
    cover: ['wally-reports.webp', 'wally-dashboard.webp', 'wally-divido.webp'],
    points: [
      'Savings, trip and investment accounts, with balances that update as you type.',
      'Divido splits a bill equally, by amount or by percentage, then simplifies who owes whom.',
      'Backups export as JSON, and are validated on the way back in.',
    ],
    stack: ['TypeScript', 'React Native', 'Expo', 'AsyncStorage'],
    links: [{ label: 'Code on GitHub', href: 'https://github.com/SaiyamJn/WallyMobile' }],
    mine: [
      'Developed the offline-first app: transactions, multiple accounts and real-time balances.',
      'Built the storage on AsyncStorage, with export, import, JSON validation and backup recovery.',
      'Designed the dark interface, its icons and animations, and the spending charts.',
    ],
    system: [
      { tier: 'Screens', nodes: [['Dashboard', 'Balances and recent activity'], ['Reports', 'Income, spending and categories'], ['Divido', 'Groups, splits and settlements']] },
      { tier: 'State', nodes: [['App context', 'One reducer for the whole app']] },
      { tier: 'Device', nodes: [['AsyncStorage', 'All data stays here'], ['JSON backup', 'Export, validate, restore']] },
    ],
    shots: [
      { src: 'wally-dashboard.webp', alt: 'Wally’s dashboard with the total balance, income, expenses and recent transactions.', caption: 'The month at a glance.', phone: true },
      { src: 'wally-reports.webp', alt: 'Wally’s report of spending by category, with a bar for each.', caption: 'Where the money went.', phone: true },
      { src: 'wally-divido.webp', alt: 'Divido’s overview of two expense groups and what is still owed.', caption: 'Divido keeps group expenses apart.', phone: true },
      { src: 'wally-settle.webp', alt: 'Divido’s settlement list for a trip: three people each owe one person.', caption: 'Four bills, reduced to three payments.', phone: true },
    ],
    shotsNote: 'Screens show sample data.',
  },
  {
    slug: 'gst-invoice-manager',
    name: 'GST Invoice Manager',
    line: 'Invoices that write and send themselves.',
    summary:
      'Billing for Indian businesses: customers, GST-compliant PDFs, email delivery and recurring invoices, all from one dashboard.',
    year: '2026',
    role: 'Solo project',
    shape: 'invoice',
    shapeAlt: 'A stack of three invoices, with the letterhead and the total on the front one in coral.',
    shapeNote: 'Three invoices, down to the total.',
    cover: ['gst-list.webp', 'gst-invoice.webp'],
    points: [
      'Works out CGST and SGST, or IGST, from the customer’s state.',
      'A background worker sends recurring invoices on their scheduled date and time.',
      'Branding, tax rates, numbering and email are settings, so nothing is hardcoded.',
    ],
    stack: ['Python', 'Flask', 'SQLAlchemy', 'SQLite', 'xhtml2pdf', 'Docker'],
    links: [],
    mine: [
      'Built the whole invoice lifecycle: customer, PDF, email, and a notification when something fails.',
      'Wrote the tax logic, including totals in words with Indian numbering.',
      'Packaged it for Docker, systemd, Render and Railway.',
    ],
    system: [
      { tier: 'Client', nodes: [['Web dashboard', 'Customers, invoices, settings']] },
      { tier: 'App', nodes: [['Flask', 'Routes and tax logic'], ['Scheduler', 'Checks every 60 seconds']] },
      { tier: 'Output', nodes: [['PDF', 'Jinja2 and xhtml2pdf'], ['Email', 'Any SMTP provider']] },
      { tier: 'Data', nodes: [['SQLite', 'PostgreSQL-ready']] },
    ],
    shots: [
      { src: 'gst-list.webp', alt: 'The invoice list with five invoices, their amounts, and buttons to view, download, edit and resend.', caption: 'One invoice per customer, per month.' },
      { src: 'gst-invoice.webp', alt: 'A finished invoice PDF with three line items, IGST and the total.', caption: 'The PDF it writes, with the total in words.' },
      { src: 'gst-settings.webp', alt: 'The settings page with business details, brand colour, bank details and email.', caption: 'Branding, bank details and email are settings.' },
    ],
    shotsNote: 'Screens show sample data.',
  },
];

export const experience = [
  {
    company: 'Capabl',
    role: 'Agentic AI Development Intern and Graphic Designer',
    dates: 'August 2026 to now',
    place: 'remote',
    points: [
      'Built and deployed the official page for Capabl’s National Level Agentic AI Hackathon on capabl.in.',
      'Work on the Capabl SuperApp across its AI layer, backend services and frontend.',
      'Design the graphics for LinkedIn, promotions, campaigns and community, and keep them on brand.',
    ],
  },
  {
    company: 'ANNAM.AI and IIT Ropar',
    role: 'MERN Stack Development Intern',
    dates: 'February to May 2026',
    place: 'virtual',
    points: [
      'Built responsive React interfaces, and the Node.js and Express services behind them.',
      'Worked across the full MERN stack, with hands-on version control and debugging.',
    ],
  },
  {
    company: 'Capabl',
    role: 'Agentic AI Development Intern',
    dates: 'October to December 2025',
    place: 'virtual',
    points: ['Built an agentic system that automates financial risk evaluation and reporting, with LangChain and Gemini.'],
  },
  {
    company: 'Capabl',
    role: 'Assistant, Agentic AI Saksham',
    dates: '2025',
    place: 'Bengaluru',
    points: ['Supported learners building agentic AI projects, from debugging prompts to running hands-on labs.'],
  },
];

export const education = [
  { school: 'RV Institute of Technology and Management', what: 'B.E. in Computer Science and Engineering', dates: '2023 to 2027 (expected)', result: '9.17', unit: 'CGPA' },
  { school: 'Ryan International School, Bengaluru', what: 'CBSE, Class XII', dates: '2021 to 2023', result: '78%', unit: '' },
  { school: 'Dream World School, Ballari', what: 'CBSE, Class X', dates: '2011 to 2021', result: '90.5%', unit: '' },
];

export const toolkit = [
  { group: 'AI and ML', skills: ['LangGraph', 'LangChain', 'Groq', 'Gemini', 'scikit-learn', 'MLflow'] },
  { group: 'Languages', skills: ['Python', 'TypeScript', 'JavaScript', 'C', 'SQL', 'HTML', 'CSS'] },
  { group: 'Frameworks', skills: ['React', 'Next.js', 'React Native', 'Node.js', 'Express', 'FastAPI', 'Flask', 'Tailwind CSS', 'three.js'] },
  { group: 'Data', skills: ['PostgreSQL', 'MongoDB', 'SQLite', 'Firebase', 'Redis', 'Kafka'] },
  { group: 'Tools', skills: ['Git', 'GitHub', 'Docker', 'VS Code', 'Cursor', 'Figma', 'Expo', 'Webflow'] },
  { group: 'Design', skills: ['Photoshop', 'Illustrator', 'Premiere Pro', 'After Effects', 'Canva'] },
];

/** Newest first. `href` leads to the paper. */
export const recognition: { title: string; what: string; status: string; year: string; href?: string }[] = [
  {
    title: 'Machine Learning-Based Prediction of Surface Roughness in Electrical Discharge Machining',
    what: 'Journal of Research and Reviews in Human Computer Interaction, volume 3, issue 1. Published as Saiyam Jain, with Sai Vinyas BS, Sourabh Katti, Rohit R Bhat and Manish Kumar.',
    status: 'Published',
    year: 'October 2026',
    href: 'https://doi.org/10.5281/zenodo.23310216',
  },
  {
    title: 'AI-Driven Smart Energy Management Platform for Renewable Energy Optimisation',
    what: 'Journal of Advances in Computational Intelligence Theory, volume 8, issue 2. With Dr. Manish Kumar.',
    status: 'Published',
    year: 'March 2026',
    href: 'https://doi.org/10.5281/zenodo.19349982',
  },
  {
    title: 'Theoretical Computer Science',
    what: 'Research paper in a Q2 journal.',
    status: 'Accepted, awaiting publication',
    year: '2024–2025',
  },
  {
    title: 'Advancing Environmental Monitoring: Development and Field Testing of an Arduino-Based Pollution Monitoring Device',
    what: 'National Conference on Digital Technology and Engineering (NCDTE), Bengaluru.',
    status: 'Best paper presentation',
    year: 'May 2024',
  },
  {
    title: 'Graphic Design and Video Editing',
    what: 'Intercollege competition.',
    status: 'Winner',
    year: '2024',
  },
];

/** A certificate or a poster. */
/** Each `file` is a pair in content/images, under certificates or posters: file.webp is small, file-large.webp is for the viewer. */
export type Piece = { file: string; title: string; from: string; date?: string };

export const certificates: Piece[] = [
  { file: 'ncdte', title: 'Best paper presentation', from: 'NCDTE, RV Institute of Technology and Management', date: 'May 2024' },
  { file: 'machining-paper', title: 'Publication: surface roughness', from: 'HBRP Publication', date: 'October 2026' },
  { file: 'energy-paper', title: 'Publication: smart energy', from: 'HBRP Publication', date: 'March 2026' },
  { file: 'annam', title: 'MERN stack internship', from: 'ANNAM.AI, IIT Ropar', date: '2026' },
  { file: 'capabl', title: 'Applied AI internship', from: 'Capabl', date: 'September 2026' },
  { file: 'infosys', title: 'Python Parallel Programming', from: 'Infosys Springboard course', date: 'October 2026' },
  { file: 'scaler', title: 'Computer Networking', from: 'Scaler Topics course', date: 'October 2025' },
  { file: 'hp', title: 'Agile Project Management', from: 'HP LIFE course', date: 'October 2025' },
  { file: 'indiaignite', title: 'IndiAignite', from: 'AI prototyping competition, took part', date: 'February 2026' },
  { file: 'cultrang', title: 'HackOverFlow', from: 'CultRang ’26, took part', date: '2026' },
  { file: 'aiverse', title: 'AIverse Challenge', from: 'Agentic AI Saksham, took part', date: 'December 2025' },
  { file: 'fifty-frames', title: '50 Frames of Grey', from: 'Photography contest, took part', date: 'May 2024' },
];

/** Courses without a certificate to show. */
export const courses = 'Also completed in 2025: a Web Development Bootcamp, and A‑Z Machine Learning in Python and R on Udemy.';

/** Each `file` is a picture in content/images. */
export const posters: Piece[] = [
  { file: 'vogue-vista', title: 'Vogue Vista', from: 'Fashion show poster' },
  { file: 'slumdog', title: 'Slumdog Millionaire', from: 'College quiz poster' },
  { file: 'taal', title: 'Taal', from: 'Classical dance poster' },
  { file: 'athlyst', title: 'Athlyst', from: 'Sportswear campaign grid' },
  { file: 'fifty-frames', title: '50 Frames of Grey', from: 'Photography contest poster' },
  { file: 'ardent', title: 'Ardent', from: 'Interiors campaign' },
];
