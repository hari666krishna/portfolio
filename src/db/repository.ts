import { connectMongo } from './index.ts';
import {
  AchievementModel,
  type AchievementRecord,
  BlogCategoryModel,
  type BlogCategoryRecord,
  BlogPostModel,
  type BlogPostRecord,
  CertificationModel,
  type CertificationRecord,
  ContactMessageModel,
  type ContactMessageRecord,
  EducationModel,
  type EducationRecord,
  ExperienceModel,
  type ExperienceRecord,
  getNextSequence,
  MediaAssetModel,
  type MediaAssetRecord,
  PlatformSyncHistoryModel,
  type PlatformSyncHistoryRecord,
  ProfileModel,
  type ProfileRecord,
  ProjectModel,
  type ProjectRecord,
  SiteSettingModel,
  type SiteSettingRecord,
  SkillModel,
  type SkillRecord,
  stripMongoFields,
} from './schema.ts';
import { ensureSeeded } from './seed.ts';

export function slugify(input: string): string {
  return (
    input
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || `item-${Date.now()}`
  );
}

export function isSafeUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/')) return !trimmed.startsWith('//');
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function estimateReadingTime(markdown: string): number {
  const words = markdown.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 220));
}

function wrapDbError(context: string, error: unknown): Error {
  console.error(`Database error [${context}]:`, error);
  const errName = error instanceof Error ? error.name : '';
  const errMsg = error instanceof Error ? error.message : '';

  if (errMsg.startsWith('MONGODB_URI_MISSING_VERCEL:')) {
    return new Error(
      'MONGODB_URI is not configured on Vercel. Add MONGODB_URI and MONGODB_DB_NAME in Vercel → Project Settings → Environment Variables and redeploy.',
      { cause: error }
    );
  }
  if (errMsg.startsWith('MONGODB_URI_PLACEHOLDER:')) {
    return new Error(
      'MONGODB_URI still contains <db_password>. Replace it with your real MongoDB Atlas database user password.',
      { cause: error }
    );
  }
  if (errMsg.startsWith('MONGODB_URI_SCHEME:')) {
    return new Error(
      'MONGODB_URI must start with mongodb:// or mongodb+srv:// (make sure there are no extra words or spaces).',
      { cause: error }
    );
  }
  if (/bad auth|Authentication failed|auth failed/i.test(errMsg)) {
    return new Error(
      'MongoDB Atlas authentication failed. Double-check your database username and password in MONGODB_URI (Database Access in Atlas).',
      { cause: error }
    );
  }
  if (/ENOTFOUND|querySrv/i.test(errMsg)) {
    return new Error(
      'Could not resolve the MongoDB Atlas cluster hostname. Double-check that your MONGODB_URI cluster address was copied completely.',
      { cause: error }
    );
  }
  if (errName === 'MongooseServerSelectionError' || errMsg.includes('ECONNREFUSED')) {
    if (!process.env.MONGODB_URI?.trim()) {
      return new Error(
        'MongoDB is not connected yet. Set MONGODB_URI in Settings → Secrets (or in your local .env file) to connect your database.',
        { cause: error }
      );
    }
    return new Error(
      'Could not connect to MongoDB Atlas (server selection timed out). In Atlas → Network Access, make sure 0.0.0.0/0 (Allow Access from Anywhere) is Active.',
      { cause: error }
    );
  }

  return new Error(`Unable to complete ${context}. Please try again.`, { cause: error });
}

function cleanDoc<T>(doc: unknown): T {
  return stripMongoFields(doc as Record<string, unknown>) as unknown as T;
}

function cleanDocs<T>(docs: unknown[]): T[] {
  return docs.map((d) => cleanDoc<T>(d));
}

type PublicPlatformSyncRecord = Omit<PlatformSyncHistoryRecord, 'usernameLower'>;

function cleanSyncDoc(doc: unknown): PublicPlatformSyncRecord | null {
  if (!doc) return null;
  const cleaned = stripMongoFields(doc as Record<string, unknown>);
  if (!cleaned) return null;
  const { usernameLower: _ignored, ...rest } = cleaned as Record<string, unknown>;
  return rest as PublicPlatformSyncRecord;
}

