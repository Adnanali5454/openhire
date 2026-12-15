import prisma from '../config/database';
import bcrypt from 'bcryptjs';
import {
  SubscriptionTier,
  Role,
  JobType,
  LocationType,
  ExperienceLevel,
  EducationLevel,
  ApplicationStatus,
  InterviewType,
  InterviewStatus,
  OfferStatus,
  NotificationType,
  CounselingSessionStatus,
  Recommendation,
  JobStatus,
} from '@prisma/client';

// ============================================================
// PRE-HASHED PASSWORD  (Password123! with salt 10)
// Generated once to avoid hashing 28+ times during seed.
// ============================================================
const PASSWORD_HASH = bcrypt.hashSync('Password123!', 10);

// ============================================================
// HELPERS
// ============================================================
const now = new Date();
const days = (n: number) => new Date(now.getTime() + n * 86_400_000);
const daysAgo = (n: number) => new Date(now.getTime() - n * 86_400_000);
const periodEnd = days(30);

function slug(s: string) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

// ============================================================
// DATA DEFINITIONS
// ============================================================

const COMPANIES = [
  { name: 'TechVista Solutions', industry: 'Technology', size: '201-500', website: 'https://techvista.example.com', description: 'A cutting-edge technology company specializing in cloud-native solutions, AI-powered development tools, and enterprise software. TechVista helps businesses transform digitally with scalable, innovative platforms.', founded: 2015, location: 'San Francisco, CA' },
  { name: 'MediCore Health', industry: 'Healthcare', size: '501-1000', website: 'https://medicore.example.com', description: 'Leading healthcare technology provider offering EHR systems, telemedicine platforms, and patient management solutions. MediCore bridges the gap between traditional medicine and modern technology.', founded: 2010, location: 'Boston, MA' },
  { name: 'FinanceFlow Capital', industry: 'Finance', size: '51-200', website: 'https://financeflow.example.com', description: 'A fintech company providing real-time payment processing, automated compliance tools, and intelligent financial analytics for mid-market enterprises.', founded: 2018, location: 'New York, NY' },
  { name: 'CreativeForge Studio', industry: 'Design', size: '11-50', website: 'https://creativeforge.example.com', description: 'A boutique design studio creating award-winning brand identities, digital experiences, and product designs for startups and Fortune 500 companies alike.', founded: 2019, location: 'Los Angeles, CA' },
  { name: 'EduBright Academy', industry: 'Education', size: '201-500', website: 'https://edubright.example.com', description: 'An ed-tech company building the future of online learning with adaptive curricula, AI tutoring, and gamified course platforms used by millions of learners worldwide.', founded: 2016, location: 'Austin, TX' },
  { name: 'GreenLeaf Logistics', industry: 'Logistics', size: '1001-5000', website: 'https://greenleaf.example.com', description: 'A sustainable logistics company optimizing last-mile delivery with electric vehicles, route optimization AI, and carbon-neutral warehousing across North America.', founded: 2012, location: 'Chicago, IL' },
  { name: 'DataPulse Analytics', industry: 'Data/AI', size: '51-200', website: 'https://datapulse.example.com', description: 'An AI-first analytics company building predictive models, real-time data pipelines, and machine-learning-as-a-service products for e-commerce and marketing teams.', founded: 2020, location: 'Seattle, WA' },
  { name: 'NovaBuild Construction', industry: 'Construction', size: '201-500', website: 'https://novabuild.example.com', description: 'A modern construction management firm leveraging BIM, drone surveying, and IoT sensor networks to deliver commercial and residential projects on time and under budget.', founded: 2014, location: 'Denver, CO' },
];

const RECRUITER_DATA = [
  { email: 'recruiter1@example.com', first: 'Sarah', last: 'Chen', phone: '+1-555-1001', location: 'San Francisco, CA', headline: 'Senior Technical Recruiter @ TechVista', companyIdx: 0 },
  { email: 'recruiter2@example.com', first: 'Marcus', last: 'Williams', phone: '+1-555-1002', location: 'Boston, MA', headline: 'Talent Acquisition Lead @ MediCore', companyIdx: 1 },
  { email: 'recruiter3@example.com', first: 'Priya', last: 'Sharma', phone: '+1-555-1003', location: 'New York, NY', headline: 'Recruiter @ FinanceFlow Capital', companyIdx: 2 },
  { email: 'recruiter4@example.com', first: 'James', last: 'O\'Brien', phone: '+1-555-1004', location: 'Los Angeles, CA', headline: 'People & Culture Lead @ CreativeForge', companyIdx: 3 },
  { email: 'recruiter5@example.com', first: 'Aisha', last: 'Johnson', phone: '+1-555-1005', location: 'Austin, TX', headline: 'HR Manager @ EduBright Academy', companyIdx: 4 },
];

const SEEKER_DATA = [
  { email: 'seeker1@example.com', first: 'Alex', last: 'Rivera', location: 'San Francisco, CA', headline: 'Senior Full-Stack Engineer', summary: 'Full-stack engineer with 7 years experience in React, Node.js, and AWS. Passionate about clean code and scalable architecture.', skills: ['React', 'Node.js', 'TypeScript', 'AWS', 'PostgreSQL'], isOpen: true, salaryMin: 140000, salaryMax: 180000 },
  { email: 'seeker2@example.com', first: 'Jordan', last: 'Lee', location: 'New York, NY', headline: 'Product Manager | Fintech', summary: 'Product manager with 5 years in fintech. Led launches of payment products serving 2M+ users.', skills: ['Product Strategy', 'Agile', 'SQL', 'Figma', 'A/B Testing'], isOpen: true, salaryMin: 130000, salaryMax: 165000 },
  { email: 'seeker3@example.com', first: 'Maya', last: 'Patel', location: 'Austin, TX', headline: 'UX Designer & Researcher', summary: 'UX designer specializing in enterprise B2B products. Expert in user research, prototyping, and design systems.', skills: ['Figma', 'User Research', 'Prototyping', 'Design Systems', 'Accessibility'], isOpen: true, salaryMin: 110000, salaryMax: 140000 },
  { email: 'seeker4@example.com', first: 'Liam', last: 'Nguyen', location: 'Seattle, WA', headline: 'Data Scientist | ML Engineer', summary: 'Data scientist with expertise in NLP, computer vision, and production ML systems. Published 3 papers on transformer architectures.', skills: ['Python', 'TensorFlow', 'PyTorch', 'SQL', 'MLOps'], isOpen: true, salaryMin: 155000, salaryMax: 200000 },
  { email: 'seeker5@example.com', first: 'Emma', last: 'Garcia', location: 'Denver, CO', headline: 'DevOps Engineer | SRE', summary: 'DevOps engineer with 6 years building CI/CD pipelines, Kubernetes clusters, and observability stacks.', skills: ['Kubernetes', 'Docker', 'Terraform', 'AWS', 'Prometheus'], isOpen: true, salaryMin: 135000, salaryMax: 170000 },
  { email: 'seeker6@example.com', first: 'Noah', last: 'Kim', location: 'Chicago, IL', headline: 'Marketing Manager | Growth', summary: 'Growth marketing manager with 4 years driving user acquisition through SEO, paid media, and content marketing.', skills: ['SEO', 'Google Ads', 'Content Marketing', 'Analytics', 'HubSpot'], isOpen: false, salaryMin: 95000, salaryMax: 125000 },
  { email: 'seeker7@example.com', first: 'Sophia', last: 'Brown', location: 'Boston, MA', headline: 'Financial Analyst | CFA Level II', summary: 'Financial analyst with deep expertise in equity research, financial modeling, and risk assessment for healthcare sector.', skills: ['Financial Modeling', 'Excel', 'Bloomberg', 'Python', 'Valuation'], isOpen: true, salaryMin: 100000, salaryMax: 130000 },
  { email: 'seeker8@example.com', first: 'Ethan', last: 'Taylor', location: 'Los Angeles, CA', headline: 'Frontend Developer | React', summary: 'Frontend developer passionate about building pixel-perfect, accessible user interfaces with React and TypeScript.', skills: ['React', 'TypeScript', 'CSS', 'Next.js', 'Storybook'], isOpen: true, salaryMin: 120000, salaryMax: 155000 },
  { email: 'seeker9@example.com', first: 'Olivia', last: 'Martinez', location: 'Miami, FL', headline: 'Healthcare Administrator', summary: 'Healthcare administrator with 10 years managing operations at large hospital systems. FACHE certified.', skills: ['Operations Management', 'HIPAA', 'EHR Systems', 'Budgeting', 'Staff Development'], isOpen: false, salaryMin: 90000, salaryMax: 120000 },
  { email: 'seeker10@example.com', first: 'William', last: 'Anderson', location: 'Portland, OR', headline: 'Project Manager | PMP', summary: 'PMP-certified project manager with 8 years delivering complex software and construction projects on time.', skills: ['Project Management', 'Jira', 'Agile', 'Risk Management', 'Budgeting'], isOpen: true, salaryMin: 105000, salaryMax: 140000 },
  { email: 'seeker11@example.com', first: 'Ava', last: 'Thomas', location: 'San Diego, CA', headline: 'Backend Engineer | Go & Rust', summary: 'Backend engineer specializing in high-performance distributed systems. Contributed to open-source projects with 5k+ stars.', skills: ['Go', 'Rust', 'gRPC', 'Redis', 'Kafka'], isOpen: true, salaryMin: 145000, salaryMax: 185000 },
  { email: 'seeker12@example.com', first: 'Daniel', last: 'Jackson', location: 'Atlanta, GA', headline: 'Sales Engineer | Enterprise SaaS', summary: 'Sales engineer bridging technical and business teams. Closed $4M ARR in enterprise deals over 3 years.', skills: ['Solution Architecture', 'Demo Skills', 'Salesforce', 'APIs', 'Presentation'], isOpen: true, salaryMin: 120000, salaryMax: 160000 },
  { email: 'seeker13@example.com', first: 'Isabella', last: 'White', location: 'Washington, DC', headline: 'Cybersecurity Analyst', summary: 'Cybersecurity analyst with CISSP certification. 5 years protecting enterprise networks and conducting penetration testing.', skills: ['Penetration Testing', 'SIEM', 'Incident Response', 'Python', 'Cloud Security'], isOpen: true, salaryMin: 115000, salaryMax: 150000 },
  { email: 'seeker14@example.com', first: 'Matthew', last: 'Harris', location: 'Phoenix, AZ', headline: 'QA Engineer | Automation', summary: 'QA engineer with expertise in test automation frameworks, performance testing, and CI/CD integration.', skills: ['Selenium', 'Cypress', 'Jest', 'CI/CD', 'API Testing'], isOpen: false, salaryMin: 95000, salaryMax: 125000 },
  { email: 'seeker15@example.com', first: 'Charlotte', last: 'Clark', location: 'Minneapolis, MN', headline: 'Technical Writer | API Docs', summary: 'Technical writer creating developer documentation, API guides, and knowledge bases for SaaS products.', skills: ['Technical Writing', 'Markdown', 'OpenAPI', 'Git', 'Developer Experience'], isOpen: true, salaryMin: 85000, salaryMax: 115000 },
  { email: 'seeker16@example.com', first: 'Benjamin', last: 'Lewis', location: 'Dallas, TX', headline: 'Mobile Developer | React Native', summary: 'Mobile developer with 4 years building cross-platform apps in React Native and Flutter. 10+ apps in production.', skills: ['React Native', 'Flutter', 'TypeScript', 'Firebase', 'iOS'], isOpen: true, salaryMin: 115000, salaryMax: 150000 },
  { email: 'seeker17@example.com', first: 'Amelia', last: 'Walker', location: 'Nashville, TN', headline: 'Instructional Designer', summary: 'Instructional designer creating engaging e-learning content and corporate training programs using modern LMS platforms.', skills: ['Instructional Design', 'Articulate 360', 'LMS Administration', 'Video Production', 'Curriculum Development'], isOpen: true, salaryMin: 75000, salaryMax: 100000 },
  { email: 'seeker18@example.com', first: 'Lucas', last: 'Hall', location: 'Raleigh, NC', headline: 'Cloud Architect | AWS Solutions', summary: 'AWS-certified solutions architect designing multi-region, high-availability cloud infrastructure for Fortune 500 clients.', skills: ['AWS', 'Azure', 'CloudFormation', 'Networking', 'Security'], isOpen: true, salaryMin: 160000, salaryMax: 210000 },
  { email: 'seeker19@example.com', first: 'Harper', last: 'Young', location: 'Philadelphia, PA', headline: 'HR Business Partner', summary: 'HR business partner with 6 years supporting engineering teams through rapid growth. Expert in talent development and retention.', skills: ['Employee Relations', 'Performance Management', 'HRIS', 'Compensation', 'Diversity & Inclusion'], isOpen: false, salaryMin: 90000, salaryMax: 120000 },
  { email: 'seeker20@example.com', first: 'Jack', last: 'King', location: 'Detroit, MI', headline: 'Supply Chain Analyst', summary: 'Supply chain analyst with 5 years optimizing procurement, inventory, and logistics operations using data-driven approaches.', skills: ['Supply Chain Management', 'SAP', 'Excel', 'Tableau', 'Forecasting'], isOpen: true, salaryMin: 80000, salaryMax: 110000 },
];

