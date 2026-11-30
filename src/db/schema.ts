import mongoose, { Schema, type Model } from 'mongoose';

// ---------------- Counter (Atomic Numeric IDs) ----------------

interface CounterDoc {
  _id: string;
  seq: number;
}

const counterSchema = new Schema<CounterDoc>(
  {
    _id: { type: String, required: true },
    seq: { type: Number, default: 0, required: true },
  },
  { versionKey: false }
);

export const CounterModel: Model<CounterDoc> =
  (mongoose.models.Counter as Model<CounterDoc>) ||
  mongoose.model<CounterDoc>('Counter', counterSchema, 'counters');

export async function getNextSequence(sequenceName: string): Promise<number> {
  const doc = await CounterModel.findByIdAndUpdate(
    sequenceName,
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  ).lean();
  return doc?.seq ?? 1;
}

export function stripMongoFields<T extends Record<string, unknown>>(
  doc: T | null | undefined
): Omit<T, '_id' | '__v'> | null {
  if (!doc) return null;
  const { _id: _ignoredId, __v: _ignoredV, ...rest } = doc;
  return rest as Omit<T, '_id' | '__v'>;
}

// ---------------- Users ----------------

export interface UserRecord {
  id: number;
  uid: string;
  email: string;
  displayName: string;
  photoUrl: string;
  role: string;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<UserRecord>(
  {
    id: { type: Number, required: true, unique: true, index: true },
    uid: { type: String, required: true, unique: true, index: true },
    email: { type: String, required: true },
    displayName: { type: String, default: '' },
    photoUrl: { type: String, default: '' },
    role: { type: String, default: 'viewer' },
    createdAt: { type: Date, default: () => new Date() },
    updatedAt: { type: Date, default: () => new Date() },
  },
  { versionKey: false }
);

export const UserModel: Model<UserRecord> =
  (mongoose.models.User as Model<UserRecord>) ||
  mongoose.model<UserRecord>('User', userSchema, 'users');

// ---------------- Media Assets ----------------

export interface MediaAssetRecord {
  id: number;
  filename: string;
  mimeType: string;
  sizeBytes: number;
  dataBase64: string;
  uploadedByUid: string;
  createdAt: Date;
}

const mediaAssetSchema = new Schema<MediaAssetRecord>(
  {
    id: { type: Number, required: true, unique: true, index: true },
    filename: { type: String, required: true },
    mimeType: { type: String, required: true },
    sizeBytes: { type: Number, required: true },
    dataBase64: { type: String, required: true },
    uploadedByUid: { type: String, default: '' },
    createdAt: { type: Date, default: () => new Date() },
  },
  { versionKey: false }
);

export const MediaAssetModel: Model<MediaAssetRecord> =
  (mongoose.models.MediaAsset as Model<MediaAssetRecord>) ||
  mongoose.model<MediaAssetRecord>('MediaAsset', mediaAssetSchema, 'media_assets');

// ---------------- Profiles ----------------

export interface ProfileRecord {
  id: number;
  fullName: string;
  headline: string;
  tagline: string;
  bio: string;
  careerInterests: string;
  professionalGoals: string;
  availabilityStatus: string;
  availabilityLabel: string;
  location: string;
  email: string;
  avatarUrl: string;
  resumeMediaId: number | null;
  resumeFilename: string;
  githubUrl: string;
  leetcodeUrl: string;
  linkedinUrl: string;
  instagramUrl: string;
  twitterUrl: string;
  websiteUrl: string;
  updatedAt: Date;
}

const profileSchema = new Schema<ProfileRecord>(
  {
    id: { type: Number, required: true, unique: true, index: true },
    fullName: { type: String, required: true },
    headline: { type: String, required: true },
    tagline: { type: String, required: true },
    bio: { type: String, required: true },
    careerInterests: { type: String, default: '' },
    professionalGoals: { type: String, default: '' },
    availabilityStatus: { type: String, default: 'available' },
    availabilityLabel: { type: String, default: 'Available for select engagements' },
    location: { type: String, default: '' },
    email: { type: String, required: true },
    avatarUrl: { type: String, default: '' },
    resumeMediaId: { type: Number, default: null },
    resumeFilename: { type: String, default: '' },
    githubUrl: { type: String, default: '' },
    leetcodeUrl: { type: String, default: '' },
    linkedinUrl: { type: String, default: '' },
    instagramUrl: { type: String, default: '' },
    twitterUrl: { type: String, default: '' },
    websiteUrl: { type: String, default: '' },
    updatedAt: { type: Date, default: () => new Date() },
  },
  { versionKey: false }
);

export const ProfileModel: Model<ProfileRecord> =
  (mongoose.models.Profile as Model<ProfileRecord>) ||
  mongoose.model<ProfileRecord>('Profile', profileSchema, 'profiles');

// ---------------- Projects ----------------

export interface ProjectRecord {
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
  status: string;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const projectSchema = new Schema<ProjectRecord>(
  {
    id: { type: Number, required: true, unique: true, index: true },
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true, index: true },
    summary: { type: String, required: true },
    description: { type: String, required: true },
    coverImageUrl: { type: String, default: '' },
    technologies: { type: [String], default: [] },
    githubUrl: { type: String, default: '' },
    liveUrl: { type: String, default: '' },
    category: { type: String, default: 'Full-Stack', index: true },
    year: { type: String, default: '2026' },
    featured: { type: Boolean, default: false },
    status: { type: String, default: 'published', index: true },
    sortOrder: { type: Number, default: 0 },
    createdAt: { type: Date, default: () => new Date() },
    updatedAt: { type: Date, default: () => new Date() },
  },
  { versionKey: false }
);

export const ProjectModel: Model<ProjectRecord> =
  (mongoose.models.Project as Model<ProjectRecord>) ||
  mongoose.model<ProjectRecord>('Project', projectSchema, 'projects');

// ---------------- Skills ----------------

export interface SkillRecord {
  id: number;
  name: string;
  category: string;
  icon: string;
  proficiency: number;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const skillSchema = new Schema<SkillRecord>(
  {
    id: { type: Number, required: true, unique: true, index: true },
    name: { type: String, required: true },
    category: { type: String, required: true, index: true },
    icon: { type: String, default: 'Code2' },
    proficiency: { type: Number, default: 85 },
    sortOrder: { type: Number, default: 0 },
    createdAt: { type: Date, default: () => new Date() },
    updatedAt: { type: Date, default: () => new Date() },
  },
  { versionKey: false }
);

export const SkillModel: Model<SkillRecord> =
  (mongoose.models.Skill as Model<SkillRecord>) ||
  mongoose.model<SkillRecord>('Skill', skillSchema, 'skills');

// ---------------- Certifications ----------------

export interface CertificationRecord {
  id: number;
  name: string;
  issuer: string;
  issueDate: string;
  credentialId: string;
  credentialUrl: string;
  mediaUrl: string;
  mediaType: string;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const certificationSchema = new Schema<CertificationRecord>(
  {
    id: { type: Number, required: true, unique: true, index: true },
    name: { type: String, required: true },
    issuer: { type: String, required: true },
    issueDate: { type: String, required: true },
    credentialId: { type: String, default: '' },
    credentialUrl: { type: String, default: '' },
    mediaUrl: { type: String, default: '' },
    mediaType: { type: String, default: 'image' },
    sortOrder: { type: Number, default: 0 },
    createdAt: { type: Date, default: () => new Date() },
    updatedAt: { type: Date, default: () => new Date() },
  },
  { versionKey: false }
);

export const CertificationModel: Model<CertificationRecord> =
  (mongoose.models.Certification as Model<CertificationRecord>) ||
  mongoose.model<CertificationRecord>('Certification', certificationSchema, 'certifications');

// ---------------- Experiences ----------------

export interface ExperienceRecord {
  id: number;
  organization: string;
  role: string;
  location: string;
  duration: string;
  description: string;
  responsibilities: string[];
  technologies: string[];
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const experienceSchema = new Schema<ExperienceRecord>(
  {
    id: { type: Number, required: true, unique: true, index: true },
    organization: { type: String, required: true },
    role: { type: String, required: true },
    location: { type: String, default: '' },
    duration: { type: String, required: true },
    description: { type: String, default: '' },
    responsibilities: { type: [String], default: [] },
    technologies: { type: [String], default: [] },
    sortOrder: { type: Number, default: 0 },
    createdAt: { type: Date, default: () => new Date() },
    updatedAt: { type: Date, default: () => new Date() },
  },
  { versionKey: false }
);

export const ExperienceModel: Model<ExperienceRecord> =
  (mongoose.models.Experience as Model<ExperienceRecord>) ||
  mongoose.model<ExperienceRecord>('Experience', experienceSchema, 'experiences');

// ---------------- Education ----------------

export interface EducationRecord {
  id: number;
  institution: string;
  degree: string;
  specialization: string;
  graduationYear: string;
  gpa: string;
  achievements: string[];
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const educationSchema = new Schema<EducationRecord>(
  {
    id: { type: Number, required: true, unique: true, index: true },
    institution: { type: String, required: true },
    degree: { type: String, required: true },
    specialization: { type: String, default: '' },
    graduationYear: { type: String, required: true },
    gpa: { type: String, default: '' },
    achievements: { type: [String], default: [] },
    sortOrder: { type: Number, default: 0 },
    createdAt: { type: Date, default: () => new Date() },
    updatedAt: { type: Date, default: () => new Date() },
  },
  { versionKey: false }
);

export const EducationModel: Model<EducationRecord> =
  (mongoose.models.Education as Model<EducationRecord>) ||
  mongoose.model<EducationRecord>('Education', educationSchema, 'education');

// ---------------- Blog Categories ----------------

export interface BlogCategoryRecord {
  id: number;
  name: string;
  slug: string;
  description: string;
  createdAt: Date;
}

const blogCategorySchema = new Schema<BlogCategoryRecord>(
  {
    id: { type: Number, required: true, unique: true, index: true },
    name: { type: String, required: true, unique: true },
    slug: { type: String, required: true, unique: true, index: true },
    description: { type: String, default: '' },
    createdAt: { type: Date, default: () => new Date() },
  },
  { versionKey: false }
);

export const BlogCategoryModel: Model<BlogCategoryRecord> =
  (mongoose.models.BlogCategory as Model<BlogCategoryRecord>) ||
  mongoose.model<BlogCategoryRecord>('BlogCategory', blogCategorySchema, 'blog_categories');

// ---------------- Blog Posts ----------------

export interface BlogPostRecord {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImageUrl: string;
  categoryId: number | null;
  tags: string[];
  readingTimeMinutes: number;
  status: string;
  publishedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const blogPostSchema = new Schema<BlogPostRecord>(
  {
    id: { type: Number, required: true, unique: true, index: true },
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true, index: true },
    excerpt: { type: String, required: true },
    content: { type: String, required: true },
    coverImageUrl: { type: String, default: '' },
    categoryId: { type: Number, default: null, index: true },
    tags: { type: [String], default: [] },
    readingTimeMinutes: { type: Number, default: 5 },
    status: { type: String, default: 'draft', index: true },
    publishedAt: { type: Date, default: null },
    createdAt: { type: Date, default: () => new Date() },
    updatedAt: { type: Date, default: () => new Date() },
  },
  { versionKey: false }
);

export const BlogPostModel: Model<BlogPostRecord> =
  (mongoose.models.BlogPost as Model<BlogPostRecord>) ||
  mongoose.model<BlogPostRecord>('BlogPost', blogPostSchema, 'blog_posts');

// ---------------- Achievements ----------------

export interface AchievementRecord {
  id: number;
  title: string;
  category: string;
  organization: string;
  date: string;
  description: string;
  linkUrl: string;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const achievementSchema = new Schema<AchievementRecord>(
  {
    id: { type: Number, required: true, unique: true, index: true },
    title: { type: String, required: true },
    category: { type: String, default: 'Award' },
    organization: { type: String, default: '' },
    date: { type: String, required: true },
    description: { type: String, required: true },
    linkUrl: { type: String, default: '' },
    sortOrder: { type: Number, default: 0 },
    createdAt: { type: Date, default: () => new Date() },
    updatedAt: { type: Date, default: () => new Date() },
  },
  { versionKey: false }
);

export const AchievementModel: Model<AchievementRecord> =
  (mongoose.models.Achievement as Model<AchievementRecord>) ||
  mongoose.model<AchievementRecord>('Achievement', achievementSchema, 'achievements');

// ---------------- Contact Messages ----------------

export interface ContactMessageRecord {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  isRead: boolean;
  createdAt: Date;
}

const contactMessageSchema = new Schema<ContactMessageRecord>(
  {
    id: { type: Number, required: true, unique: true, index: true },
    name: { type: String, required: true },
    email: { type: String, required: true },
    subject: { type: String, required: true },
    message: { type: String, required: true },
    isRead: { type: Boolean, default: false, index: true },
    createdAt: { type: Date, default: () => new Date() },
  },
  { versionKey: false }
);

export const ContactMessageModel: Model<ContactMessageRecord> =
  (mongoose.models.ContactMessage as Model<ContactMessageRecord>) ||
  mongoose.model<ContactMessageRecord>('ContactMessage', contactMessageSchema, 'contact_messages');

// ---------------- Site Settings ----------------

export interface SiteSettingRecord {
  id: number;
  siteTitle: string;
  accentColor: string;
  footerText: string;
  availabilityStatus: string;
  availabilityMessage: string;
  seoTitle: string;
  seoDescription: string;
  navLabels: {
    projects: string;
    about: string;
    experience: string;
    blog: string;
    contact: string;
  };
  updatedAt: Date;
}

const siteSettingSchema = new Schema<SiteSettingRecord>(
  {
    id: { type: Number, required: true, unique: true, index: true },
    siteTitle: { type: String, default: 'Midnight Editorial' },
    accentColor: { type: String, default: '#B39A65' },
    footerText: { type: String, default: 'Midnight Editorial — Crafted with precision.' },
    availabilityStatus: { type: String, default: 'available' },
    availabilityMessage: { type: String, default: 'Available for select roles & commissions' },
    seoTitle: { type: String, default: 'Midnight Editorial — Developer Portfolio' },
    seoDescription: {
      type: String,
      default: 'Personal developer portfolio and editorial journal.',
    },
    navLabels: {
      type: {
        projects: { type: String, default: 'Work' },
        about: { type: String, default: 'About' },
        experience: { type: String, default: 'Experience' },
        blog: { type: String, default: 'Journal' },
        contact: { type: String, default: 'Contact' },
      },
      _id: false,
      default: {
        projects: 'Work',
        about: 'About',
        experience: 'Experience',
        blog: 'Journal',
        contact: 'Contact',
      },
    },
    updatedAt: { type: Date, default: () => new Date() },
  },
  { versionKey: false }
);

export const SiteSettingModel: Model<SiteSettingRecord> =
  (mongoose.models.SiteSetting as Model<SiteSettingRecord>) ||
  mongoose.model<SiteSettingRecord>('SiteSetting', siteSettingSchema, 'site_settings');

// ---------------- Platform Sync History (LeetCode & GitHub) ----------------

export interface PlatformSyncHistoryRecord {
  id: number;
  platform: string;
  username: string;
  usernameLower: string;
  profileUrl: string;
  stats: Record<string, unknown>;
  summary: string;
  source: string;
  syncedAt: Date;
}

const platformSyncHistorySchema = new Schema<PlatformSyncHistoryRecord>(
  {
    id: { type: Number, required: true, unique: true, index: true },
    platform: { type: String, required: true, index: true },
    username: { type: String, required: true },
    usernameLower: { type: String, required: true, index: true },
    profileUrl: { type: String, default: '' },
    stats: { type: Schema.Types.Mixed, required: true },
    summary: { type: String, default: '' },
    source: { type: String, default: 'sync' },
    syncedAt: { type: Date, default: () => new Date(), index: true },
  },
  { versionKey: false }
);

platformSyncHistorySchema.index({ platform: 1, usernameLower: 1, syncedAt: -1 });

export const PlatformSyncHistoryModel: Model<PlatformSyncHistoryRecord> =
  (mongoose.models.PlatformSyncHistory as Model<PlatformSyncHistoryRecord>) ||
  mongoose.model<PlatformSyncHistoryRecord>(
    'PlatformSyncHistory',
    platformSyncHistorySchema,
    'platform_sync_history'
  );