function sanitizeUpdatePayload<T extends Record<string, unknown>>(data: T): Partial<T> {
  const copy: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(data)) {
    if (key === '_id' || key === '__v' || key === 'id' || key === 'createdAt') continue;
    if (value !== undefined) {
      copy[key] = value;
    }
  }
  return copy as Partial<T>;
}

function enrichPostsWithCategory(
  posts: BlogPostRecord[],
  categories: BlogCategoryRecord[]
) {
  const categoryMap = new Map<number, BlogCategoryRecord>();
  for (const cat of categories) {
    categoryMap.set(cat.id, cat);
  }
  return posts.map((post) => {
    const cat = post.categoryId !== null ? categoryMap.get(post.categoryId) : undefined;
    return {
      ...post,
      categoryName: cat?.name ?? null,
      categorySlug: cat?.slug ?? null,
    };
  });
}

export async function getPublicPortfolio() {
  try {
    await ensureSeeded();

    const [
      profileDoc,
      settingsDoc,
      projectDocs,
      skillDocs,
      certDocs,
      expDocs,
      eduDocs,
      catDocs,
      postDocs,
      achDocs,
    ] = await Promise.all([
      ProfileModel.findOne().sort({ id: 1 }).lean(),
      SiteSettingModel.findOne().sort({ id: 1 }).lean(),
      ProjectModel.find({ status: 'published' })
        .sort({ featured: -1, sortOrder: 1, createdAt: -1 })
        .lean(),
      SkillModel.find().sort({ category: 1, sortOrder: 1, id: 1 }).lean(),
      CertificationModel.find().sort({ sortOrder: 1, createdAt: -1 }).lean(),
      ExperienceModel.find().sort({ sortOrder: 1, createdAt: -1 }).lean(),
      EducationModel.find().sort({ sortOrder: 1, createdAt: -1 }).lean(),
      BlogCategoryModel.find().sort({ name: 1 }).lean(),
      BlogPostModel.find({ status: 'published' })
        .sort({ publishedAt: -1, createdAt: -1 })
        .lean(),
      AchievementModel.find().sort({ sortOrder: 1, createdAt: -1 }).lean(),
    ]);

    const cleanedCats = cleanDocs<BlogCategoryRecord>(catDocs);
    const cleanedPosts = cleanDocs<BlogPostRecord>(postDocs);

    return {
      profile: cleanDoc<ProfileRecord>(profileDoc),
      settings: cleanDoc<SiteSettingRecord>(settingsDoc),
      projects: cleanDocs<ProjectRecord>(projectDocs),
      skills: cleanDocs<SkillRecord>(skillDocs),
      certifications: cleanDocs<CertificationRecord>(certDocs),
      experiences: cleanDocs<ExperienceRecord>(expDocs),
      education: cleanDocs<EducationRecord>(eduDocs),
      blogCategories: cleanedCats,
      blogPosts: enrichPostsWithCategory(cleanedPosts, cleanedCats),
      achievements: cleanDocs<AchievementRecord>(achDocs),
    };
  } catch (error) {
    throw wrapDbError('loading portfolio data', error);
  }
}

export async function getPublicBlogBySlug(slug: string) {
  try {
    await ensureSeeded();
    const safeSlug = String(slug).trim();

    const postDoc = await BlogPostModel.findOne({
      slug: safeSlug,
      status: 'published',
    }).lean();

    if (!postDoc) return null;

    const [catDocs, relatedDocs] = await Promise.all([
      BlogCategoryModel.find().lean(),
      BlogPostModel.find({ status: 'published', id: { $ne: postDoc.id } })
        .sort({ publishedAt: -1 })
        .limit(3)
        .lean(),
    ]);

    const cleanedCats = cleanDocs<BlogCategoryRecord>(catDocs);
    const [post] = enrichPostsWithCategory([cleanDoc<BlogPostRecord>(postDoc)], cleanedCats);
    const related = enrichPostsWithCategory(
      cleanDocs<BlogPostRecord>(relatedDocs),
      cleanedCats
    ).map(({ content: _omitContent, updatedAt: _omitUpdated, ...rest }) => rest);

    return { post, related };
  } catch (error) {
    throw wrapDbError('loading article', error);
  }
}