const COUNSELOR_DATA = [
  { email: 'counselor1@example.com', first: 'Dr. Maya', last: 'Roth', phone: '+1-555-2001', location: 'Austin, TX', headline: 'Career Coach & Mentor', summary: 'Certified career counselor with 12 years helping professionals navigate career transitions, negotiate salaries, and land leadership roles.', bio: 'I have helped over 500 professionals reach their career goals. My approach combines evidence-based coaching with practical strategies tailored to each client.', specialties: ['Career Transitions', 'Executive Coaching', 'Salary Negotiation', 'Resume Review'], credentials: ['ICF PCC', 'SHRM-CP', 'MBA - Wharton'], yearsExp: 12 },
  { email: 'counselor2@example.com', first: 'David', last: 'Foster', phone: '+1-555-2002', location: 'New York, NY', headline: 'Tech Career Advisor', summary: 'Former engineering manager turned career advisor. Specializing in helping engineers and PMs advance into leadership positions at top tech companies.', bio: 'After 15 years in tech including roles at Google and Amazon, I now help tech professionals unlock their next level. I specialize in interview prep and personal branding.', specialties: ['Tech Interviews', 'Leadership Development', 'Personal Branding', 'Interview Prep'], credentials: ['Former Google EM', 'ICF ACC', 'MSc Computer Science - Stanford'], yearsExp: 8 },
];

