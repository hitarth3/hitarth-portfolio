export const PROFILE = {
  name: 'Hitarth Shah',
  role: 'Full Stack, AI & Data Engineer',
  heroIntro:
    'I’m an MSc IT student at Dhirubhai Ambani University. I build web applications, design data pipelines and use AI to help people search documents and automate everyday tasks.',
  email: 'hitarthshah124@gmail.com',
  phone: '+91 94846 65889',
  phoneHref: 'tel:+919484665889',
  github: 'https://github.com/hitarth3',
  githubDisplay: 'github.com/hitarth3',
  linkedin: 'https://www.linkedin.com/in/hitarthshah3',
  linkedinDisplay: 'linkedin.com/in/hitarthshah3',
  about:
    "I’m studying information technology at Dhirubhai Ambani University after completing my BSc at GLS University. I like following a single action through a system. When a cashier records a sale, for example, what updates the stock count? In Stockease, I put that logic in PostgreSQL so the database keeps inventory in sync.",
  education: [
    {
      years: '2025–present',
      degree: 'MSc Information Technology',
      school: 'Dhirubhai Ambani University (DAU), Gandhinagar'
    },
    {
      years: '2022–2025',
      degree: 'BSc Information Technology',
      school: 'GLS University'
    }
  ]
};

export const HERO_STAGES = [
  {
    id: 'FRONTEND',
    step: '01',
    shortLabel: '01 UI',
    title: 'Interfaces & Product UX',
    flowSummary: 'User action → Typed REST / Socket request',
    tools: 'React, TypeScript, Vite, PyQt6',
    description:
      'Responsive interfaces built for clarity and direct feedback, spanning browser applications to desktop PyQt6 systems.',
    filter: 'Web apps'
  },
  {
    id: 'API & AI',
    step: '02',
    shortLabel: '02 API·AI',
    title: 'Backend APIs & Applied AI',
    flowSummary: 'Validated request + RAG context → JSON response & events',
    tools: 'FastAPI, Node.js, Express, LangChain, RAG, LLMs',
    description:
      'Production REST APIs with Zod and Express Validator, paired with confirmation-gated LLM workflows, OCR, and RAG pipelines.',
    filter: 'AI'
  },
  {
    id: 'DATA & ETL',
    step: '03',
    shortLabel: '03 ETL',
    title: 'Streaming & Cloud Lakehouses',
    flowSummary: 'Raw events (Bronze) → Cleaned (Silver) → Marts (Gold)',
    tools: 'Snowflake, Databricks, PySpark, dbt Core, Airflow',
    description:
      'Sub-second telemetry ingestion and cross-cloud ELT across Bronze, Silver, and Gold schemas orchestrated with dbt and Airflow.',
    filter: 'Data'
  },
  {
    id: 'DB & SYS',
    step: '04',
    shortLabel: '04 DB·SYS',
    title: 'Databases & Core Systems',
    flowSummary: 'ACID transaction / trigger → Persistent state & confirmation',
    tools: 'PostgreSQL, MongoDB, Docker, AWS Lambda, C++11',
    description:
      'Relational triggers, Sequelize migrations, event-driven serverless tasks, containerized services, and modular C++11 architectures.',
    filter: 'Desktop & systems'
  }
];

export const EXPERIENCE = {
  role: 'Software Engineer Intern — Akhila Labs Pvt. Ltd., Ahmedabad',
  period: 'Dec 2022 – Dec 2023',
  commits: [
    {
      hash: 'f3a8c12',
      branch: '(HEAD -> main, intern/akhila-labs)',
      message: 'Built and maintained backend REST APIs with Node.js and Express.js for production features.'
    },
    {
      hash: '9d4e20b',
      branch: 'db/sequelize-models',
      message: 'Designed database models, associations, migrations and queries with Sequelize ORM on PostgreSQL/MySQL.'
    },
    {
      hash: '4c71a9e',
      branch: 'feat/api-validation',
      message: 'Added input validation, error handling and API debugging with Express Validator.'
    },
    {
      hash: '1b05d44',
      branch: 'ops/aws-lambda',
      message: 'Used AWS Lambda for serverless background tasks, logging and event-based processing.'
    }
  ]
};

export const PROJECT_FILTERS = ['All', 'Web apps', 'AI', 'Data', 'Desktop & systems'];