export async function getMediaAssetById(id: number) {
  try {
    await connectMongo();
    const doc = await MediaAssetModel.findOne({ id: Number(id) }).lean();
    return doc ? cleanDoc<MediaAssetRecord>(doc) : null;
  } catch (error) {
    throw wrapDbError('loading media asset', error);
  }
}

export async function createMediaAsset(input: {
  filename: string;
  mimeType: string;
  sizeBytes: number;
  dataBase64: string;
  uploadedByUid: string;
}) {
  try {
    await connectMongo();
    const id = await getNextSequence('media_assets');
    const createdAt = new Date();
    const created = await MediaAssetModel.create({
      id,
      filename: String(input.filename),
      mimeType: String(input.mimeType),
      sizeBytes: Number(input.sizeBytes),
      dataBase64: String(input.dataBase64),
      uploadedByUid: String(input.uploadedByUid),
      createdAt,
    });
    return {
      id: created.id,
      filename: created.filename,
      mimeType: created.mimeType,
      sizeBytes: created.sizeBytes,
      createdAt: created.createdAt,
    };
  } catch (error) {
    throw wrapDbError('saving uploaded file', error);
  }
}

export async function getResumeAsset() {
  try {
    await ensureSeeded();
    const profile = await ProfileModel.findOne().sort({ id: 1 }).lean();
    if (!profile?.resumeMediaId) return null;
    const asset = await MediaAssetModel.findOne({ id: Number(profile.resumeMediaId) }).lean();
    return asset ? cleanDoc<MediaAssetRecord>(asset) : null;
  } catch (error) {
    throw wrapDbError('loading resume', error);
  }
}

export async function createContactMessage(input: {
  name: string;
  email: string;
  subject: string;
  message: string;
}) {
  try {
    await connectMongo();
    const id = await getNextSequence('contact_messages');
    const created = await ContactMessageModel.create({
      id,
      name: String(input.name),
      email: String(input.email),
      subject: String(input.subject),
      message: String(input.message),
      isRead: false,
      createdAt: new Date(),
    });
    return cleanDoc<ContactMessageRecord>(created.toObject());
  } catch (error) {
    throw wrapDbError('submitting contact message', error);
  }
}

// ---------------- ADMIN QUERIES ----------------

export async function getAdminOverview() {
  try {
    await ensureSeeded();
    const [
      projTotal,
      projPub,
      certTotal,
      skillTotal,
      postTotal,
      postPub,
      postDraft,
      msgTotal,
      msgUnread,
      expTotal,
      achTotal,
      recentMessagesDocs,
      recentPostsDocs,
      catDocs,
    ] = await Promise.all([
      ProjectModel.countDocuments(),
      ProjectModel.countDocuments({ status: 'published' }),
      CertificationModel.countDocuments(),
      SkillModel.countDocuments(),
      BlogPostModel.countDocuments(),
      BlogPostModel.countDocuments({ status: 'published' }),
      BlogPostModel.countDocuments({ status: 'draft' }),
      ContactMessageModel.countDocuments(),
      ContactMessageModel.countDocuments({ isRead: false }),
      ExperienceModel.countDocuments(),
      AchievementModel.countDocuments(),
      ContactMessageModel.find().sort({ createdAt: -1 }).limit(5).lean(),
      BlogPostModel.find().sort({ updatedAt: -1 }).limit(5).lean(),
      BlogCategoryModel.find().lean(),
    ]);

    const cleanedCats = cleanDocs<BlogCategoryRecord>(catDocs);
    const recentPosts = enrichPostsWithCategory(
      cleanDocs<BlogPostRecord>(recentPostsDocs),
      cleanedCats
    );

    return {
      counts: {
        projects: projTotal,
        publishedProjects: projPub,
        certifications: certTotal,
        skills: skillTotal,
        blogPosts: postTotal,
        publishedPosts: postPub,
        draftPosts: postDraft,
        messages: msgTotal,
        unreadMessages: msgUnread,
        experiences: expTotal,
        achievements: achTotal,
      },
      recentMessages: cleanDocs<ContactMessageRecord>(recentMessagesDocs),
      recentPosts,
    };
  } catch (error) {
    throw wrapDbError('loading admin overview', error);
  }
}