const JOBS_DATA: Array<{
  title: string; companyIdx: number; department: string; jobType: JobType; locationType: LocationType;
  experienceLevel: ExperienceLevel; educationLevel: EducationLevel; salaryMin: number; salaryMax: number;
  skills: string[]; location?: string; status: JobStatus; isFeatured?: boolean; isUrgent?: boolean;
  description: string; requirements: string; responsibilities: string; benefits: string;
}> = [
  { title: 'Senior Full Stack Developer', companyIdx: 0, department: 'Engineering', jobType: 'FULL_TIME', locationType: 'REMOTE', experienceLevel: 'SENIOR', educationLevel: 'BACHELOR', salaryMin: 140000, salaryMax: 180000, skills: ['React', 'Node.js', 'TypeScript', 'PostgreSQL', 'AWS'], status: 'PUBLISHED', isFeatured: true, description: 'Join our engineering team to build the next generation of cloud-native development tools. You will own features end-to-end, from database design to frontend implementation.', requirements: '5+ years full-stack experience, strong TypeScript skills, experience with cloud platforms', responsibilities: 'Design and implement features, participate in code reviews, mentor junior developers, contribute to architectural decisions', benefits: 'Competitive salary, equity, health insurance, unlimited PTO, home office stipend' },
  { title: 'Product Manager - Platform', companyIdx: 0, department: 'Product', jobType: 'FULL_TIME', locationType: 'HYBRID', experienceLevel: 'MID', educationLevel: 'BACHELOR', salaryMin: 120000, salaryMax: 155000, skills: ['Product Strategy', 'Agile', 'SQL', 'A/B Testing', 'Roadmapping'], location: 'San Francisco, CA', status: 'PUBLISHED', description: 'Drive the product roadmap for our developer platform. Work closely with engineering, design, and customers to ship features that developers love.', requirements: '3+ years product management, technical background preferred, data-driven decision making', responsibilities: 'Define product roadmap, prioritize features, collaborate with engineering, run user research', benefits: 'Health and dental, 401k match, equity, hybrid flexibility' },
  { title: 'UX Designer', companyIdx: 0, department: 'Design', jobType: 'FULL_TIME', locationType: 'REMOTE', experienceLevel: 'MID', educationLevel: 'BACHELOR', salaryMin: 105000, salaryMax: 135000, skills: ['Figma', 'User Research', 'Prototyping', 'Design Systems', 'Accessibility'], status: 'PUBLISHED', description: 'Create intuitive and beautiful experiences for our developer tools. You will lead design projects from research through delivery.', requirements: '3+ years UX design experience, strong portfolio, experience with developer tools a plus', responsibilities: 'Conduct user research, create wireframes and prototypes, build and maintain design system, collaborate with PMs and engineers', benefits: 'Remote-first culture, health benefits, learning budget, conference attendance' },
  { title: 'Healthcare Data Analyst', companyIdx: 1, department: 'Analytics', jobType: 'FULL_TIME', locationType: 'HYBRID', experienceLevel: 'JUNIOR', educationLevel: 'BACHELOR', salaryMin: 70000, salaryMax: 90000, skills: ['SQL', 'Python', 'Tableau', 'HIPAA', 'Statistics'], location: 'Boston, MA', status: 'PUBLISHED', description: 'Analyze healthcare data to improve patient outcomes and operational efficiency. Work with clinical teams to surface actionable insights.', requirements: '1-2 years data analysis, familiarity with healthcare data standards, SQL proficiency', responsibilities: 'Build dashboards, analyze clinical data, create reports for leadership, ensure HIPAA compliance', benefits: 'Health insurance, tuition reimbursement, on-site gym, transit subsidy' },
  { title: 'Registered Nurse - Telehealth', companyIdx: 1, department: 'Clinical', jobType: 'PART_TIME', locationType: 'REMOTE', experienceLevel: 'MID', educationLevel: 'BACHELOR', salaryMin: 65000, salaryMax: 85000, skills: ['Patient Care', 'Telehealth', 'EHR Systems', 'Triage', 'Communication'], status: 'PUBLISHED', description: 'Provide virtual patient care through our telehealth platform. Triage patient concerns, provide education, and coordinate with physicians.', requirements: 'Active RN license, 2+ years clinical experience, telehealth experience preferred', responsibilities: 'Conduct virtual visits, triage patient concerns, document in EHR, coordinate care plans', benefits: 'Flexible scheduling, malpractice coverage, CEU reimbursement' },
  { title: 'Healthcare IT Project Manager', companyIdx: 1, department: 'IT', jobType: 'FULL_TIME', locationType: 'ON_SITE', experienceLevel: 'SENIOR', educationLevel: 'MASTER', salaryMin: 110000, salaryMax: 140000, skills: ['Project Management', 'EHR Implementation', 'Agile', 'HIPAA', 'Stakeholder Management'], location: 'Boston, MA', status: 'PUBLISHED', description: 'Lead EHR implementation and integration projects across our hospital network. Manage cross-functional teams and vendor relationships.', requirements: 'PMP or equivalent, 5+ years healthcare IT, EHR implementation experience', responsibilities: 'Manage project timelines, coordinate with clinical staff, oversee vendor deliverables, report to executive leadership', benefits: 'Comprehensive health plan, pension, paid parental leave, relocation assistance' },
  { title: 'Financial Analyst', companyIdx: 2, department: 'Finance', jobType: 'FULL_TIME', locationType: 'HYBRID', experienceLevel: 'ENTRY', educationLevel: 'BACHELOR', salaryMin: 65000, salaryMax: 85000, skills: ['Financial Modeling', 'Excel', 'Python', 'SQL', 'Bloomberg'], location: 'New York, NY', status: 'PUBLISHED', description: 'Support the finance team with financial modeling, forecasting, and analysis. Great opportunity for recent graduates to build a career in fintech.', requirements: 'Bachelor in Finance or related field, strong Excel skills, analytical mindset', responsibilities: 'Build financial models, prepare reports, analyze market data, support budgeting process', benefits: 'Competitive base, performance bonus, health insurance, professional development budget' },
  { title: 'Compliance Officer', companyIdx: 2, department: 'Legal & Compliance', jobType: 'FULL_TIME', locationType: 'ON_SITE', experienceLevel: 'SENIOR', educationLevel: 'MASTER', salaryMin: 120000, salaryMax: 155000, skills: ['Regulatory Compliance', 'Risk Assessment', 'AML/KYC', 'SOX', 'Audit'], location: 'New York, NY', status: 'PUBLISHED', description: 'Ensure regulatory compliance across our payment processing and financial services operations. Report directly to the Chief Compliance Officer.', requirements: 'CRCM or similar certification, 5+ years compliance experience in financial services', responsibilities: 'Develop compliance programs, conduct risk assessments, manage audits, train employees on regulations', benefits: 'Competitive salary, annual bonus, health and dental, commuter benefits' },
  { title: 'Backend Engineer - Payments', companyIdx: 2, department: 'Engineering', jobType: 'FULL_TIME', locationType: 'REMOTE', experienceLevel: 'MID', educationLevel: 'BACHELOR', salaryMin: 130000, salaryMax: 165000, skills: ['Java', 'Spring Boot', 'Kafka', 'PostgreSQL', 'Microservices'], status: 'PUBLISHED', isFeatured: true, description: 'Build and scale our core payment processing infrastructure. Work on systems that process millions of transactions daily with 99.99% uptime.', requirements: '3+ years backend engineering, experience with payment systems or high-throughput systems', responsibilities: 'Design and implement payment APIs, optimize transaction processing, ensure system reliability, participate in on-call rotation', benefits: 'Equity, unlimited PTO, health benefits, home office setup budget' },
  { title: 'Senior Graphic Designer', companyIdx: 3, department: 'Design', jobType: 'FULL_TIME', locationType: 'HYBRID', experienceLevel: 'SENIOR', educationLevel: 'BACHELOR', salaryMin: 90000, salaryMax: 120000, skills: ['Adobe Creative Suite', 'Brand Design', 'Typography', 'Motion Graphics', 'Illustration'], location: 'Los Angeles, CA', status: 'PUBLISHED', description: 'Lead visual design for high-profile client projects. Create brand identities, marketing materials, and digital assets that tell compelling stories.', requirements: '5+ years graphic design, strong portfolio with brand identity work, agency experience preferred', responsibilities: 'Lead client design projects, mentor junior designers, present concepts to clients, maintain design quality standards', benefits: 'Creative environment, client exposure, health benefits, design tool subscriptions' },
  { title: 'Motion Designer', companyIdx: 3, department: 'Design', jobType: 'CONTRACT', locationType: 'REMOTE', experienceLevel: 'MID', educationLevel: 'BACHELOR', salaryMin: 80000, salaryMax: 110000, skills: ['After Effects', 'Cinema 4D', 'Premiere Pro', 'Motion Graphics', 'Storyboarding'], status: 'PUBLISHED', description: 'Create engaging motion graphics and animations for client campaigns. Work on brand videos, social content, and interactive experiences.', requirements: '3+ years motion design, strong showreel, experience with 3D a plus', responsibilities: 'Create motion graphics, develop storyboards, collaborate with art directors, deliver final animations', benefits: 'Remote flexibility, portfolio-building projects, competitive day rate' },
  { title: 'Curriculum Developer', companyIdx: 4, department: 'Content', jobType: 'FULL_TIME', locationType: 'HYBRID', experienceLevel: 'MID', educationLevel: 'MASTER', salaryMin: 80000, salaryMax: 105000, skills: ['Curriculum Design', 'LMS Platforms', 'Instructional Design', 'Assessment Design', 'EdTech'], location: 'Austin, TX', status: 'PUBLISHED', description: 'Design and develop engaging online curricula for our K-12 and professional learning platforms. Create adaptive learning paths that meet diverse learner needs.', requirements: 'Master in Education or Instructional Design, 3+ years curriculum development', responsibilities: 'Design course curricula, create assessments, collaborate with subject matter experts, analyze learning outcomes', benefits: 'Education benefits, flexible schedule, health insurance, mission-driven work' },
  { title: 'EdTech Software Engineer', companyIdx: 4, department: 'Engineering', jobType: 'FULL_TIME', locationType: 'REMOTE', experienceLevel: 'MID', educationLevel: 'BACHELOR', salaryMin: 115000, salaryMax: 145000, skills: ['React', 'Python', 'Django', 'PostgreSQL', 'Redis'], status: 'PUBLISHED', description: 'Build the learning platform used by millions of students worldwide. Work on adaptive learning algorithms, real-time collaboration, and gamification features.', requirements: '3+ years full-stack development, experience with real-time systems preferred', responsibilities: 'Develop platform features, optimize performance, write tests, participate in architecture discussions', benefits: 'Remote work, equity, learning stipend, health benefits, summer Fridays' },
  { title: 'Marketing Intern', companyIdx: 4, department: 'Marketing', jobType: 'INTERNSHIP', locationType: 'ON_SITE', experienceLevel: 'ENTRY', educationLevel: 'BACHELOR', salaryMin: 20000, salaryMax: 30000, skills: ['Social Media', 'Content Writing', 'Canva', 'Analytics', 'Communication'], location: 'Austin, TX', status: 'PUBLISHED', description: 'Join our marketing team for a 3-month internship. Gain hands-on experience in content creation, social media management, and campaign analytics.', requirements: 'Current student or recent graduate, strong writing skills, social media savvy', responsibilities: 'Create social media content, write blog posts, analyze campaign metrics, assist with events', benefits: 'Mentorship, networking, stipend, potential full-time conversion' },
  { title: 'Logistics Operations Manager', companyIdx: 5, department: 'Operations', jobType: 'FULL_TIME', locationType: 'ON_SITE', experienceLevel: 'SENIOR', educationLevel: 'BACHELOR', salaryMin: 95000, salaryMax: 125000, skills: ['Supply Chain Management', 'Fleet Management', 'Process Optimization', 'SAP', 'Team Leadership'], location: 'Chicago, IL', status: 'PUBLISHED', description: 'Manage daily logistics operations across our Midwest distribution network. Lead a team of 30+ warehouse and delivery staff.', requirements: '5+ years operations management, logistics or supply chain background, leadership experience', responsibilities: 'Oversee warehouse operations, optimize delivery routes, manage team performance, report on KPIs', benefits: 'Health insurance, 401k with match, company vehicle, performance bonuses' },
  { title: 'Fleet Sustainability Analyst', companyIdx: 5, department: 'Sustainability', jobType: 'FULL_TIME', locationType: 'HYBRID', experienceLevel: 'JUNIOR', educationLevel: 'BACHELOR', salaryMin: 60000, salaryMax: 80000, skills: ['Data Analysis', 'Sustainability', 'Excel', 'Tableau', 'Carbon Accounting'], location: 'Chicago, IL', status: 'PUBLISHED', description: 'Track and improve the environmental impact of our delivery fleet. Analyze emissions data, identify optimization opportunities, and report on sustainability metrics.', requirements: '1-2 years data analysis, passion for sustainability, knowledge of carbon accounting a plus', responsibilities: 'Monitor fleet emissions, create sustainability reports, research green technologies, support certification efforts', benefits: 'Mission-driven work, health benefits, transit pass, volunteer days' },
  { title: 'Data Engineer', companyIdx: 6, department: 'Engineering', jobType: 'FULL_TIME', locationType: 'REMOTE', experienceLevel: 'MID', educationLevel: 'BACHELOR', salaryMin: 130000, salaryMax: 165000, skills: ['Python', 'Spark', 'Airflow', 'dbt', 'Snowflake'], status: 'PUBLISHED', isFeatured: true, description: 'Build and maintain our data infrastructure powering real-time analytics for enterprise clients. Work with petabyte-scale datasets.', requirements: '3+ years data engineering, experience with modern data stack, strong SQL skills', responsibilities: 'Build data pipelines, optimize query performance, maintain data quality, collaborate with data scientists', benefits: 'Fully remote, equity, health benefits, conference budget, home office stipend' },
  { title: 'Machine Learning Engineer', companyIdx: 6, department: 'AI Research', jobType: 'FULL_TIME', locationType: 'REMOTE', experienceLevel: 'SENIOR', educationLevel: 'MASTER', salaryMin: 160000, salaryMax: 210000, skills: ['Python', 'PyTorch', 'MLOps', 'Kubernetes', 'NLP'], status: 'PUBLISHED', isUrgent: true, description: 'Design and deploy production ML models for our predictive analytics platform. Work on cutting-edge NLP and recommendation systems.', requirements: 'MS/PhD in CS or related field, 5+ years ML engineering, experience deploying models at scale', responsibilities: 'Train and deploy ML models, build MLOps infrastructure, collaborate with product teams, publish research', benefits: 'Top-of-market compensation, equity, research time, conference sponsorship, sabbatical program' },
  { title: 'AI Product Analyst Intern', companyIdx: 6, department: 'Product', jobType: 'INTERNSHIP', locationType: 'HYBRID', experienceLevel: 'ENTRY', educationLevel: 'BACHELOR', salaryMin: 25000, salaryMax: 35000, skills: ['Python', 'SQL', 'Statistics', 'Communication', 'Jupyter'], location: 'Seattle, WA', status: 'PUBLISHED', description: 'Support the product team with data analysis and market research. Learn how AI products are built and shipped at a fast-growing startup.', requirements: 'Current student in CS, Statistics, or related field, basic Python and SQL', responsibilities: 'Analyze product metrics, conduct competitor research, create presentations, assist with A/B tests', benefits: 'Mentorship from senior leaders, housing stipend, team events, return offer potential' },
  { title: 'Construction Project Engineer', companyIdx: 7, department: 'Engineering', jobType: 'FULL_TIME', locationType: 'ON_SITE', experienceLevel: 'MID', educationLevel: 'BACHELOR', salaryMin: 85000, salaryMax: 110000, skills: ['AutoCAD', 'BIM', 'Project Planning', 'Cost Estimation', 'Safety Compliance'], location: 'Denver, CO', status: 'PUBLISHED', description: 'Manage engineering aspects of commercial construction projects. Coordinate with architects, subcontractors, and clients.', requirements: '3+ years construction engineering, PE license preferred, BIM proficiency', responsibilities: 'Review plans and specs, manage RFIs and submittals, coordinate with subcontractors, ensure quality and safety', benefits: 'Health insurance, vehicle allowance, professional development, performance bonus' },
  { title: 'BIM Coordinator', companyIdx: 7, department: 'Technology', jobType: 'FULL_TIME', locationType: 'HYBRID', experienceLevel: 'JUNIOR', educationLevel: 'BACHELOR', salaryMin: 65000, salaryMax: 85000, skills: ['Revit', 'Navisworks', 'BIM 360', 'Clash Detection', 'Point Cloud'], location: 'Denver, CO', status: 'PUBLISHED', description: 'Coordinate BIM models across disciplines for our commercial construction projects. Ensure model accuracy and facilitate clash detection.', requirements: '1-2 years BIM experience, proficiency in Revit and Navisworks, construction background', responsibilities: 'Manage BIM models, run clash detection, coordinate with design teams, maintain BIM standards', benefits: 'Training budget, health benefits, growth opportunities, team outings' },
  { title: 'Safety Manager', companyIdx: 7, department: 'Safety', jobType: 'FULL_TIME', locationType: 'ON_SITE', experienceLevel: 'SENIOR', educationLevel: 'BACHELOR', salaryMin: 90000, salaryMax: 115000, skills: ['OSHA', 'Safety Training', 'Risk Assessment', 'Incident Investigation', 'Construction Safety'], location: 'Denver, CO', status: 'PUBLISHED', description: 'Develop and implement safety programs across all construction sites. Ensure compliance with OSHA regulations and maintain zero-incident culture.', requirements: 'CSP or CHST certification, 5+ years construction safety, OSHA 30 required', responsibilities: 'Conduct safety audits, develop training programs, investigate incidents, maintain safety records', benefits: 'Company truck, health insurance, certification support, quarterly safety bonuses' },
  { title: 'DevOps Engineer', companyIdx: 0, department: 'Engineering', jobType: 'FULL_TIME', locationType: 'REMOTE', experienceLevel: 'MID', educationLevel: 'BACHELOR', salaryMin: 130000, salaryMax: 165000, skills: ['Kubernetes', 'Docker', 'Terraform', 'CI/CD', 'AWS'], status: 'PUBLISHED', description: 'Build and maintain our cloud infrastructure and deployment pipelines. You will be responsible for reliability, scalability, and developer productivity.', requirements: '3+ years DevOps/SRE experience, strong Linux fundamentals, IaC expertise', responsibilities: 'Manage cloud infrastructure, build CI/CD pipelines, monitor system health, implement security best practices', benefits: 'Remote-first, equity, unlimited PTO, health benefits, on-call compensation' },
  { title: 'VP of Engineering', companyIdx: 0, department: 'Engineering', jobType: 'FULL_TIME', locationType: 'HYBRID', experienceLevel: 'EXECUTIVE', educationLevel: 'MASTER', salaryMin: 220000, salaryMax: 300000, skills: ['Engineering Leadership', 'System Architecture', 'Team Building', 'Strategic Planning', 'Stakeholder Management'], location: 'San Francisco, CA', status: 'PUBLISHED', isFeatured: true, description: 'Lead our 50-person engineering organization through our next phase of growth. Report directly to the CEO and shape the technical vision.', requirements: '10+ years engineering experience with 5+ years leading teams of 30+, track record of scaling organizations', responsibilities: 'Set technical strategy, hire and develop engineering leaders, manage engineering budget, represent engineering to board', benefits: 'Executive compensation package, significant equity, health benefits, executive coaching' },
];