export const PROJECTS = [
  {
    id: 'mcp-nexus',
    title: 'MCP Nexus',
    repo: 'https://github.com/hitarth3/MCP_Nexus',
    featured: true,
    categories: ['AI', 'Web apps'],
    summary: 'Connect an AI agent to one Model Context Protocol gateway instead of configuring each server separately. Teams control access to tools, review sensitive requests and audit every run.',
    stack: ['React', 'FastAPI', 'LangGraph', 'Pinecone', 'TypeScript', 'MongoDB', 'Redis', 'Celery', 'MCP SDK', 'Docker', 'OpenTelemetry', 'Prometheus', 'Grafana'],
    bullets: [
      'Register servers over STDIO, Streamable HTTP or SSE. The gateway discovers tools, resources and prompts, encrypts credentials and enforces role-based permissions.',
      'Find tools in plain language. Hybrid search combines Pinecone embeddings with BM25 keyword matches and reranks the results.',
      'A seven-node LangGraph workflow plans and runs tasks across servers. Sensitive steps pause for human approval and resume from a saved checkpoint.',
      'Test tools in the playground, connect steps in a visual workflow editor or run tasks through the AI assistant.',
      'The firewall checks for prompt injection, tool poisoning and schema drift. Health checks and circuit breakers steer requests away from failing servers.'
    ]
  },
  {
    id: 'finsightai',
    title: 'FinSightAI — Personal Finance Platform',
    featured: false,
    teamTag: null,
    categories: ['Web apps', 'AI'],
    repo: 'https://github.com/hitarth3/FinSightAI',
    summary: 'Upload a bank statement to see spending by category, ask questions about transactions and compare credit cards.',
    stack: ['React', 'TypeScript', 'FastAPI', 'PostgreSQL', 'LangChain', 'LLMs', 'RAG', 'OCR'],
    bullets: [
      'Full-stack personal finance app with JWT auth for banking data.',
      'OCR pipeline (PyTesseract + pdfplumber) that parses bank statements with 98%+ accuracy.',
      "Transaction categorization with Llama 3 and Gemini across 15+ categories, plus a LangChain RAG chatbot grounded in the user's own transactions.",
      'Credit card recommendation engine that compares spending patterns against reward structures, improving savings by up to 20%.'
    ]
  },
  {
    id: 'goalpilot',
    title: 'GoalPilot — AI Goal, Task & Habit Planner',
    featured: false,
    teamTag: null,
    categories: ['Web apps', 'AI'],
    repo: 'https://github.com/hitarth3/GoalPilot',
    summary: 'Plan the day around goals, tasks and habits. The AI coach suggests changes and waits for confirmation before applying them.',
    stack: ['React 18', 'Vite', 'Node.js', 'Express', 'MongoDB', 'Groq (LLaMA 3.1)', 'JWT', 'Zod'],
    bullets: [
      'Goals, tasks, daily habits, notes and a daily planner in one app.',
      'AI Coach (Groq, LLaMA 3.1 8B) that suggests actions but asks for confirmation and checks real database IDs before writing anything.',
      'Goal-to-task progress tracking, habit streaks with a calendar view, AI note summaries, and a daily schedule generator that prioritizes overdue items.',
      'Secured with JWT + bcryptjs, per-resource Zod validation, Helmet, rate limiting and NoSQL sanitization.'
    ]
  },
  {
    id: 'stockease',
    title: 'StockEase — Desktop Inventory & Sales Manager',
    featured: false,
    teamTag: null,
    categories: ['Desktop & systems'],
    repo: 'https://github.com/hitarth3/Stockease',
    summary: 'Record a sale, update stock and generate a PDF invoice in one desktop workflow. PostgreSQL triggers keep inventory in sync.',
    stack: ['Python', 'PyQt6', 'PostgreSQL', 'ReportLab'],
    bullets: [
      'Manages products, inventory, purchase orders, sales orders and returns, with a sales trend dashboard.',
      'PostgreSQL triggers keep stock counts in sync on every purchase, sale or return.',
      'Role-based login (admin/staff) with hashed passwords, and automatic PDF invoices via ReportLab.'
    ]
  },
  {
    id: 'cravify',
    title: 'Cravify — Event-Driven Food Delivery Platform',
    featured: false,
    teamTag: 'team of 4',
    categories: ['Web apps'],
    repo: 'https://github.com/AYUSH420-g/cravify',
    summary: 'Customers can follow their rider on a live map. The app streams location updates through Socket.io and caches routes from OSRM.',
    stack: ['React', 'Node.js', 'Express', 'MongoDB', 'Socket.io', 'JWT'],
    bullets: [
      'Multi-role platform for customers, vendors, riders and admins.',
      'Event-driven Socket.io setup for live GPS rider tracking, order status updates and delivery notifications.',
      'OSRM routing with in-memory caching to optimize routes and avoid API rate limits.',
      'Central JWT auth with role-based access control.',
      'Contributed to a Selenium QA suite of 35+ automated smoke, functional, security and regression tests.'
    ]
  },
  {
    id: 'zomato',
    title: 'Zomato Data Platform',
    featured: false,
    teamTag: null,
    categories: ['Data', 'AI'],
    repo: 'https://github.com/hitarth3/Zomato',
    summary: 'Explore restaurant reviews in Streamlit. An Airflow pipeline loads data from S3 into Snowflake, where GPT-4o mini analyzes sentiment.',
    stack: ['Snowflake', 'dbt Core', 'Airflow', 'AWS S3', 'OpenAI API', 'Streamlit', 'Docker'],
    bullets: [
      'Cross-cloud ELT from AWS S3 to Snowflake covering 10M+ orders, 23M+ items and 300K+ reviews, with least-privilege IAM.',
      'Bronze/Silver/Gold layers in dbt Core: 4 dimension tables, 2 incremental fact tables, 3 data marts.',
      '100% test coverage with automated schema tests and lineage docs via custom Jinja macros.',
      'Review sentiment scored from -1.0 to +1.0 with GPT-4o mini directly in Snowflake.',
      'Streamlit app for self-service analytics with RAG search and guardrailed text-to-SQL, orchestrated by Airflow DAGs in Docker.'
    ]
  },
  {
    id: 'uber',
    title: 'Uber Real-Time Streaming Lakehouse',
    featured: false,
    teamTag: null,
    categories: ['Data'],
    repo: 'https://github.com/hitarth3/Uber-Data-Engineering',
    summary: 'Combine live ride events with batch imports in Delta Lake. The pipeline ingests events in under a second and preserves historical changes for analysis.',
    stack: ['Azure Databricks', 'PySpark', 'ADF', 'Event Hubs', 'Delta Lake'],
    bullets: [
      'Ride telemetry streamed through FastAPI into Azure Event Hubs (Kafka protocol) and on into Databricks with sub-second latency and zero data loss.',
      'Metadata-driven ADF pipelines batch-loading 7+ schemas and 2,000+ historical records into ADLS Gen2.',
      'Spark Declarative Pipelines + Delta Lake merging streaming and batch data into a Silver One Big Table with exactly-once processing.',
      'Jinja2 templating cut pipeline code duplication by 65%.',
      'Gold-layer star schema (6 SCD Type 2 dimensions, 1 fact table) that improved query performance by 35%.'
    ]
  },
  {
    id: 'aqi',
    title: 'AQI Prediction & Monitoring System',
    featured: false,
    teamTag: null,
    categories: ['Data', 'AI'],
    repo: 'https://github.com/hitarth3/AQI',
    summary: 'Compare readings for six air pollutants and use machine learning to predict air quality from sensor data.',
    stack: ['Python', 'Pandas', 'NumPy', 'Matplotlib', 'Seaborn'],
    bullets: [
      'Cleaned and analyzed pollution data (PM2.5, PM10, NO2, CO, SO2, O3) to find what drives air quality changes.',
      'Engineered features from raw sensor readings and trained ML models to predict AQI.',
      'Visualized trends and predictions with Matplotlib and Seaborn.'
    ]
  },
  {
    id: 'auraretailos',
    title: 'Aura Retail OS — Adaptive Autonomous Kiosk System',
    featured: false,
    teamTag: 'team of 4',
    categories: ['Desktop & systems'],
    repo: 'https://github.com/hitarth3/AuraRetailOS',
    summary: 'A retail kiosk written in C++11. An event bus connects the modules, and a state machine controls how the kiosk responds to input.',
    stack: ['C++11', 'OOP', 'Design Patterns', 'Makefile', 'CSV persistence'],
    bullets: [
      'Architected the Core subsystem of a modular C++11 kiosk OS for Hospital, Metro, University and Disaster Zone deployments.',
      'Singleton Central Registry and Event Bus for shared config and cross-subsystem messaging.',
      'State pattern for Active, Maintenance and Emergency modes that change kiosk behaviour and access at runtime.',
      'Facade (Kiosk Interface) wrapping mode switching, purchasing and pricing behind one API.'
    ]
  }
];

