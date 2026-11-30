export interface Profile {
  id: number;
  fullName: string;
  headline: string;
  tagline: string;
  bio: string;
  careerInterests: string;
  professionalGoals: string;
  availabilityStatus: 'available' | 'selective' | 'unavailable' | string;
  availabilityLabel: string;
  location: string;
  email: string;
  avatarUrl: string;
  resumeMediaId: number | null;
  resumeFilename: string;
  githubUrl: string;
  leetcodeUrl: string;
  linkedinUrl: string;
  instagramUrl?: string;
  twitterUrl: string;
  websiteUrl: string;
  updatedAt?: string | Date;
}

export interface Project {
  id: number;
  title: string;
  slug: string;
  summary: string;
  description: string;
  coverImageUrl: string;
  technologies: string[];
  githubUrl: string;
  liveUrl: string;
  category: string;
  year: string;
  featured: boolean;
  status: 'published' | 'draft' | string;
  sortOrder: number;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

export interface Skill {
  id: number;
  name: string;
  category: string;
  icon: string;
  proficiency: number;
  sortOrder: number;
}

export interface Certification {
  id: number;
  name: string;
  issuer: string;
  issueDate: string;
  credentialId: string;
  credentialUrl: string;
  mediaUrl: string;
  mediaType: 'image' | 'pdf' | string;
  sortOrder: number;
}

export interface Experience {
  id: number;
  organization: string;
  role: string;
  location: string;
  duration: string;
  description: string;
  responsibilities: string[];
  technologies: string[];
  sortOrder: number;
}

export interface Education {
  id: number;
  institution: string;
  degree: string;
  specialization: string;
  graduationYear: string;
  gpa: string;
  achievements: string[];
  sortOrder: number;
}

export interface BlogCategory {
  id: number;
  name: string;
  slug: string;
  description: string;
}

export interface BlogPost {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImageUrl: string;
  categoryId: number | null;
  categoryName?: string | null;
  categorySlug?: string | null;
  tags: string[];
  readingTimeMinutes: number;
  status: 'published' | 'draft' | string;
  publishedAt: string | Date | null;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

export interface Achievement {
  id: number;
  title: string;
  category: string;
  organization: string;
  date: string;
  description: string;
  linkUrl: string;
  sortOrder: number;
}

export interface ContactMessage {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  isRead: boolean;
  createdAt: string | Date;
}

export interface NavLabels {
  projects: string;
  about: string;
  experience: string;
  blog: string;
  contact: string;
}

export interface SiteSettings {
  id: number;
  siteTitle: string;
  accentColor: string;
  footerText: string;
  availabilityStatus: string;
  availabilityMessage: string;
  seoTitle: string;
  seoDescription: string;
  navLabels: NavLabels;
  updatedAt?: string | Date;
}

export interface PublicPortfolioData {
  profile: Profile;
  settings: SiteSettings;
  projects: Project[];
  skills: Skill[];
  certifications: Certification[];
  experiences: Experience[];
  education: Education[];
  blogCategories: BlogCategory[];
  blogPosts: BlogPost[];
  achievements: Achievement[];
}

export interface AdminOverviewData {
  counts: {
    projects: number;
    publishedProjects: number;
    certifications: number;
    skills: number;
    blogPosts: number;
    publishedPosts: number;
    draftPosts: number;
    messages: number;
    unreadMessages: number;
    experiences: number;
    achievements: number;
  };
  recentMessages: ContactMessage[];
  recentPosts: BlogPost[];
}

export interface LeetCodeStats {
  username: string;
  profileUrl: string;
  ranking: number;
  easySolved: number;
  easyTotal: number;
  mediumSolved: number;
  mediumTotal: number;
  hardSolved: number;
  hardTotal: number;
  totalSolved: number;
  totalQuestions: number;
  streak: number;
  maxStreak: number;
  totalActiveDays: number;
  badges: string[];
}

export interface PlatformSyncHistoryEntry {
  id: number;
  platform: 'leetcode' | 'github' | string;
  username: string;
  profileUrl: string;
  summary: string;
  source: string;
  syncedAt: string | Date;
}

export interface LeetCodeApiResponse {
  configured: boolean;
  stats: LeetCodeStats | null;
  lastSyncedAt?: string | null;
  history?: PlatformSyncHistoryEntry[];
  error?: string;
}

export interface GitHubLanguageStat {
  name: string;
  count: number;
  percentage: number;
}

export interface GitHubRepoSummary {
  name: string;
  htmlUrl: string;
  description: string;
  language: string;
  stars: number;
  forks: number;
  updatedAt: string;
}

export interface GitHubStats {
  username: string;
  name: string;
  profileUrl: string;
  publicRepos: number;
  followers: number;
  following: number;
  totalStars: number;
  totalForks: number;
  joinedYear: string;
  taggedRepoCount: number;
  topLanguages: GitHubLanguageStat[];
  recentRepos: GitHubRepoSummary[];
  highlights: string[];
}

export interface GitHubApiResponse {
  configured: boolean;
  stats: GitHubStats | null;
  lastSyncedAt?: string | null;
  history?: PlatformSyncHistoryEntry[];
  error?: string;
}