export async function getProfileAdmin() {
  try {
    await ensureSeeded();
    const doc = await ProfileModel.findOne().sort({ id: 1 }).lean();
    return cleanDoc<ProfileRecord>(doc);
  } catch (error) {
    throw wrapDbError('loading profile', error);
  }
}

export async function updateProfileAdmin(data: Partial<Omit<ProfileRecord, 'id'>>) {
  try {
    await ensureSeeded();
    const current = await getProfileAdmin();
    const safeData = sanitizeUpdatePayload(data as Record<string, unknown>);
    const updated = await ProfileModel.findOneAndUpdate(
      { id: current.id },
      { $set: { ...safeData, updatedAt: new Date() } },
      { new: true }
    ).lean();
    return cleanDoc<ProfileRecord>(updated);
  } catch (error) {
    throw wrapDbError('updating profile', error);
  }
}

export async function getSettingsAdmin() {
  try {
    await ensureSeeded();
    const doc = await SiteSettingModel.findOne().sort({ id: 1 }).lean();
    return cleanDoc<SiteSettingRecord>(doc);
  } catch (error) {
    throw wrapDbError('loading site settings', error);
  }
}

export async function updateSettingsAdmin(data: Partial<Omit<SiteSettingRecord, 'id'>>) {
  try {
    await ensureSeeded();
    const current = await getSettingsAdmin();
    const safeData = sanitizeUpdatePayload(data as Record<string, unknown>);
    const updated = await SiteSettingModel.findOneAndUpdate(
      { id: current.id },
      { $set: { ...safeData, updatedAt: new Date() } },
      { new: true }
    ).lean();
    return cleanDoc<SiteSettingRecord>(updated);
  } catch (error) {
    throw wrapDbError('updating site settings', error);
  }
}

// Projects CRUD
export async function listProjectsAdmin() {
  try {
    await ensureSeeded();
    const docs = await ProjectModel.find().sort({ sortOrder: 1, createdAt: -1 }).lean();
    return cleanDocs<ProjectRecord>(docs);
  } catch (error) {
    throw wrapDbError('listing projects', error);
  }
}

export async function createProjectAdmin(
  data: Omit<ProjectRecord, 'id' | 'createdAt' | 'updatedAt'> & {
    createdAt?: Date;
    updatedAt?: Date;
  }
) {
  try {
    await connectMongo();
    const id = await getNextSequence('projects');
    const now = new Date();
    const created = await ProjectModel.create({
      ...sanitizeUpdatePayload(data as Record<string, unknown>),
      id,
      createdAt: now,
      updatedAt: now,
    });
    return cleanDoc<ProjectRecord>(created.toObject());
  } catch (error) {
    throw wrapDbError('creating project', error);
  }
}

export async function updateProjectAdmin(
  id: number,
  data: Partial<Omit<ProjectRecord, 'id' | 'createdAt'>>
) {
  try {
    await connectMongo();
    const safeData = sanitizeUpdatePayload(data as Record<string, unknown>);
    const updated = await ProjectModel.findOneAndUpdate(
      { id: Number(id) },
      { $set: { ...safeData, updatedAt: new Date() } },
      { new: true }
    ).lean();
    return updated ? cleanDoc<ProjectRecord>(updated) : null;
  } catch (error) {
    throw wrapDbError('updating project', error);
  }
}

export async function deleteProjectAdmin(id: number) {
  try {
    await connectMongo();
    const deleted = await ProjectModel.findOneAndDelete({ id: Number(id) }).lean();
    return deleted ? cleanDoc<ProjectRecord>(deleted) : null;
  } catch (error) {
    throw wrapDbError('deleting project', error);
  }
}