export const STACK_COMMENTS = [
  '// backend & APIs — reliable server-side features and REST APIs',
  '// web — responsive interfaces wired to backend services',
  '// databases & data — data models, queries, relational + NoSQL',
  '// applied AI — practical AI features and automation'
];

export const STACK_JSON = {
  languages: ['Python', 'SQL', 'JavaScript', 'TypeScript', 'C++'],
  fundamentals: ['DSA', 'OOP', 'DBMS'],
  data_cloud: ['Snowflake', 'Databricks', 'PySpark', 'Airflow', 'dbt Core', 'Delta Lake', 'ADF', 'Event Hubs', 'ADLS Gen2', 'AWS S3'],
  ai_ml: ['LLMs', 'RAG', 'LangChain', 'Embeddings', 'OCR', 'PyTesseract', 'pdfplumber', 'OpenAI API', 'Llama 3', 'Gemini', 'Streamlit', 'Scikit-learn', 'PyTorch', 'Pandas', 'NumPy'],
  frameworks: ['React', 'Node.js', 'Express', 'FastAPI', 'PyQt6'],
  databases: ['PostgreSQL', 'MySQL', 'MongoDB', 'Sequelize'],
  tools: ['Selenium', 'Docker', 'Docker Compose', 'Git', 'REST APIs', 'CI/CD']
};

export const RECEIPTS = [
  {
    id: 'REC #001 · PRIZE',
    stamp: 'VERIFIED',
    title: 'Indus Technofreaks 2024',
    description: 'Awarded a prize for technical problem-solving and project execution.',
    link: null
  },
  {
    id: 'REC #002 · CERT',
    stamp: 'SQL',
    title: 'HackerRank SQL (Intermediate)',
    description: 'Skill Certification Test.',
    link: 'https://www.hackerrank.com/certificates/16801a9cc5d2'
  }
];