const BLOG_POSTS = [
  {
    title: 'How to Write an ATS-Friendly Resume',
    slug: 'how-to-write-ats-friendly-resume',
    category: 'Resume Tips',
    tags: ['resume', 'ATS', 'job search', 'career advice'],
    excerpt: 'Learn how to optimize your resume to pass Applicant Tracking Systems and land more interviews.',
    content: `Writing an ATS-friendly resume is one of the most critical steps in your job search. Applicant Tracking Systems are used by over 90% of large employers to screen resumes before a human ever sees them. Here is how to ensure your resume makes it through.

First, use a clean, simple format. Avoid tables, text boxes, headers and footers, and graphics. ATS software reads your resume top-to-bottom, left-to-right, and complex formatting can confuse the parser. Stick to standard section headings like "Work Experience," "Education," and "Skills."

Second, tailor your keywords to the job description. Read the posting carefully and incorporate relevant terms naturally throughout your resume. If the job asks for "project management" experience, use that exact phrase rather than a synonym. However, avoid keyword stuffing -- your resume should still read naturally.

Third, use standard file formats. PDF is generally safe, but some older systems prefer .docx. When in doubt, check the application instructions. Name your file professionally: "FirstName-LastName-Resume.pdf" works well.

Fourth, include quantifiable achievements. Instead of "managed a team," write "managed a team of 12 engineers, delivering 3 major product launches on time." Numbers stand out to both ATS systems and human reviewers.

Fifth, keep your formatting consistent. Use the same font throughout, standard bullet points, and clear date formatting (Month Year - Month Year). Consistent formatting helps the ATS correctly parse your employment timeline.

Finally, always proofread. Spelling errors can cause ATS mismatches -- if you misspell a key technology or skill, the system may not recognize it. Run spell check and have someone else review your resume before submitting.

By following these guidelines, you will significantly increase your chances of getting past the initial screening and into the hands of a recruiter who can appreciate your qualifications.`,
  },
  {
    title: 'Top 10 Interview Questions and How to Answer Them',
    slug: 'top-10-interview-questions-how-to-answer',
    category: 'Interviews',
    tags: ['interviews', 'career advice', 'preparation', 'tips'],
    excerpt: 'Master the most common interview questions with proven frameworks and example answers.',
    content: `Preparing for interviews can be stressful, but knowing what to expect makes all the difference. Here are the ten questions you are most likely to encounter and strategies for answering them effectively.

"Tell me about yourself." This is your elevator pitch. Structure it as: present role, past relevant experience, and future goals that align with the position. Keep it under two minutes and professional -- this is not a life story.

"Why do you want to work here?" Research the company thoroughly. Reference specific products, values, or recent news. Show that you have done your homework and explain how your goals align with the company mission.

"What is your greatest strength?" Choose a strength relevant to the role and back it up with a specific example. Instead of saying "I am a hard worker," describe a project where your dedication led to measurable results.

"What is your greatest weakness?" Be honest but strategic. Choose a real weakness you are actively working to improve. Describe the steps you are taking to address it. Avoid cliche answers like "I am a perfectionist."

"Where do you see yourself in five years?" Show ambition while being realistic. Demonstrate that you have thought about your career trajectory and that this role is a logical step in your plan.

"Tell me about a challenge you faced at work." Use the STAR method: Situation, Task, Action, Result. Choose a relevant challenge, explain what you did, and quantify the outcome whenever possible.

"Why are you leaving your current job?" Stay positive. Focus on what you are moving toward rather than what you are running from. Mention growth opportunities, new challenges, or alignment with your career goals.

"What are your salary expectations?" Research market rates before the interview. Provide a range based on your research, and express willingness to discuss based on the total compensation package.

"Do you have any questions for us?" Always say yes. Ask about team culture, growth opportunities, success metrics for the role, or the interviewer's own experience at the company. This shows genuine interest.

"Why should we hire you?" Summarize your key qualifications, demonstrate your understanding of the role, and articulate the unique value you bring. This is your closing argument, so make it count.

Practice these answers out loud, but do not memorize scripts. You want to sound prepared but natural. Record yourself on video to check your body language and pace.`,
  },
  {
    title: 'Remote Work: Pros, Cons, and Best Practices',
    slug: 'remote-work-pros-cons-best-practices',
    category: 'Work Culture',
    tags: ['remote work', 'productivity', 'work-life balance', 'tips'],
    excerpt: 'A comprehensive guide to thriving in a remote work environment, from setting up your workspace to maintaining work-life balance.',
    content: `Remote work has transformed from a perk to a standard option for millions of knowledge workers. Whether you are new to working from home or a seasoned remote professional, understanding the trade-offs and best practices is essential.

The benefits of remote work are significant. You eliminate commute time, which Americans average at 55 minutes per day. You gain flexibility to structure your day around your peak productivity hours. Many people find they are more productive at home without the constant interruptions of an open office. You also gain access to a global job market -- your next opportunity does not have to be within driving distance.

However, remote work comes with genuine challenges. Isolation is the most commonly reported downside. Without casual office interactions, it is easy to feel disconnected from your team and company culture. Communication can become more difficult when you cannot just walk over to a colleague's desk. The boundary between work and personal life can blur, leading to burnout.

To thrive remotely, start with your workspace. Dedicate a specific area for work, even if it is a corner of a room. Invest in a good chair and monitor -- your body will thank you. Ensure reliable internet and consider a backup hotspot for important meetings.

Establish a routine. Start and end work at consistent times. Create rituals that signal the beginning and end of your workday, such as a morning walk before sitting down or shutting your laptop and changing clothes when you finish.

Over-communicate with your team. In remote settings, information does not flow as naturally. Share updates proactively, document decisions in writing, and use async communication tools effectively. But also protect deep work time by blocking focus hours on your calendar.

Prioritize social connection. Schedule virtual coffee chats with colleagues, join team social events, and if possible, attend in-person gatherings when your company offers them. Building relationships remotely requires intentional effort.

Finally, take care of your health. Move regularly throughout the day, maintain social connections outside of work, and set firm boundaries around your working hours. Remote work is sustainable only if you protect your well-being.`,
  },
  {
    title: 'Negotiating Your Salary: A Complete Guide',
    slug: 'negotiating-your-salary-complete-guide',
    category: 'Career Growth',
    tags: ['salary', 'negotiation', 'career advice', 'compensation'],
    excerpt: 'Learn proven negotiation tactics to maximize your compensation package, from research to closing the deal.',
    content: `Salary negotiation is one of the most impactful skills you can develop in your career. Research shows that failing to negotiate your starting salary can cost you over a million dollars over the course of your career due to compounding raises and retirement contributions.

Start with research. Before any negotiation, know your market value. Use resources like Glassdoor, Levels.fyi, Payscale, and industry surveys to understand the compensation range for your role, level, and location. Talk to peers in similar positions if you can. The more data points you have, the stronger your position.

Timing matters. The best time to negotiate is after you have received an offer but before you have accepted it. At this point, the company has already decided they want you -- you have maximum leverage. For raises, time your request after a major accomplishment or during the annual review cycle.

Never share your current salary or be the first to name a number if you can avoid it. When asked about expectations, you can say something like "I am looking for compensation that reflects the market rate for this role and my experience level. I would love to learn more about your budget for this position."

When you receive an offer, express enthusiasm but ask for time to review it. A simple "Thank you so much -- I am really excited about this opportunity. I would like to take a day or two to review the full package" is perfectly professional.

Negotiate the total package, not just base salary. Consider equity, signing bonus, annual bonus, remote work flexibility, vacation time, professional development budget, and other benefits. Sometimes companies have more flexibility on these items than on base salary.

Practice your negotiation conversation beforehand. Role-play with a friend or career coach. Have your talking points ready: your market research, your unique value proposition, and specific accomplishments that justify your ask.

Be collaborative, not combative. Frame the negotiation as finding a package that works for both sides. Use language like "Based on my research and the value I'll bring to the team, I was hoping we could discuss..." rather than making demands.

Know your walk-away point. Before entering any negotiation, decide the minimum you would accept. If the final offer falls below that, be prepared to decline professionally and respectfully.

Get the final agreement in writing. Once you have reached an agreement, ask for an updated offer letter before accepting. Verbal agreements can be misremembered, so having everything documented protects both parties.`,
  },
  {
    title: 'Career Change at 30: A Step-by-Step Guide',
    slug: 'career-change-at-30-step-by-step-guide',
    category: 'Career Growth',
    tags: ['career change', 'career transition', 'personal development', 'planning'],
    excerpt: 'Thinking about switching careers? This practical guide walks you through the process of making a successful career transition.',
    content: `Changing careers at 30 or any age can feel daunting, but it is more common and achievable than you might think. The average person changes careers 5 to 7 times during their working life. Here is a structured approach to making your transition successfully.

Start with self-assessment. Before jumping into a new field, understand what you want to change and why. Are you unhappy with the work itself, the company culture, the industry, or something else? Sometimes a lateral move within your current field addresses the root issue without requiring a complete career overhaul.

Identify your transferable skills. You have more relevant experience than you think. Skills like project management, communication, data analysis, leadership, and problem-solving transfer across industries. Make a comprehensive list of your skills and match them against requirements in your target field.

Research your target career thoroughly. Talk to people already doing the work you want to do. Conduct informational interviews -- reach out on LinkedIn and ask for 20-minute conversations. Ask about their daily responsibilities, what they love and dislike about the work, and what advice they would give to someone transitioning into the field.

Build a bridge, not a wall. You do not need to start from scratch. Look for roles that combine your existing expertise with your new interest. For example, a teacher moving into corporate learning and development leverages their educational skills in a business context.

Invest in targeted learning. You may need to fill skill gaps, but be strategic about it. A bootcamp, certification, or online course may be more efficient than going back for another degree. Focus on the minimum viable qualification to get your foot in the door.

Start building experience before you leave your current job. Volunteer for relevant projects, freelance on weekends, contribute to open source, or start a side project. Real-world experience speaks louder than credentials.

Update your professional brand. Rewrite your resume and LinkedIn profile to emphasize transferable skills and target-relevant experience. Craft a compelling narrative about why you are making this change -- hiring managers want to understand your motivation.

Build your financial runway. Career transitions often involve a temporary income reduction. Save enough to cover 6 to 12 months of expenses, or plan your transition so you move directly from one role to another.

Be patient and persistent. Career changes rarely happen overnight. Set realistic timelines, celebrate small wins, and remember that every step forward -- even small ones -- brings you closer to your goal.`,
  },
  {
    title: 'Building Your Personal Brand on LinkedIn',
    slug: 'building-personal-brand-linkedin',
    category: 'Personal Branding',
    tags: ['LinkedIn', 'personal brand', 'networking', 'social media'],
    excerpt: 'Transform your LinkedIn presence from a digital resume into a powerful personal brand that attracts opportunities.',
    content: `LinkedIn has evolved from a simple job board into the most important professional networking platform in the world. With over 900 million users, it is where recruiters search for candidates, professionals share insights, and business relationships are formed. Here is how to build a personal brand that stands out.

Start with your profile foundation. Your headline is the most visible element -- do not just list your job title. Instead, communicate the value you provide. Compare "Software Engineer at CompanyX" with "Senior Engineer Building Scalable Payment Systems | TypeScript, Distributed Systems, AWS." The second version tells people exactly what you do and what you are good at.

Your profile photo matters more than you think. Profiles with photos receive 21 times more views. Use a professional headshot with good lighting, a clean background, and a friendly expression. Your banner image is prime real estate -- use it to reinforce your brand with a relevant image or custom graphic.

Write a compelling About section. This is your story in your own words. Describe who you are, what you do, who you help, and what drives you. Write in first person and let your personality come through. Include a call to action at the end, such as inviting people to connect or visit your portfolio.

Create content consistently. You do not need to post daily, but aim for 2 to 3 times per week. Share your expertise through posts, articles, and comments. Topics can include lessons learned, industry insights, book recommendations, or career advice. Authentic, experience-based content performs better than generic advice.

Engage with others strategically. Leave thoughtful comments on posts from people in your industry. This is often more effective than posting your own content because you get visibility from their audience. A substantive comment can lead to new connections and opportunities.

Build your network intentionally. Connect with people you have met, colleagues, industry peers, and thought leaders. Always include a personalized note with connection requests. Quality connections matter more than quantity -- focus on building genuine relationships.

Seek and give recommendations. Recommendations from colleagues and managers add credibility to your profile. Offer to write recommendations for others first -- most people will reciprocate. Focus on specific projects and measurable outcomes.

Use LinkedIn features to your advantage. Turn on the "Open to Work" feature (visible to recruiters only if you prefer). Follow companies you are interested in. Join relevant groups and participate in discussions. Use the Featured section to showcase your best work.

Measure and adjust. LinkedIn provides analytics on profile views, post impressions, and search appearances. Track these metrics monthly and adjust your strategy based on what resonates with your audience.`,
  },
  {
    title: 'The Future of AI in Recruitment',
    slug: 'future-of-ai-in-recruitment',
    category: 'Industry Trends',
    tags: ['AI', 'recruitment', 'technology', 'future of work', 'HR tech'],
    excerpt: 'Explore how artificial intelligence is transforming every stage of the recruitment process, from sourcing to onboarding.',
    content: `Artificial intelligence is fundamentally reshaping how companies find, evaluate, and hire talent. From resume screening to predictive analytics, AI is making recruitment faster, more efficient, and potentially more equitable. Here is what the future looks like.

AI-powered sourcing is already mainstream. Tools can now scan millions of profiles across multiple platforms to identify candidates who match specific criteria -- even passive candidates who are not actively job searching. These systems go beyond keyword matching to understand skills, career trajectories, and cultural fit signals.

Resume screening has been transformed by natural language processing. Modern ATS systems can understand context, recognize equivalent skills (Python developer vs. Python engineer), and score candidates based on their overall fit rather than just keyword density. This helps reduce the time recruiters spend on initial screening from hours to minutes.

Chatbots and conversational AI are improving the candidate experience. They can answer frequently asked questions, schedule interviews, provide application status updates, and collect initial screening information 24 hours a day, 7 days a week. This keeps candidates engaged and reduces time-to-hire.

Predictive analytics is helping companies make better hiring decisions. By analyzing historical data on successful employees, AI can identify patterns that correlate with job performance and retention. This can help reduce bias in hiring by focusing on data-driven indicators rather than subjective impressions.

However, AI in recruitment raises important ethical questions. Algorithmic bias is a real concern -- if training data reflects historical biases, the AI will perpetuate them. Companies must audit their AI tools regularly, ensure diverse training data, and maintain human oversight in final decisions.

The role of the recruiter is evolving, not disappearing. AI handles routine tasks like screening and scheduling, freeing recruiters to focus on relationship building, candidate experience, and strategic workforce planning. The most effective approach combines AI efficiency with human judgment and empathy.

Video interview analysis is another growing area. AI can analyze tone, word choice, and response patterns during recorded interviews to provide additional data points for hiring decisions. While controversial, when used as one input among many, it can help reduce bias in unstructured interviews.

Looking ahead, expect to see more personalized job recommendations for seekers, skills-based hiring replacing degree requirements, and real-time labor market intelligence helping companies make competitive offers. The companies that succeed will be those that use AI to augment human decision-making while maintaining transparency and fairness.

For job seekers, understanding how AI works in recruitment is increasingly important. Optimize your profiles for AI screening, but remember that authenticity and genuine skill development will always matter more than gaming algorithms.`,
  },
  {
    title: 'How to Network Effectively in Tech',
    slug: 'how-to-network-effectively-in-tech',
    category: 'Networking',
    tags: ['networking', 'tech industry', 'career development', 'community'],
    excerpt: 'Practical networking strategies for introverts and extroverts alike, specifically tailored for the tech industry.',
    content: `Networking is often cited as the single most effective way to find job opportunities, yet it remains one of the most uncomfortable activities for many tech professionals. The good news is that effective networking does not require you to be an extrovert or attend awkward cocktail parties. Here are practical strategies that work.

Reframe your mindset. Networking is not about collecting business cards or asking for favors. It is about building genuine relationships with people who share your professional interests. When you approach networking as learning and relationship building, it becomes natural and enjoyable.

Start with your existing network. You already know more people than you realize -- former classmates, colleagues, project collaborators, open source contributors, and even people you interact with online. Reconnect with them before trying to expand your network.

Contribute to technical communities. The best networking in tech happens through shared work and knowledge. Contribute to open source projects, answer questions on Stack Overflow, write technical blog posts, or give talks at local meetups. When you help others, relationships form naturally.

Attend events strategically. You do not need to attend every meetup and conference. Choose events aligned with your interests and career goals. Before attending, research the speakers and attendees. Prepare a few conversation starters related to the event topic.

Master the informational interview. Reach out to people in roles or companies you are interested in and ask for a 20-minute conversation. Most people are happy to share their experience. Come prepared with specific questions, listen more than you talk, and always follow up with a thank-you note.

Use LinkedIn and Twitter effectively. Follow and engage with thought leaders in your space. Share and comment on their content with substantive thoughts. Direct messages can open doors, but keep them short, specific, and focused on mutual interest rather than asking for something.

Build in public. Share your learning journey, side projects, and professional insights on social media. This attracts like-minded professionals and creates conversation starters. You do not need a massive following -- even a small engaged audience can lead to meaningful connections.

Follow up and stay in touch. The real value of networking comes from maintaining relationships over time. After meeting someone, send a follow-up message within 48 hours. Share articles they might find interesting, congratulate them on achievements, or simply check in periodically.

Give before you ask. The most effective networkers focus on being helpful. Make introductions, share opportunities, provide feedback on projects, or offer your expertise. When you need help, people who have experienced your generosity will be eager to reciprocate.

Be patient. Strong professional networks take years to build. Focus on consistency rather than intensity. A few meaningful interactions each week will compound into a powerful network over time.`,
  },
];