// Skills CRUD
export async function listSkillsAdmin() {
  try {
    await ensureSeeded();
    const docs = await SkillModel.find().sort({ category: 1, sortOrder: 1, id: 1 }).lean();
    return cleanDocs<SkillRecord>(docs);
  } catch (error) {
    throw wrapDbError('listing skills', error);
  }
}

export async function createSkillAdmin(
  data: Omit<SkillRecord, 'id' | 'createdAt' | 'updatedAt'>
) {
  try {
    await connectMongo();
    const id = await getNextSequence('skills');
    const now = new Date();
    const created = await SkillModel.create({
      ...sanitizeUpdatePayload(data as Record<string, unknown>),
      id,
      createdAt: now,
      updatedAt: now,
    });
    return cleanDoc<SkillRecord>(created.toObject());
  } catch (error) {
    throw wrapDbError('creating skill', error);
  }
}

export async function updateSkillAdmin(
  id: number,
  data: Partial<Omit<SkillRecord, 'id' | 'createdAt'>>
) {
  try {
    await connectMongo();
    const safeData = sanitizeUpdatePayload(data as Record<string, unknown>);
    const updated = await SkillModel.findOneAndUpdate(
      { id: Number(id) },
      { $set: { ...safeData, updatedAt: new Date() } },
      { new: true }
    ).lean();
    return updated ? cleanDoc<SkillRecord>(updated) : null;
  } catch (error) {
    throw wrapDbError('updating skill', error);
  }
}

export async function deleteSkillAdmin(id: number) {
  try {
    await connectMongo();
    const deleted = await SkillModel.findOneAndDelete({ id: Number(id) }).lean();
    return deleted ? cleanDoc<SkillRecord>(deleted) : null;
  } catch (error) {
    throw wrapDbError('deleting skill', error);
  }
}

// Certifications CRUD
export async function listCertificationsAdmin() {
  try {
    await ensureSeeded();
    const docs = await CertificationModel.find().sort({ sortOrder: 1, createdAt: -1 }).lean();
    return cleanDocs<CertificationRecord>(docs);
  } catch (error) {
    throw wrapDbError('listing certifications', error);
  }
}

export async function createCertificationAdmin(
  data: Omit<CertificationRecord, 'id' | 'createdAt' | 'updatedAt'>
) {
  try {
    await connectMongo();
    const id = await getNextSequence('certifications');
    const now = new Date();
    const created = await CertificationModel.create({
      ...sanitizeUpdatePayload(data as Record<string, unknown>),
      id,
      createdAt: now,
      updatedAt: now,
    });
    return cleanDoc<CertificationRecord>(created.toObject());
  } catch (error) {
    throw wrapDbError('creating certification', error);
  }
}

export async function updateCertificationAdmin(
  id: number,
  data: Partial<Omit<CertificationRecord, 'id' | 'createdAt'>>
) {
  try {
    await connectMongo();
    const safeData = sanitizeUpdatePayload(data as Record<string, unknown>);
    const updated = await CertificationModel.findOneAndUpdate(
      { id: Number(id) },
      { $set: { ...safeData, updatedAt: new Date() } },
      { new: true }
    ).lean();
    return updated ? cleanDoc<CertificationRecord>(updated) : null;
  } catch (error) {
    throw wrapDbError('updating certification', error);
  }
}

export async function deleteCertificationAdmin(id: number) {
  try {
    await connectMongo();
    const deleted = await CertificationModel.findOneAndDelete({ id: Number(id) }).lean();
    return deleted ? cleanDoc<CertificationRecord>(deleted) : null;
  } catch (error) {
    throw wrapDbError('deleting certification', error);
  }
}

// Experiences CRUD
export async function listExperiencesAdmin() {
  try {
    await ensureSeeded();
    const docs = await ExperienceModel.find().sort({ sortOrder: 1, createdAt: -1 }).lean();
    return cleanDocs<ExperienceRecord>(docs);
  } catch (error) {
    throw wrapDbError('listing experiences', error);
  }
}

