import fs from 'fs';
import path from 'path';
import { connectMongo } from './index.ts';
import {
  AchievementModel,
  BlogCategoryModel,
  BlogPostModel,
  ContactMessageModel,
  EducationModel,
  ExperienceModel,
  getNextSequence,
  MediaAssetModel,
  PlatformSyncHistoryModel,
  ProfileModel,
  ProjectModel,
  SiteSettingModel,
  SkillModel,
} from './schema.ts';

let seedPromise: Promise<void> | null = null;

async function ensureResumeAttachedToProfile(): Promise<void> {
  const profile = await ProfileModel.findOne().sort({ id: 1 }).lean();
  if (!profile || profile.resumeMediaId) return;

  const pdfPath = path.resolve(
    process.cwd(),
    'public',
    'assets',
    'aistudio',
    'Hari_Resume_6fcca6f7.pdf'
  );
  if (!fs.existsSync(pdfPath)) return;

  const pdfBuffer = fs.readFileSync(pdfPath);
  const filename = 'Sanneboina_Hari_Krishna_Resume.pdf';
  const mediaId = await getNextSequence('media_assets');

  await MediaAssetModel.create({
    id: mediaId,
    filename,
    mimeType: 'application/pdf',
    sizeBytes: pdfBuffer.length,
    dataBase64: pdfBuffer.toString('base64'),
    uploadedByUid: 'resume-upload',
    createdAt: new Date(),
  });

  await ProfileModel.updateOne(
    { id: profile.id },
    {
      $set: {
        resumeMediaId: mediaId,
        resumeFilename: filename,
        updatedAt: new Date(),
      },
    }
  );
}