const COURSES = [
  { id: 'seed-course-resume', title: 'Resume Writing Masterclass', description: 'Learn to craft compelling resumes that pass ATS screening and impress hiring managers. Covers formatting, keyword optimization, achievement-based writing, and industry-specific strategies.', category: 'Career Skills', level: 'BEGINNER', format: 'VIDEO', duration: '3 hours', isPremium: false, provider: 'OpenHire Academy' },
  { id: 'seed-course-interview', title: 'Interview Skills Bootcamp', description: 'Master behavioral, technical, and case interviews with proven frameworks. Includes mock interview sessions, STAR method deep dives, and salary negotiation tactics.', category: 'Career Skills', level: 'INTERMEDIATE', format: 'INTERACTIVE', duration: '6 hours', isPremium: true, provider: 'OpenHire Academy' },
  { id: 'seed-course-leadership', title: 'Leadership Fundamentals', description: 'Develop essential leadership skills for new and aspiring managers. Covers communication, delegation, conflict resolution, team building, and performance management.', category: 'Management', level: 'BEGINNER', format: 'VIDEO', duration: '4 hours', isPremium: false, provider: 'OpenHire Academy' },
  { id: 'seed-course-data', title: 'Data Analytics Basics', description: 'Get started with data analytics using Excel, SQL, and Tableau. Learn to clean data, create visualizations, and communicate insights to stakeholders.', category: 'Technical', level: 'BEGINNER', format: 'INTERACTIVE', duration: '8 hours', isPremium: false, provider: 'OpenHire Academy' },
  { id: 'seed-course-pm', title: 'Project Management Essentials', description: 'Learn core project management methodologies including Agile, Scrum, and Waterfall. Covers planning, execution, risk management, and stakeholder communication.', category: 'Management', level: 'INTERMEDIATE', format: 'VIDEO', duration: '5 hours', isPremium: true, provider: 'OpenHire Academy' },
];