export async function createExperienceAdmin(
  data: Omit<ExperienceRecord, 'id' | 'createdAt' | 'updatedAt'>
) {
  try {
    await connectMongo();
    const id = await getNextSequence('experiences');
    const now = new Date();
    const created = await ExperienceModel.create({
      ...sanitizeUpdatePayload(data as Record<string, unknown>),
      id,
      createdAt: now,
      updatedAt: now,
    });
    return cleanDoc<ExperienceRecord>(created.toObject());
  } catch (error) {
    throw wrapDbError('creating experience', error);
  }
}

export async function updateExperienceAdmin(
  id: number,
  data: Partial<Omit<ExperienceRecord, 'id' | 'createdAt'>>
) {
  try {
    await connectMongo();
    const safeData = sanitizeUpdatePayload(data as Record<string, unknown>);
    const updated = await ExperienceModel.findOneAndUpdate(
      { id: Number(id) },
      { $set: { ...safeData, updatedAt: new Date() } },
      { new: true }
    ).lean();
    return updated ? cleanDoc<ExperienceRecord>(updated) : null;
  } catch (error) {
    throw wrapDbError('updating experience', error);
  }
}

export async function deleteExperienceAdmin(id: number) {
  try {
    await connectMongo();
    const deleted = await ExperienceModel.findOneAndDelete({ id: Number(id) }).lean();
    return deleted ? cleanDoc<ExperienceRecord>(deleted) : null;
  } catch (error) {
    throw wrapDbError('deleting experience', error);
  }
}

// Education CRUD
export async function listEducationAdmin() {
  try {
    await ensureSeeded();
    const docs = await EducationModel.find().sort({ sortOrder: 1, createdAt: -1 }).lean();
    return cleanDocs<EducationRecord>(docs);
  } catch (error) {
    throw wrapDbError('listing education', error);
  }
}

export async function createEducationAdmin(
  data: Omit<EducationRecord, 'id' | 'createdAt' | 'updatedAt'>
) {
  try {
    await connectMongo();
    const id = await getNextSequence('education');
    const now = new Date();
    const created = await EducationModel.create({
      ...sanitizeUpdatePayload(data as Record<string, unknown>),
      id,
      createdAt: now,
      updatedAt: now,
    });
    return cleanDoc<EducationRecord>(created.toObject());
  } catch (error) {
    throw wrapDbError('creating education entry', error);
  }
}

export async function updateEducationAdmin(
  id: number,
  data: Partial<Omit<EducationRecord, 'id' | 'createdAt'>>
) {
  try {
    await connectMongo();
    const safeData = sanitizeUpdatePayload(data as Record<string, unknown>);
    const updated = await EducationModel.findOneAndUpdate(
      { id: Number(id) },
      { $set: { ...safeData, updatedAt: new Date() } },
      { new: true }
    ).lean();
    return updated ? cleanDoc<EducationRecord>(updated) : null;
  } catch (error) {
    throw wrapDbError('updating education entry', error);
  }
}

export async function deleteEducationAdmin(id: number) {
  try {
    await connectMongo();
    const deleted = await EducationModel.findOneAndDelete({ id: Number(id) }).lean();
    return deleted ? cleanDoc<EducationRecord>(deleted) : null;
  } catch (error) {
    throw wrapDbError('deleting education entry', error);
  }
}

// Blog Categories CRUD
export async function listBlogCategoriesAdmin() {
  try {
    await ensureSeeded();
    const docs = await BlogCategoryModel.find().sort({ name: 1 }).lean();
    return cleanDocs<BlogCategoryRecord>(docs);
  } catch (error) {
    throw wrapDbError('listing blog categories', error);
  }
}

export async function createBlogCategoryAdmin(
  data: Omit<BlogCategoryRecord, 'id' | 'createdAt'>
) {
  try {
    await connectMongo();
    const id = await getNextSequence('blog_categories');
    const created = await BlogCategoryModel.create({
      ...sanitizeUpdatePayload(data as Record<string, unknown>),
      id,
      createdAt: new Date(),
    });
    return cleanDoc<BlogCategoryRecord>(created.toObject());
  } catch (error) {
    throw wrapDbError('creating blog category', error);
  }
}