async function runSeedIfNeeded(): Promise<void> {
  await connectMongo();

  const existingProfileCount = await ProfileModel.countDocuments();
  if (existingProfileCount > 0) {
    await ensureResumeAttachedToProfile();
    return;
  }

  const now = new Date();

  const profileId = await getNextSequence('profiles');
  await ProfileModel.create({
    id: profileId,
    fullName: 'Sanneboina Hari Krishna',
    headline: 'Machine Learning & AI Engineering Student',
    tagline:
      'Motivated B.Tech CSE (AI/ML) student crafting supervised learning models, NLP recommendation engines, and data-driven software systems.',
    bio: 'Motivated Machine Learning student pursuing a Bachelor of Technology in Computer Science and Engineering (AI & ML) at B V Raju Institute of Technology, Narsapur (2024–2028). Experienced in developing end-to-end academic projects involving data analysis, Natural Language Processing, and supervised machine learning models. Driven by strong problem-solving, analytical, and critical-thinking skills, I am eager to apply my technical foundation and continuously learn while contributing to innovative engineering projects.',
    careerInterests:
      'Supervised machine learning, Natural Language Processing (NLP), predictive customer analytics, recommendation systems, and clean web interfaces for AI tooling.',
    professionalGoals:
      'Applying machine learning and software engineering fundamentals to solve real-world product and research challenges through internships, hackathons, and applied AI development.',
    availabilityStatus: 'available',
    availabilityLabel: 'Open to AI/ML internships & collaborative projects',
    location: 'Hyderabad, Telangana',
    email: 'harikrishnasanneboina666@gmail.com',
    avatarUrl: '',
    resumeMediaId: null,
    resumeFilename: 'Sanneboina_Hari_Krishna_Resume.pdf',
    githubUrl: 'https://github.com/hari666krishna',
    leetcodeUrl: 'https://leetcode.com/u/hari__17/',
    linkedinUrl: 'https://www.linkedin.com/in/hari-krishna-sanneboina',
    instagramUrl: 'https://www.instagram.com/___hari___17/',
    twitterUrl: 'https://x.com/HariKrishn58109',
    websiteUrl: '',
    updatedAt: now,
  });

  const settingsId = await getNextSequence('site_settings');
  await SiteSettingModel.create({
    id: settingsId,
    siteTitle: 'Midnight Editorial',
    accentColor: '#B39A65',
    footerText: 'Sanneboina Hari Krishna · Hyderabad, Telangana · +91 83097 39317',
    availabilityStatus: 'available',
    availabilityMessage: 'Open to AI/ML Internships & Technical Collaborations',
    seoTitle: 'Sanneboina Hari Krishna — Machine Learning & AI Portfolio',
    seoDescription:
      'Personal developer portfolio of Sanneboina Hari Krishna, B.Tech CSE (AI/ML) student at B V Raju Institute of Technology, Narsapur.',
    navLabels: {
      projects: 'Projects',
      about: 'About',
      experience: 'Journey',
      blog: 'Notes',
      contact: 'Contact',
    },
    updatedAt: now,
  });

  const projectSeed = [
    {
      title: 'Online Shopper Intent Radar',
      slug: 'online-shopper-intent-radar',
      summary:
        'End-to-end machine learning mini project (BVRIT Narsapur) predicting whether an online shopping session will convert into a purchase.',
      description:
        'E-commerce platforms generate thousands of browsing sessions daily, yet only a small fraction convert into completed purchases. Online Shopper Intent Radar models session-level user browsing behavior to predict purchase intent in real time, helping businesses identify high-conversion sessions early and sharpen marketing strategy.',
      coverImageUrl: '',
      technologies: ['Python', 'Pandas', 'NumPy', 'Scikit-learn', 'Predictive Analytics'],
      githubUrl: '',
      liveUrl: '',
      category: 'Predictive Analytics',
      year: '2025',
      featured: true,
      status: 'published',
      sortOrder: 2,
    },
    {
      title: 'Advertising Platform Selection Using Supervised Learning',
      slug: 'advertising-platform-selection-random-forest',
      summary:
        'A Random Forest supervised learning model predicting the optimal advertising platform based on product attributes and target geography.',
      description:
        'Built a supervised machine learning pipeline to predict which advertising platform is best suited to publish a campaign given product characteristics and geographic regions using Python, Pandas, NumPy, and Scikit-learn. Executed structured data generation, feature preprocessing, Random Forest model training, and quantitative evaluation metrics to systematically improve prediction accuracy and reliability.',
      coverImageUrl: '',
      technologies: ['Python', 'Scikit-learn', 'Random Forest', 'Pandas', 'NumPy'],
      githubUrl: '',
      liveUrl: '',
      category: 'Machine Learning',
      year: '2026',
      featured: false,
      status: 'published',
      sortOrder: 1,
    },
    {
      title: 'AI Research Paper Recommendation System',
      slug: 'ai-research-paper-recommendation-system',
      summary:
        'NLP-powered academic discovery engine recommending contextually similar research papers tailored to user interests and search queries.',
      description:
        'Developed an AI-powered research paper recommendation system that suggests relevant academic literature based on user interests and search queries. Leverages Natural Language Processing (NLP) and machine learning similarity techniques to analyze paper content and surface contextually related studies, paired with a user-friendly search interface optimized for fast, accurate retrieval.',
      coverImageUrl: '',
      technologies: ['Python', 'NLP', 'Machine Learning', 'HTML', 'CSS', 'JavaScript'],
      githubUrl: '',
      liveUrl: '',
      category: 'NLP & AI',
      year: '2025',
      featured: false,
      status: 'published',
      sortOrder: 3,
    },
  ];

  for (const item of projectSeed) {
    const id = await getNextSequence('projects');
    await ProjectModel.create({ id, ...item, createdAt: now, updatedAt: now });
  }

  const skillSeed = [
    { name: 'Python', category: 'Programming Languages', icon: 'Terminal', proficiency: 92, sortOrder: 1 },
    { name: 'Java', category: 'Programming Languages', icon: 'Cpu', proficiency: 84, sortOrder: 2 },
    { name: 'SQL', category: 'Programming Languages', icon: 'Database', proficiency: 86, sortOrder: 3 },
    { name: 'JavaScript', category: 'Programming Languages', icon: 'FileCode2', proficiency: 82, sortOrder: 4 },
    { name: 'HTML & CSS', category: 'Programming Languages', icon: 'Layout', proficiency: 88, sortOrder: 5 },

    { name: 'NumPy', category: 'Frameworks', icon: 'Boxes', proficiency: 90, sortOrder: 1 },
    { name: 'Pandas', category: 'Frameworks', icon: 'Table2', proficiency: 91, sortOrder: 2 },
    { name: 'Scikit-learn', category: 'Frameworks', icon: 'Sparkles', proficiency: 88, sortOrder: 3 },
    { name: 'TailwindCSS', category: 'Frameworks', icon: 'Palette', proficiency: 85, sortOrder: 4 },

    { name: 'MySQL', category: 'Databases', icon: 'Database', proficiency: 86, sortOrder: 1 },
    { name: 'MongoDB', category: 'Databases', icon: 'Server', proficiency: 80, sortOrder: 2 },

    { name: 'VS Code', category: 'Developer Tools', icon: 'Code2', proficiency: 94, sortOrder: 1 },
    { name: 'Git & GitHub', category: 'Developer Tools', icon: 'GitBranch', proficiency: 88, sortOrder: 2 },
    { name: 'Postman', category: 'Developer Tools', icon: 'Network', proficiency: 84, sortOrder: 3 },
    { name: 'Linux Terminal', category: 'Developer Tools', icon: 'Terminal', proficiency: 85, sortOrder: 4 },
  ];

  for (const item of skillSeed) {
    const id = await getNextSequence('skills');
    await SkillModel.create({ id, ...item, createdAt: now, updatedAt: now });
  }

  const experienceSeed = [
    {
      organization: 'B V Raju Institute of Technology, Narsapur',
      role: 'AI & Machine Learning Project Developer (B.Tech CSE — AIML)',
      location: 'Narsapur, Telangana',
      duration: '2024 — Present',
      description:
        'Designing and implementing applied machine learning, data preprocessing, and NLP recommendation systems as part of undergraduate AI/ML engineering studies.',
      responsibilities: [
        'Engineered end-to-end supervised learning pipelines covering dataset generation, preprocessing, model training, and evaluation metric optimization.',
        'Developed Online Shopper Intent Radar to classify e-commerce browsing sessions by purchase conversion likelihood.',
        'Built an NLP-driven Research Paper Recommendation System optimizing contextual retrieval and user exploration workflows.',
      ],
      technologies: ['Python', 'Pandas', 'NumPy', 'Scikit-learn', 'NLP', 'SQL'],
      sortOrder: 1,
    },
    {
      organization: 'Code Quest — Collegiate Technical Competition',
      role: 'Runners-Up Team Member & Problem Solver',
      location: 'BVRIT Narsapur',
      duration: '2025',
      description:
        'Competed in algorithmic coding and technical problem-solving challenges against peer undergraduate engineering teams.',
      responsibilities: [
        'Solved timed analytical and programming challenges using structured data structures and clean algorithmic design.',
        'Finished as Runners-Up in the college-wide Code Quest technical event.',
      ],
      technologies: ['Java', 'Python', 'Algorithms', 'Problem Solving'],
      sortOrder: 2,
    },
  ];

  for (const item of experienceSeed) {
    const id = await getNextSequence('experiences');
    await ExperienceModel.create({ id, ...item, createdAt: now, updatedAt: now });
  }

  const educationSeed = [
    {
      institution: 'B V Raju Institute of Technology, Narsapur',
      degree: 'Bachelor of Technology (B.Tech)',
      specialization: 'Computer Science & Engineering — AI & ML (CSE [AIML])',
      graduationYear: '2024 — 2028',
      gpa: '7.74 CGPA',
      achievements: [
        'Maintaining 7.74 CGPA in B.Tech CSE (AI/ML) while actively building applied ML projects',
        'Runners-Up in the Code Quest Technical Event held at the college',
      ],
      sortOrder: 1,
    },
    {
      institution: 'Narayana Junior College, Guntur',
      degree: 'Intermediate Education',
      specialization: 'Mathematics, Physics & Chemistry',
      graduationYear: '2022 — 2024',
      gpa: '91.6%',
      achievements: [
        'Secured 91.6% overall aggregate percentage across intermediate board examinations',
      ],
      sortOrder: 2,
    },
  ];

  for (const item of educationSeed) {
    const id = await getNextSequence('education');
    await EducationModel.create({ id, ...item, createdAt: now, updatedAt: now });
  }

  const mlCatId = await getNextSequence('blog_categories');
  await BlogCategoryModel.create({
    id: mlCatId,
    name: 'Machine Learning',
    slug: 'machine-learning',
    description: 'Supervised modeling, preprocessing, and evaluation metrics.',
    createdAt: now,
  });

  const nlpCatId = await getNextSequence('blog_categories');
  await BlogCategoryModel.create({
    id: nlpCatId,
    name: 'Natural Language Processing',
    slug: 'natural-language-processing',
    description: 'Text representation, semantic retrieval, and recommendation engines.',
    createdAt: now,
  });

  const postSeed = [
    {
      title: 'Predicting Ad Platform Fit with Random Forest Classifiers',
      slug: 'predicting-ad-platform-fit-random-forest',
      excerpt:
        'Lessons from building a supervised learning pipeline that maps product profiles and regional markets to high-performing advertising platforms.',
      content: `## Framing Platform Selection as Supervised Classification

Choosing the right advertising channel depends heavily on the interaction between **product category** and **geographic audience behavior**. Rather than relying on guesswork, modeling historical campaign outcomes with a Random Forest classifier provides interpretable, resilient predictions.

### Pipeline Highlights

1. **Structured Data Generation & Cleaning**: Normalizing categorical geography and product encodings with \`Pandas\` and \`NumPy\`.
2. **Ensemble Training**: Tuning tree depth and feature splits in \`Scikit-learn\` to prevent overfitting on sparse regions.
3. **Evaluation Discipline**: Measuring precision, recall, and cross-validated accuracy to validate model reliability before recommending a channel.`,
      coverImageUrl: '',
      categoryId: mlCatId,
      tags: ['Python', 'Random Forest', 'Scikit-learn', 'Pandas'],
      readingTimeMinutes: 4,
      status: 'published',
      publishedAt: new Date('2026-03-18T10:00:00Z'),
    },
    {
      title: 'Designing Context-Aware Research Paper Recommendations with NLP',
      slug: 'context-aware-research-paper-recommendations-nlp',
      excerpt:
        'How natural language preprocessing and similarity retrieval speed up academic literature discovery for students and researchers.',
      content: `## Solving Literature Discovery Overload

Finding relevant academic papers quickly is one of the biggest friction points during technical research. Keyword search alone misses papers that describe identical concepts with different terminology.

### Combining NLP with Fast Retrieval

By extracting semantic representations from abstracts and titles and ranking candidate papers against user search queries, an NLP recommendation system surfaces contextually aligned literature within milliseconds.

### Interface Clarity Matters

Even a strong retrieval model falls short without an approachable search and exploration interface that lets readers inspect relevance and pivot to related work effortlessly.`,
      coverImageUrl: '',
      categoryId: nlpCatId,
      tags: ['NLP', 'Recommendation Systems', 'Python', 'Information Retrieval'],
      readingTimeMinutes: 5,
      status: 'published',
      publishedAt: new Date('2026-02-10T11:30:00Z'),
    },
    {
      title: 'Predicting E-Commerce Conversion Signals in Online Shopper Intent Radar',
      slug: 'predicting-ecommerce-conversion-signals',
      excerpt:
        'Draft engineering notes on feature engineering browsing behavior for session-level purchase intent classification.',
      content: `## From Raw Clickstreams to Conversion Intent

Most online store sessions end without a purchase. Identifying subtle behavioral signals—page depth, dwell intervals, and bounce patterns—enables marketing teams to focus attention where conversion intent is genuinely forming.`,
      coverImageUrl: '',
      categoryId: mlCatId,
      tags: ['Predictive Analytics', 'E-Commerce', 'Machine Learning'],
      readingTimeMinutes: 3,
      status: 'draft',
      publishedAt: null,
    },
  ];

  for (const item of postSeed) {
    const id = await getNextSequence('blog_posts');
    await BlogPostModel.create({ id, ...item, createdAt: now, updatedAt: now });
  }

  const achievementSeed = [
    {
      title: 'Runners-Up — Code Quest Technical Event',
      category: 'Competition',
      organization: 'B V Raju Institute of Technology, Narsapur',
      date: '2025',
      description:
        'Secured Runners-Up position in the college-wide Code Quest technical competition, showcasing analytical thinking and algorithmic coding under timed constraints.',
      linkUrl: '',
      sortOrder: 1,
    },
    {
      title: '7.74 CGPA in B.Tech CSE (AI & ML)',
      category: 'Technical',
      organization: 'B V Raju Institute of Technology, Narsapur',
      date: '2024 — Present',
      description:
        'Maintaining a 7.74 CGPA across Computer Science and Artificial Intelligence coursework while actively building supervised learning and NLP projects.',
      linkUrl: '',
      sortOrder: 2,
    },
    {
      title: '91.6% Overall Aggregate — Intermediate Education',
      category: 'Award',
      organization: 'Narayana Junior College, Guntur',
      date: '2024',
      description:
        'Graduated with a 91.6% overall percentage, establishing a strong quantitative foundation for machine learning and computer science.',
      linkUrl: '',
      sortOrder: 3,
    },
  ];

  for (const item of achievementSeed) {
    const id = await getNextSequence('achievements');
    await AchievementModel.create({ id, ...item, createdAt: now, updatedAt: now });
  }

  const msgId = await getNextSequence('contact_messages');
  await ContactMessageModel.create({
    id: msgId,
    name: 'Portfolio System',
    email: 'harikrishnasanneboina666@gmail.com',
    subject: 'Welcome to your Midnight Editorial CMS (MongoDB)',
    message:
      'Your portfolio has been initialized in MongoDB. Sign in to /admin anytime to add live project links, GitHub repositories, new certifications, blog posts, or sync your LeetCode & GitHub profiles.',
    isRead: false,
    createdAt: now,
  });

  // Seed latest verified LeetCode & GitHub snapshots so About Me and platform sections load immediately
  const lcSyncId = await getNextSequence('platform_sync_history');
  await PlatformSyncHistoryModel.create({
    id: lcSyncId,
    platform: 'leetcode',
    username: 'hari__17',
    usernameLower: 'hari__17',
    profileUrl: 'https://leetcode.com/u/hari__17/',
    stats: {
      username: 'hari__17',
      profileUrl: 'https://leetcode.com/u/hari__17/',
      totalSolved: 67,
      totalQuestions: 4124,
      easySolved: 35,
      easyTotal: 978,
      mediumSolved: 28,
      mediumTotal: 2152,
      hardSolved: 4,
      hardTotal: 994,
      ranking: 2329360,
      streak: 30,
      maxStreak: 30,
      totalActiveDays: 41,
      badges: ['41 ACTIVE DAYS', '67 PROBLEMS SOLVED', '30-DAY CODING STREAK'],
    },
    summary: '67 solved · 30-day streak · Rank #2,329,360',
    source: 'auto_sync',
    syncedAt: now,
  });

  const ghSyncId = await getNextSequence('platform_sync_history');
  await PlatformSyncHistoryModel.create({
    id: ghSyncId,
    platform: 'github',
    username: 'hari666krishna',
    usernameLower: 'hari666krishna',
    profileUrl: 'https://github.com/hari666krishna',
    stats: {
      username: 'hari666krishna',
      name: 'Hari Krishna',
      profileUrl: 'https://github.com/hari666krishna',
      publicRepos: 9,
      followers: 4,
      following: 2,
      totalStars: 1,
      totalForks: 0,
      joinedYear: '2025',
      taggedRepoCount: 7,
      highlights: ['SINCE 2025', '9 PUBLIC REPOS', '1 STARS EARNED', 'PYTHON PRIMARY'],
      topLanguages: [
        { name: 'Python', count: 2, percentage: 29 },
        { name: 'CSS', count: 1, percentage: 14 },
        { name: 'TypeScript', count: 1, percentage: 14 },
      ],
      recentRepos: [
        {
          name: 'DSA',
          description:
            'A collection of LeetCode questions to ace the coding interview! - Created using [LeetHub v2](https://github.com/arunbhardwaj/LeetHub-2.0)',
          language: 'C++',
          stars: 1,
          forks: 0,
          htmlUrl: 'https://github.com/hari666krishna/DSA',
          updatedAt: '2026-09-27T17:23:02Z',
        },
        {
          name: 'portfolio-website',
          description: '',
          language: 'CSS',
          stars: 0,
          forks: 0,
          htmlUrl: 'https://github.com/hari666krishna/portfolio-website',
          updatedAt: '2026-11-26T17:04:27Z',
        },
        {
          name: 'chrome-dashboard',
          description: '',
          language: 'TypeScript',
          stars: 0,
          forks: 0,
          htmlUrl: 'https://github.com/hari666krishna/chrome-dashboard',
          updatedAt: '2026-11-24T11:02:30Z',
        },
        {
          name: 'healthcare-triage-assistant',
          description: '',
          language: 'Python',
          stars: 0,
          forks: 0,
          htmlUrl: 'https://github.com/hari666krishna/healthcare-triage-assistant',
          updatedAt: '2026-09-05T12:41:37Z',
        },
      ],
    },
    summary: '9 repos · 1 star · 4 followers',
    source: 'auto_sync',
    syncedAt: now,
  });

  await ensureResumeAttachedToProfile();
}

export async function ensureSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = runSeedIfNeeded().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  await seedPromise;
}