// ============================================================
// MAIN SEED FUNCTION
// ============================================================

export async function main() {
  console.log('Starting comprehensive database seed...\n');

  // ----------------------------------------------------------
  // 1. SUBSCRIPTION PLANS
  // ----------------------------------------------------------
  const planData: Array<{ tier: SubscriptionTier; role: Role; name: string; price: number; features: object; limits: object }> = [
    { tier: 'FREE', role: 'JOB_SEEKER', name: 'Free', price: 0, features: { jobAlerts: true, savedJobs: true, basicProfile: true, standardResume: true }, limits: { applicationsPerMonth: 20, savedJobs: 50, resumes: 1, aiMatches: 0 } },
    { tier: 'PRO', role: 'JOB_SEEKER', name: 'Pro', price: 9.99, features: { jobAlerts: true, savedJobs: true, basicProfile: true, standardResume: true, aiOptimization: true, coverLetterBuilder: true, interviewPrep: true }, limits: { applicationsPerMonth: 100, savedJobs: 500, resumes: 5, aiMatches: 50 } },
    { tier: 'PREMIUM', role: 'JOB_SEEKER', name: 'Premium', price: 19.99, features: { jobAlerts: true, savedJobs: true, basicProfile: true, standardResume: true, aiOptimization: true, coverLetterBuilder: true, interviewPrep: true, prioritySupport: true, profileBoost: true }, limits: { applicationsPerMonth: -1, savedJobs: -1, resumes: 20, aiMatches: 200 } },
    { tier: 'FREE', role: 'RECRUITER', name: 'Free', price: 0, features: { postJobs: true, basicReporting: true }, limits: { activeJobs: 2, applicantDatabase: 0, integrations: 0 } },
    { tier: 'PRO', role: 'RECRUITER', name: 'Pro', price: 49.99, features: { postJobs: true, basicReporting: true, advancedSearch: true, aiRanking: true, videoInterviews: true, bulkOperations: true }, limits: { activeJobs: 10, applicantDatabase: 5000, integrations: 5 } },
    { tier: 'BUSINESS', role: 'RECRUITER', name: 'Business', price: 149.99, features: { postJobs: true, basicReporting: true, advancedSearch: true, aiRanking: true, videoInterviews: true, bulkOperations: true, customPipeline: true, apiAccess: true }, limits: { activeJobs: 50, applicantDatabase: 50000, integrations: 20 } },
    { tier: 'FREE', role: 'CAREER_COUNSELOR', name: 'Counselor Free', price: 0, features: { sessions: true }, limits: { sessionsPerMonth: 10 } },
    { tier: 'PRO', role: 'CAREER_COUNSELOR', name: 'Counselor Pro', price: 29.99, features: { sessions: true, analytics: true, marketing: true }, limits: { sessionsPerMonth: 100 } },
  ];

  const plans: Record<string, string> = {};
  for (const p of planData) {
    const plan = await prisma.subscriptionPlan.upsert({
      where: { tier_role: { tier: p.tier, role: p.role } },
      update: {},
      create: { tier: p.tier, role: p.role, name: p.name, price: p.price, interval: 'month', features: p.features, limits: p.limits },
    });
    plans[`${p.tier}_${p.role}`] = plan.id;
  }
  console.log(`✓ Created ${planData.length} subscription plans`);

  // ----------------------------------------------------------
  // 2. ADMIN USER
  // ----------------------------------------------------------
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: { passwordHash: PASSWORD_HASH },
    create: {
      email: 'admin@example.com',
      passwordHash: PASSWORD_HASH,
      role: 'ADMIN',
      emailVerified: true,
      status: 'ACTIVE',
      profile: { create: { firstName: 'Admin', lastName: 'User', phone: '+1-555-0100', location: 'San Francisco, CA' } },
      subscription: { create: { planId: plans['FREE_JOB_SEEKER'], status: 'ACTIVE', currentPeriodStart: now, currentPeriodEnd: periodEnd } },
    },
  });
  console.log('✓ Created admin user');

  // ----------------------------------------------------------
  // 3. COMPANIES
  // ----------------------------------------------------------
  const companyRecords = [];
  for (const c of COMPANIES) {
    const s = slug(c.name);
    const company = await prisma.company.upsert({
      where: { slug: s },
      update: {},
      create: {
        name: c.name, slug: s, website: c.website, industry: c.industry, size: c.size,
        description: c.description, founded: c.founded, location: c.location,
        isVerified: true, rating: 3.5 + Math.random() * 1.5,
      },
    });
    companyRecords.push(company);
  }
  console.log(`✓ Created ${companyRecords.length} companies`);

  // ----------------------------------------------------------
  // 4. RECRUITER USERS
  // ----------------------------------------------------------
  const recruiterUsers = [];
  for (const r of RECRUITER_DATA) {
    const user = await prisma.user.upsert({
      where: { email: r.email },
      update: { passwordHash: PASSWORD_HASH },
      create: {
        email: r.email, passwordHash: PASSWORD_HASH, role: 'RECRUITER', emailVerified: true, status: 'ACTIVE',
        profile: { create: { firstName: r.first, lastName: r.last, phone: r.phone, location: r.location, headline: r.headline } },
        subscription: { create: { planId: plans['PRO_RECRUITER'], status: 'ACTIVE', currentPeriodStart: now, currentPeriodEnd: periodEnd } },
      },
    });
    recruiterUsers.push(user);

    // Add recruiter as company member
    const company = companyRecords[r.companyIdx];
    await prisma.companyMember.upsert({
      where: { companyId_userId: { companyId: company.id, userId: user.id } },
      update: {},
      create: { companyId: company.id, userId: user.id, role: 'RECRUITER' },
    });
  }
  // Also add admin as OWNER of first company
  await prisma.companyMember.upsert({
    where: { companyId_userId: { companyId: companyRecords[0].id, userId: adminUser.id } },
    update: {},
    create: { companyId: companyRecords[0].id, userId: adminUser.id, role: 'OWNER' },
  });
  console.log(`✓ Created ${recruiterUsers.length} recruiters with company memberships`);

  // ----------------------------------------------------------
  // 5. JOB SEEKER USERS
  // ----------------------------------------------------------
  const seekerUsers = [];
  for (let i = 0; i < SEEKER_DATA.length; i++) {
    const s = SEEKER_DATA[i];
    const user = await prisma.user.upsert({
      where: { email: s.email },
      update: { passwordHash: PASSWORD_HASH },
      create: {
        email: s.email, passwordHash: PASSWORD_HASH, role: 'JOB_SEEKER', emailVerified: true, status: 'ACTIVE',
        profile: {
          create: {
            firstName: s.first, lastName: s.last, location: s.location, headline: s.headline,
            summary: s.summary, phone: `+1-555-01${String(i + 10).padStart(2, '0')}`,
            isOpenToWork: s.isOpen, expectedSalaryMin: s.salaryMin, expectedSalaryMax: s.salaryMax,
            completionScore: 60 + Math.floor(Math.random() * 40),
          },
        },
        subscription: {
          create: {
            planId: i < 5 ? plans['PRO_JOB_SEEKER'] : plans['FREE_JOB_SEEKER'],
            status: 'ACTIVE', currentPeriodStart: now, currentPeriodEnd: periodEnd,
          },
        },
      },
    });
    seekerUsers.push(user);

    // Add skills for this user
    for (const sk of s.skills) {
      await prisma.userSkill.upsert({
        where: { userId_name: { userId: user.id, name: sk } },
        update: {},
        create: { userId: user.id, name: sk, proficiency: ['INTERMEDIATE', 'ADVANCED', 'EXPERT'][Math.floor(Math.random() * 3)], yearsOfExp: 1 + Math.floor(Math.random() * 8) },
      });
    }
  }
  console.log(`✓ Created ${seekerUsers.length} job seekers with skills`);

  // ----------------------------------------------------------
  // 6. CAREER COUNSELORS
  // ----------------------------------------------------------
  const counselorUsers = [];
  const counselorProfiles = [];
  for (const c of COUNSELOR_DATA) {
    const user = await prisma.user.upsert({
      where: { email: c.email },
      update: { passwordHash: PASSWORD_HASH },
      create: {
        email: c.email, passwordHash: PASSWORD_HASH, role: 'CAREER_COUNSELOR', emailVerified: true, status: 'ACTIVE',
        profile: { create: { firstName: c.first, lastName: c.last, phone: c.phone, location: c.location, headline: c.headline, summary: c.summary } },
        subscription: { create: { planId: plans['FREE_CAREER_COUNSELOR'], status: 'ACTIVE', currentPeriodStart: now, currentPeriodEnd: periodEnd } },
      },
    });
    counselorUsers.push(user);

    // Counselor profile
    const existing = await prisma.counselorProfile.findUnique({ where: { userId: user.id } });
    let profile;
    if (existing) {
      profile = existing;
    } else {
      profile = await prisma.counselorProfile.create({
        data: {
          userId: user.id, bio: c.bio, specialties: c.specialties, credentials: c.credentials,
          yearsExperience: c.yearsExp, isApproved: true, isFeatured: true, averageRating: 4.5 + Math.random() * 0.5,
          totalReviews: 20 + Math.floor(Math.random() * 30), totalSessions: 50 + Math.floor(Math.random() * 100),
          pricing: { resume_review: 99, career_advice: 149, interview_prep: 129, salary_negotiation: 179 },
        },
      });
    }
    counselorProfiles.push(profile);

    // Availability (Mon-Fri 9-5)
    for (let day = 1; day <= 5; day++) {
      const avail = await prisma.counselorAvailability.findFirst({
        where: { counselorId: profile.id, dayOfWeek: day },
      });
      if (!avail) {
        await prisma.counselorAvailability.create({
          data: { counselorId: profile.id, dayOfWeek: day, startTime: '09:00', endTime: '17:00', isAvailable: true },
        });
      }
    }
  }
  console.log(`✓ Created ${counselorUsers.length} career counselors with profiles & availability`);

  // ----------------------------------------------------------
  // 7. JOBS
  // ----------------------------------------------------------
  const jobRecords = [];
  for (const j of JOBS_DATA) {
    const company = companyRecords[j.companyIdx];
    const recruiter = recruiterUsers[Math.min(j.companyIdx, recruiterUsers.length - 1)];
    const jobSlug = slug(j.title + '-' + company.name.split(' ')[0].toLowerCase());
    const job = await prisma.job.upsert({
      where: { slug: jobSlug },
      update: {},
      create: {
        companyId: company.id, postedById: recruiter.id, title: j.title, slug: jobSlug,
        department: j.department, description: j.description, requirements: j.requirements,
        responsibilities: j.responsibilities, benefits: j.benefits, jobType: j.jobType,
        locationType: j.locationType, location: j.location || company.location || undefined,
        salaryMin: j.salaryMin, salaryMax: j.salaryMax, currency: 'USD',
        experienceLevel: j.experienceLevel, educationLevel: j.educationLevel, skills: j.skills,
        status: j.status, isFeatured: j.isFeatured || false, isUrgent: j.isUrgent || false,
        deadline: days(30 + Math.floor(Math.random() * 60)),
        viewCount: Math.floor(Math.random() * 500),
        applicationCount: 0,
      },
    });
    jobRecords.push(job);
  }
  console.log(`✓ Created ${jobRecords.length} jobs`);

  // ----------------------------------------------------------
  // 8. APPLICATIONS (65 total across all stages)
  // ----------------------------------------------------------
  const applicationDistribution: Array<{ status: ApplicationStatus; count: number }> = [
    { status: 'APPLIED', count: 15 },
    { status: 'UNDER_REVIEW', count: 10 },
    { status: 'SHORTLISTED', count: 8 },
    { status: 'INTERVIEW_SCHEDULED', count: 7 },
    { status: 'INTERVIEW_COMPLETED', count: 5 },
    { status: 'ASSESSMENT', count: 3 },
    { status: 'OFFER_EXTENDED', count: 4 },
    { status: 'OFFER_ACCEPTED', count: 3 },
    { status: 'HIRED', count: 3 },
    { status: 'REJECTED', count: 5 },
    { status: 'WITHDRAWN', count: 2 },
  ];

  const applicationRecords: Array<{ id: string; jobId: string; userId: string; status: ApplicationStatus }> = [];
  let appIdx = 0;
  const usedPairs = new Set<string>();

  for (const { status, count } of applicationDistribution) {
    for (let i = 0; i < count; i++) {
      const seekerIdx = appIdx % seekerUsers.length;
      let jobIdx = (appIdx * 3 + i) % jobRecords.length;
      const seeker = seekerUsers[seekerIdx];
      let job = jobRecords[jobIdx];

      // Avoid duplicate (jobId, userId) pairs
      let pairKey = `${job.id}_${seeker.id}`;
      let attempts = 0;
      while (usedPairs.has(pairKey) && attempts < jobRecords.length) {
        jobIdx = (jobIdx + 1) % jobRecords.length;
        job = jobRecords[jobIdx];
        pairKey = `${job.id}_${seeker.id}`;
        attempts++;
      }
      if (usedPairs.has(pairKey)) { appIdx++; continue; }
      usedPairs.add(pairKey);

      const isShortlisted = ['SHORTLISTED', 'INTERVIEW_SCHEDULED', 'INTERVIEW_COMPLETED', 'ASSESSMENT', 'OFFER_EXTENDED', 'OFFER_ACCEPTED', 'HIRED'].includes(status);

      try {
        const app = await prisma.application.upsert({
          where: { jobId_userId: { jobId: job.id, userId: seeker.id } },
          update: { status },
          create: {
            jobId: job.id, userId: seeker.id, status,
            coverLetter: `I am excited to apply for the ${job.title} position. My background in relevant technologies and experience make me a strong candidate for this role.`,
            aiMatchScore: 50 + Math.floor(Math.random() * 50),
            isShortlisted,
            appliedAt: daysAgo(Math.floor(Math.random() * 30)),
          },
        });
        applicationRecords.push({ id: app.id, jobId: job.id, userId: seeker.id, status });
      } catch {
        // Skip duplicate constraint errors silently
      }
      appIdx++;
    }
  }
  console.log(`✓ Created ${applicationRecords.length} applications across all pipeline stages`);

  // ----------------------------------------------------------
  // 9. INTERVIEWS (15)
  // ----------------------------------------------------------
  const interviewableApps = applicationRecords.filter(a =>
    ['INTERVIEW_SCHEDULED', 'INTERVIEW_COMPLETED', 'ASSESSMENT', 'OFFER_EXTENDED', 'OFFER_ACCEPTED', 'HIRED'].includes(a.status)
  );

  const interviewTypes: InterviewType[] = ['PHONE', 'VIDEO', 'TECHNICAL', 'PANEL', 'IN_PERSON'];
  const interviewRecords = [];
  for (let i = 0; i < Math.min(15, interviewableApps.length); i++) {
    const app = interviewableApps[i % interviewableApps.length];
    const isPast = i < 8;
    const scheduledAt = isPast ? daysAgo(5 + Math.floor(Math.random() * 20)) : days(3 + Math.floor(Math.random() * 14));
    const status: InterviewStatus = isPast ? 'COMPLETED' : 'SCHEDULED';

    try {
      const interview = await prisma.interview.create({
        data: {
          applicationId: app.id, jobId: app.jobId, candidateId: app.userId,
          title: `${interviewTypes[i % interviewTypes.length]} Interview - Round ${Math.floor(i / 5) + 1}`,
          type: interviewTypes[i % interviewTypes.length],
          status, scheduledAt, durationMinutes: [30, 45, 60, 90][i % 4],
          meetingLink: `https://meet.example.com/interview-${i + 1}`,
          notes: isPast ? 'Interview completed successfully.' : 'Please prepare relevant examples from your experience.',
        },
      });
      interviewRecords.push(interview);

      // Add feedback for completed interviews
      if (isPast && recruiterUsers.length > 0) {
        const rec: Recommendation = (['HIRE', 'STRONG_HIRE', 'HIRE', 'NO_HIRE'] as Recommendation[])[i % 4];
        try {
          await prisma.interviewFeedback.create({
            data: {
              interviewId: interview.id,
              interviewerId: recruiterUsers[i % recruiterUsers.length].id,
              scores: { technicalSkills: 3 + (i % 3), communication: 4, problemSolving: 3 + (i % 2), cultureFit: 4 },
              strengths: 'Strong technical foundation with good communication skills.',
              concerns: i % 3 === 0 ? 'Could improve system design knowledge.' : null,
              recommendation: rec,
              overallRating: 3 + (i % 3),
            },
          });
        } catch {
          // skip if unique constraint (interviewId, interviewerId)
        }
      }
    } catch {
      // skip if application already has an interview
    }
  }
  console.log(`✓ Created ${interviewRecords.length} interviews with feedback`);

  // ----------------------------------------------------------
  // 10. OFFERS (5)
  // ----------------------------------------------------------
  const offerableApps = applicationRecords.filter(a =>
    ['OFFER_EXTENDED', 'OFFER_ACCEPTED', 'HIRED'].includes(a.status)
  );

  const offerStatuses: OfferStatus[] = ['DRAFT', 'SENT', 'ACCEPTED', 'DECLINED', 'SENT'];
  let offerCount = 0;
  for (let i = 0; i < Math.min(5, offerableApps.length); i++) {
    const app = offerableApps[i];
    const job = jobRecords.find(j => j.id === app.jobId);
    const salary = job ? (job.salaryMin || 80000) + Math.floor(Math.random() * ((job.salaryMax || 120000) - (job.salaryMin || 80000))) : 100000;

    try {
      await prisma.offer.create({
        data: {
          applicationId: app.id, jobId: app.jobId, candidateId: app.userId,
          title: job?.title || 'Position', salary, currency: 'USD',
          startDate: days(30 + i * 7), status: offerStatuses[i % offerStatuses.length],
          benefits: { healthInsurance: true, dentalVision: true, pto: '20 days', retirement: '401k 4% match' },
          letterContent: `We are pleased to offer you the position of ${job?.title || 'Associate'} at a salary of $${salary.toLocaleString()} per year.`,
          expiresAt: days(14),
          respondedAt: offerStatuses[i % offerStatuses.length] === 'ACCEPTED' ? daysAgo(2) : undefined,
        },
      });
      offerCount++;
    } catch {
      // skip duplicate applicationId
    }
  }
  console.log(`✓ Created ${offerCount} offers`);

  // ----------------------------------------------------------
  // 11. CONVERSATIONS & MESSAGES (10 conversations, 3-5 msgs each)
  // ----------------------------------------------------------
  let conversationCount = 0;
  let messageCount = 0;
  const messageTemplates = [
    ['Hi, I saw your application and would love to schedule a call.', 'That sounds great! I am available this week.', 'How about Thursday at 2pm EST?', 'Perfect, I will be there. Thank you!'],
    ['Thank you for applying. Can you tell me more about your experience with React?', 'Absolutely! I have been working with React for 5 years, building enterprise SPAs.', 'That is impressive. We use React extensively here. Let me set up a technical screen.', 'Looking forward to it!', 'Great, I have sent you a calendar invite.'],
    ['I wanted to follow up on your interview last week.', 'Yes, I was hoping to hear back! How did it go?', 'The team was very impressed. We would like to move you to the next round.'],
    ['Hello! I noticed your profile and think you could be a great fit for our open role.', 'Thank you for reaching out! Could you share more details about the position?', 'Of course. It is a Senior Engineer role focused on our payments infrastructure.', 'That aligns well with my experience. I would love to learn more.'],
    ['Quick update: your background check has been completed successfully.', 'Wonderful news! What are the next steps?', 'We will be sending your offer letter by end of day.'],
    ['I saw your portfolio and your design work is outstanding.', 'Thank you so much! I put a lot of effort into those case studies.', 'Would you be interested in a contract project with us?', 'Definitely! I would love to discuss the details.', 'Let me send you the project brief.'],
    ['Hi, I wanted to check in on your job search.', 'Thanks for following up! I am still actively looking.', 'We have a new opening that might interest you.'],
    ['Congratulations on making it to the final round!', 'Thank you! I am really excited about this opportunity.', 'The panel interview will be with our VP and two senior engineers.', 'Got it. I will prepare thoroughly.'],
    ['I just reviewed your assessment and you scored very well.', 'That is great to hear! I enjoyed working on the challenge.', 'The team was particularly impressed with your system design approach.'],
    ['Thank you for a great interview today.', 'Thank you as well! I really enjoyed learning about the team.', 'We will be in touch within the week with next steps.', 'Looking forward to hearing from you.'],
  ];

  for (let i = 0; i < 10; i++) {
    const seekerIdx = i % seekerUsers.length;
    const recruiterIdx = i % recruiterUsers.length;
    const seeker = seekerUsers[seekerIdx];
    const recruiter = recruiterUsers[recruiterIdx];
    const messages = messageTemplates[i];

    const conversation = await prisma.conversation.create({
      data: {
        type: 'DIRECT',
        participants: {
          create: [
            { userId: seeker.id },
            { userId: recruiter.id },
          ],
        },
      },
    });
    conversationCount++;

    for (let m = 0; m < messages.length; m++) {
      const sender = m % 2 === 0 ? recruiter : seeker;
      await prisma.message.create({
        data: {
          conversationId: conversation.id,
          senderId: sender.id,
          content: messages[m],
          type: 'TEXT',
          isRead: m < messages.length - 1,
          createdAt: new Date(now.getTime() - (messages.length - m) * 3_600_000),
        },
      });
      messageCount++;
    }
  }
  console.log(`✓ Created ${conversationCount} conversations with ${messageCount} messages`);

  // ----------------------------------------------------------
  // 12. BLOG POSTS
  // ----------------------------------------------------------
  for (const bp of BLOG_POSTS) {
    await prisma.blogPost.upsert({
      where: { slug: bp.slug },
      update: {},
      create: {
        authorId: adminUser.id,
        title: bp.title, slug: bp.slug, excerpt: bp.excerpt, content: bp.content,
        category: bp.category, tags: bp.tags, status: 'PUBLISHED',
        publishedAt: daysAgo(Math.floor(Math.random() * 90)),
        viewCount: 100 + Math.floor(Math.random() * 2000),
      },
    });
  }
  console.log(`✓ Created ${BLOG_POSTS.length} blog posts`);

  // ----------------------------------------------------------
  // 13. COURSES
  // ----------------------------------------------------------
  for (const c of COURSES) {
    await prisma.course.upsert({
      where: { id: c.id },
      update: {},
      create: {
        id: c.id, title: c.title, description: c.description, category: c.category,
        level: c.level, format: c.format, duration: c.duration,
        isPremium: c.isPremium, isActive: true, provider: c.provider,
      },
    });
  }
  console.log(`✓ Created ${COURSES.length} courses`);

  // ----------------------------------------------------------
  // 14. COUNSELING SESSIONS (3)
  // ----------------------------------------------------------
  const sessionTypes = ['resume_review', 'interview_prep', 'career_advice'];
  let sessionCount = 0;
  for (let i = 0; i < 3; i++) {
    const counselorProfile = counselorProfiles[i % counselorProfiles.length];
    const client = seekerUsers[i];
    try {
      const session = await prisma.counselingSession.create({
        data: {
          counselorId: counselorProfile.id,
          clientId: client.id,
          type: sessionTypes[i],
          scheduledAt: i < 2 ? daysAgo(7 + i * 5) : days(5),
          durationMins: 60,
          price: [99, 129, 149][i],
          status: i < 2 ? 'COMPLETED' : 'CONFIRMED',
          meetingLink: `https://meet.example.com/session-${i + 1}`,
          clientNotes: 'Looking forward to this session.',
          sessionNotes: i < 2 ? 'Great session. Client showed strong potential. Action items discussed.' : null,
          completedAt: i < 2 ? daysAgo(7 + i * 5) : undefined,
        },
      });
      sessionCount++;

      // Add reviews for completed sessions
      if (i < 2) {
        try {
          await prisma.counselorReview.create({
            data: {
              counselorId: counselorProfile.id,
              reviewerId: client.id,
              sessionId: session.id,
              rating: 4 + (i % 2),
              comment: i === 0
                ? 'Incredibly helpful session. The resume feedback was specific and actionable.'
                : 'Excellent interview preparation. I felt much more confident afterwards.',
            },
          });
        } catch {
          // skip duplicate
        }
      }
    } catch {
      // skip
    }
  }
  console.log(`✓ Created ${sessionCount} counseling sessions with reviews`);

  // ----------------------------------------------------------
  // 15. NOTIFICATIONS (12)
  // ----------------------------------------------------------
  const notifData: Array<{ userId: string; type: NotificationType; title: string; message: string }> = [
    { userId: seekerUsers[0].id, type: 'APPLICATION_STATUS_CHANGED', title: 'Application Update', message: 'Your application for Senior Full Stack Developer has been moved to Under Review.' },
    { userId: seekerUsers[1].id, type: 'INTERVIEW_SCHEDULED', title: 'Interview Scheduled', message: 'Your interview for Product Manager - Platform has been scheduled for next Thursday.' },
    { userId: seekerUsers[2].id, type: 'OFFER_RECEIVED', title: 'Offer Received!', message: 'Congratulations! You have received an offer for UX Designer at TechVista Solutions.' },
    { userId: seekerUsers[3].id, type: 'JOB_MATCH', title: 'New Job Match', message: 'We found a new job that matches your profile: Machine Learning Engineer at DataPulse Analytics.' },
    { userId: seekerUsers[4].id, type: 'PROFILE_VIEWED', title: 'Profile Viewed', message: 'A recruiter from GreenLeaf Logistics viewed your profile.' },
    { userId: recruiterUsers[0].id, type: 'APPLICATION_RECEIVED', title: 'New Application', message: 'You have a new application for Senior Full Stack Developer from Alex Rivera.' },
    { userId: recruiterUsers[1].id, type: 'APPLICATION_RECEIVED', title: 'New Application', message: 'You have received 3 new applications for Healthcare Data Analyst.' },
    { userId: recruiterUsers[2].id, type: 'INTERVIEW_REMINDER', title: 'Interview Tomorrow', message: 'Reminder: You have an interview scheduled tomorrow with Jordan Lee at 2:00 PM.' },
    { userId: counselorUsers[0].id, type: 'SESSION_BOOKED', title: 'New Session Booked', message: 'A new resume review session has been booked for next Monday at 10:00 AM.' },
    { userId: seekerUsers[5].id, type: 'MESSAGE_RECEIVED', title: 'New Message', message: 'You have a new message from Sarah Chen at TechVista Solutions.' },
    { userId: seekerUsers[6].id, type: 'APPLICATION_STATUS_CHANGED', title: 'Application Rejected', message: 'Unfortunately, your application for Financial Analyst was not selected to move forward.' },
    { userId: adminUser.id, type: 'SYSTEM_ALERT', title: 'Weekly Report Ready', message: 'Your weekly platform analytics report is ready for review.' },
  ];

  for (const n of notifData) {
    await prisma.notification.create({
      data: { userId: n.userId, type: n.type, title: n.title, message: n.message, isRead: Math.random() > 0.6, createdAt: daysAgo(Math.floor(Math.random() * 14)) },
    });
  }
  console.log(`✓ Created ${notifData.length} notifications`);

  // ----------------------------------------------------------
  // DONE
  // ----------------------------------------------------------
  console.log('\n=== Database seeded successfully! ===');
  console.log(`  Users:         1 admin + ${recruiterUsers.length} recruiters + ${seekerUsers.length} seekers + ${counselorUsers.length} counselors`);
  console.log(`  Companies:     ${companyRecords.length}`);
  console.log(`  Jobs:          ${jobRecords.length}`);
  console.log(`  Applications:  ${applicationRecords.length}`);
  console.log(`  Interviews:    ${interviewRecords.length}`);
  console.log(`  Offers:        ${offerCount}`);
  console.log(`  Conversations: ${conversationCount} (${messageCount} messages)`);
  console.log(`  Blog Posts:    ${BLOG_POSTS.length}`);
  console.log(`  Courses:       ${COURSES.length}`);
  console.log(`  Notifications: ${notifData.length}`);
}

export default main;

// Only auto-run when executed directly (npm run db:seed)
if (require.main === module) {
  main()
    .catch((e) => {
      console.error('Seed failed:', e);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