export async function deleteBlogCategoryAdmin(id: number) {
  try {
    await connectMongo();
    const numericId = Number(id);
    const deleted = await BlogCategoryModel.findOneAndDelete({ id: numericId }).lean();
    if (deleted) {
      await BlogPostModel.updateMany({ categoryId: numericId }, { $set: { categoryId: null } });
    }
    return deleted ? cleanDoc<BlogCategoryRecord>(deleted) : null;
  } catch (error) {
    throw wrapDbError('deleting blog category', error);
  }
}

// Blog Posts CRUD
export async function listBlogPostsAdmin() {
  try {
    await ensureSeeded();
    const [postDocs, catDocs] = await Promise.all([
      BlogPostModel.find().sort({ updatedAt: -1 }).lean(),
      BlogCategoryModel.find().lean(),
    ]);
    return enrichPostsWithCategory(
      cleanDocs<BlogPostRecord>(postDocs),
      cleanDocs<BlogCategoryRecord>(catDocs)
    );
  } catch (error) {
    throw wrapDbError('listing blog posts', error);
  }
}

export async function createBlogPostAdmin(
  data: Omit<BlogPostRecord, 'id' | 'createdAt' | 'updatedAt'>
) {
  try {
    await connectMongo();
    const id = await getNextSequence('blog_posts');
    const now = new Date();
    const created = await BlogPostModel.create({
      ...sanitizeUpdatePayload(data as Record<string, unknown>),
      id,
      createdAt: now,
      updatedAt: now,
    });
    return cleanDoc<BlogPostRecord>(created.toObject());
  } catch (error) {
    throw wrapDbError('creating blog post', error);
  }
}

export async function updateBlogPostAdmin(
  id: number,
  data: Partial<Omit<BlogPostRecord, 'id' | 'createdAt'>>
) {
  try {
    await connectMongo();
    const safeData = sanitizeUpdatePayload(data as Record<string, unknown>);
    const updated = await BlogPostModel.findOneAndUpdate(
      { id: Number(id) },
      { $set: { ...safeData, updatedAt: new Date() } },
      { new: true }
    ).lean();
    return updated ? cleanDoc<BlogPostRecord>(updated) : null;
  } catch (error) {
    throw wrapDbError('updating blog post', error);
  }
}

export async function deleteBlogPostAdmin(id: number) {
  try {
    await connectMongo();
    const deleted = await BlogPostModel.findOneAndDelete({ id: Number(id) }).lean();
    return deleted ? cleanDoc<BlogPostRecord>(deleted) : null;
  } catch (error) {
    throw wrapDbError('deleting blog post', error);
  }
}

// Achievements CRUD
export async function listAchievementsAdmin() {
  try {
    await ensureSeeded();
    const docs = await AchievementModel.find().sort({ sortOrder: 1, createdAt: -1 }).lean();
    return cleanDocs<AchievementRecord>(docs);
  } catch (error) {
    throw wrapDbError('listing achievements', error);
  }
}

export async function createAchievementAdmin(
  data: Omit<AchievementRecord, 'id' | 'createdAt' | 'updatedAt'>
) {
  try {
    await connectMongo();
    const id = await getNextSequence('achievements');
    const now = new Date();
    const created = await AchievementModel.create({
      ...sanitizeUpdatePayload(data as Record<string, unknown>),
      id,
      createdAt: now,
      updatedAt: now,
    });
    return cleanDoc<AchievementRecord>(created.toObject());
  } catch (error) {
    throw wrapDbError('creating achievement', error);
  }
}

export async function updateAchievementAdmin(
  id: number,
  data: Partial<Omit<AchievementRecord, 'id' | 'createdAt'>>
) {
  try {
    await connectMongo();
    const safeData = sanitizeUpdatePayload(data as Record<string, unknown>);
    const updated = await AchievementModel.findOneAndUpdate(
      { id: Number(id) },
      { $set: { ...safeData, updatedAt: new Date() } },
      { new: true }
    ).lean();
    return updated ? cleanDoc<AchievementRecord>(updated) : null;
  } catch (error) {
    throw wrapDbError('updating achievement', error);
  }
}

export async function deleteAchievementAdmin(id: number) {
  try {
    await connectMongo();
    const deleted = await AchievementModel.findOneAndDelete({ id: Number(id) }).lean();
    return deleted ? cleanDoc<AchievementRecord>(deleted) : null;
  } catch (error) {
    throw wrapDbError('deleting achievement', error);
  }
}

// Contact Messages CRUD
export async function listContactMessagesAdmin() {
  try {
    await ensureSeeded();
    const docs = await ContactMessageModel.find().sort({ createdAt: -1 }).lean();
    return cleanDocs<ContactMessageRecord>(docs);
  } catch (error) {
    throw wrapDbError('listing contact messages', error);
  }
}

export async function updateContactMessageReadAdmin(id: number, isRead: boolean) {
  try {
    await connectMongo();
    const updated = await ContactMessageModel.findOneAndUpdate(
      { id: Number(id) },
      { $set: { isRead: Boolean(isRead) } },
      { new: true }
    ).lean();
    return updated ? cleanDoc<ContactMessageRecord>(updated) : null;
  } catch (error) {
    throw wrapDbError('updating message status', error);
  }
}

export async function deleteContactMessageAdmin(id: number) {
  try {
    await connectMongo();
    const deleted = await ContactMessageModel.findOneAndDelete({ id: Number(id) }).lean();
    return deleted ? cleanDoc<ContactMessageRecord>(deleted) : null;
  } catch (error) {
    throw wrapDbError('deleting contact message', error);
  }
}

// Platform Sync History (LeetCode & GitHub)
export async function savePlatformSyncSnapshot(input: {
  platform: 'leetcode' | 'github';
  username: string;
  profileUrl: string;
  stats: Record<string, unknown>;
  summary: string;
  source: 'admin_update' | 'auto_sync' | 'manual_refresh';
}) {
  try {
    await connectMongo();
    const id = await getNextSequence('platform_sync_history');
    const safeUsername = String(input.username).trim();
    const created = await PlatformSyncHistoryModel.create({
      id,
      platform: input.platform,
      username: safeUsername,
      usernameLower: safeUsername.toLowerCase(),
      profileUrl: String(input.profileUrl || ''),
      stats: input.stats,
      summary: String(input.summary || ''),
      source: input.source,
      syncedAt: new Date(),
    });
    return cleanSyncDoc(created.toObject()) as PublicPlatformSyncRecord;
  } catch (error) {
    throw wrapDbError('saving platform sync history', error);
  }
}

export async function getLatestPlatformSync(
  platform: 'leetcode' | 'github',
  username: string
) {
  try {
    await ensureSeeded();
    const safePlatform = platform === 'github' ? 'github' : 'leetcode';
    const safeUsernameLower = String(username).trim().toLowerCase();

    const doc = await PlatformSyncHistoryModel.findOne({
      platform: safePlatform,
      usernameLower: safeUsernameLower,
    })
      .sort({ syncedAt: -1, id: -1 })
      .lean();

    return cleanSyncDoc(doc);
  } catch (error) {
    throw wrapDbError('loading latest platform sync', error);
  }
}

export async function listPlatformSyncHistory(
  platform?: 'leetcode' | 'github',
  username?: string,
  limit = 25
) {
  try {
    await ensureSeeded();
    const filter: Record<string, string> = {};
    if (platform === 'leetcode' || platform === 'github') {
      filter.platform = platform;
    }
    if (username && username.trim()) {
      filter.usernameLower = username.trim().toLowerCase();
    }
    const safeLimit = Math.max(1, Math.min(100, Number(limit) || 25));
    const docs = await PlatformSyncHistoryModel.find(filter)
      .sort({ syncedAt: -1, id: -1 })
      .limit(safeLimit)
      .lean();
    return docs
      .map((d) => cleanSyncDoc(d))
      .filter((item): item is PublicPlatformSyncRecord => item !== null);
  } catch (error) {
    throw wrapDbError('listing platform sync history', error);
  }
}
