import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import multer from 'multer';
import { z } from 'zod';
import { requireAdmin, requireAuth } from './src/middleware/auth.ts';
import type { AuthRequest } from './src/middleware/auth.ts';
import {
  createAchievementAdmin,
  createBlogCategoryAdmin,
  createBlogPostAdmin,
  createCertificationAdmin,
  createContactMessage,
  createEducationAdmin,
  createExperienceAdmin,
  createMediaAsset,
  createProjectAdmin,
  createSkillAdmin,
  deleteAchievementAdmin,
  deleteBlogCategoryAdmin,
  deleteBlogPostAdmin,
  deleteCertificationAdmin,
  deleteContactMessageAdmin,
  deleteEducationAdmin,
  deleteExperienceAdmin,
  deleteProjectAdmin,
  deleteSkillAdmin,
  estimateReadingTime,
  getAdminOverview,
  getLatestPlatformSync,
  getMediaAssetById,
  getProfileAdmin,
  getPublicBlogBySlug,
  getPublicPortfolio,
  getResumeAsset,
  getSettingsAdmin,
  isSafeUrl,
  listAchievementsAdmin,
  listBlogCategoriesAdmin,
  listBlogPostsAdmin,
  listCertificationsAdmin,
  listContactMessagesAdmin,
  listEducationAdmin,
  listExperiencesAdmin,
  listPlatformSyncHistory,
  listProjectsAdmin,
  listSkillsAdmin,
  savePlatformSyncSnapshot,
  slugify,
  updateAchievementAdmin,
  updateBlogPostAdmin,
  updateCertificationAdmin,
  updateContactMessageReadAdmin,
  updateEducationAdmin,
  updateExperienceAdmin,
  updateProfileAdmin,
  updateProjectAdmin,
  updateSettingsAdmin,
  updateSkillAdmin,
} from './src/db/repository.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ALLOWED_UPLOAD_MIMES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_UPLOAD_MIMES.has(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only JPG, PNG, WebP images and PDF documents are allowed.'));
    }
  },
});

const safeUrlSchema = z
  .string()
  .trim()
  .max(1000)
  .refine((val) => isSafeUrl(val), { message: 'URL must use http(s) or a valid relative path.' })
  .default('');

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Please provide your name.').max(120),
  email: z.string().trim().email('Please provide a valid email address.').max(200),
  subject: z.string().trim().min(2, 'Please include a subject.').max(200),
  message: z.string().trim().min(10, 'Message must be at least 10 characters.').max(4000),
});

const profileSchema = z.object({
  fullName: z.string().trim().min(1).max(120),
  headline: z.string().trim().min(1).max(200),
  tagline: z.string().trim().min(1).max(400),
  bio: z.string().trim().min(1).max(5000),
  careerInterests: z.string().trim().max(2000).default(''),
  professionalGoals: z.string().trim().max(2000).default(''),
  availabilityStatus: z.enum(['available', 'selective', 'unavailable']).default('available'),
  availabilityLabel: z.string().trim().max(160).default('Available for select engagements'),
  location: z.string().trim().max(120).default(''),
  email: z.string().trim().email().max(200),
  avatarUrl: safeUrlSchema,
  githubUrl: safeUrlSchema,
  leetcodeUrl: safeUrlSchema,
  linkedinUrl: safeUrlSchema,
  instagramUrl: safeUrlSchema,
  twitterUrl: safeUrlSchema,
  websiteUrl: safeUrlSchema,
});

const settingsSchema = z.object({
  siteTitle: z.string().trim().min(1).max(120),
  accentColor: z
    .string()
    .trim()
    .regex(/^#[0-9A-Fa-f]{6}$/, 'Accent color must be a valid 6-digit hex color.'),
  footerText: z.string().trim().min(1).max(300),
  availabilityStatus: z.enum(['available', 'selective', 'unavailable']),
  availabilityMessage: z.string().trim().min(1).max(200),
  seoTitle: z.string().trim().min(1).max(160),
  seoDescription: z.string().trim().min(1).max(320),
  navLabels: z.object({
    projects: z.string().trim().min(1).max(30),
    about: z.string().trim().min(1).max(30),
    experience: z.string().trim().min(1).max(30),
    blog: z.string().trim().max(30).optional().default('Notes'),
    contact: z.string().trim().min(1).max(30),
  }),
});

const projectSchema = z.object({
  title: z.string().trim().min(1).max(160),
  slug: z.string().trim().max(180).optional(),
  summary: z.string().trim().min(1).max(400),
  description: z.string().trim().min(1).max(5000),
  coverImageUrl: safeUrlSchema,
  technologies: z.array(z.string().trim().min(1).max(60)).max(20).default([]),
  githubUrl: safeUrlSchema,
  liveUrl: safeUrlSchema,
  category: z.string().trim().min(1).max(60).default('Full-Stack'),
  year: z.string().trim().min(2).max(20).default('2026'),
  featured: z.boolean().default(false),
  status: z.enum(['published', 'draft']).default('published'),
  sortOrder: z.number().int().min(0).max(9999).default(0),
});

const skillSchema = z.object({
  name: z.string().trim().min(1).max(80),
  category: z.string().trim().min(1).max(80),
  icon: z.string().trim().max(40).default('Code2'),
  proficiency: z.number().int().min(0).max(100).default(85),
  sortOrder: z.number().int().min(0).max(9999).default(0),
});

const certificationSchema = z.object({
  name: z.string().trim().min(1).max(180),
  issuer: z.string().trim().min(1).max(140),
  issueDate: z.string().trim().min(1).max(60),
  credentialId: z.string().trim().max(120).default(''),
  credentialUrl: safeUrlSchema,
  mediaUrl: safeUrlSchema,
  mediaType: z.enum(['image', 'pdf']).default('image'),
  sortOrder: z.number().int().min(0).max(9999).default(0),
});

const experienceSchema = z.object({
  organization: z.string().trim().min(1).max(140),
  role: z.string().trim().min(1).max(140),
  location: z.string().trim().max(120).default(''),
  duration: z.string().trim().min(1).max(80),
  description: z.string().trim().max(2000).default(''),
  responsibilities: z.array(z.string().trim().min(1).max(400)).max(15).default([]),
  technologies: z.array(z.string().trim().min(1).max(60)).max(20).default([]),
  sortOrder: z.number().int().min(0).max(9999).default(0),
});

const educationSchema = z.object({
  institution: z.string().trim().min(1).max(160),
  degree: z.string().trim().min(1).max(160),
  specialization: z.string().trim().max(160).default(''),
  graduationYear: z.string().trim().min(2).max(40),
  gpa: z.string().trim().max(40).default(''),
  achievements: z.array(z.string().trim().min(1).max(300)).max(15).default([]),
  sortOrder: z.number().int().min(0).max(9999).default(0),
});

const blogCategorySchema = z.object({
  name: z.string().trim().min(1).max(80),
  description: z.string().trim().max(300).default(''),
});

const blogPostSchema = z.object({
  title: z.string().trim().min(1).max(200),
  slug: z.string().trim().max(220).optional(),
  excerpt: z.string().trim().min(1).max(500),
  content: z.string().trim().min(1).max(40000),
  coverImageUrl: safeUrlSchema,
  categoryId: z.number().int().positive().nullable().optional(),
  tags: z.array(z.string().trim().min(1).max(50)).max(15).default([]),
  status: z.enum(['published', 'draft']).default('draft'),
});

const achievementSchema = z.object({
  title: z.string().trim().min(1).max(180),
  category: z.enum(['Hackathon', 'Award', 'Competition', 'Technical']).default('Award'),
  organization: z.string().trim().max(140).default(''),
  date: z.string().trim().min(1).max(60),
  description: z.string().trim().min(1).max(1500),
  linkUrl: safeUrlSchema,
  sortOrder: z.number().int().min(0).max(9999).default(0),
});

function parseNumericId(raw: string | string[] | undefined): number | null {
  const str = Array.isArray(raw) ? raw[0] : raw;
  if (!str) return null;
  const num = Number(str);
  return Number.isInteger(num) && num > 0 ? num : null;
}

function sendZodOrServerError(res: Response, error: unknown, fallbackMessage: string) {
  if (error instanceof z.ZodError) {
    res.status(400).json({ error: error.issues[0]?.message || 'Invalid request data.' });
    return;
  }
  const msg = error instanceof Error ? error.message : fallbackMessage;
  res.status(500).json({ error: msg || fallbackMessage });
}

export function createApp() {
  const app = express();

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.use(express.json({ limit: '2mb' }));

  // ==================== PUBLIC API ====================

  app.get('/api/public/portfolio', async (_req: Request, res: Response) => {
    try {
      const data = await getPublicPortfolio();
      res.json(data);
    } catch (error) {
      sendZodOrServerError(res, error, 'Failed to load portfolio.');
    }
  });

  // Live LeetCode & GitHub Extractors with MongoDB Snapshot History
  const SYNC_TTL_MS = 10 * 60 * 1000;
  const leetcodeCache = new Map<string, { expiresAt: number; stats: Record<string, unknown>; syncedAt: string }>();
  const githubCache = new Map<string, { expiresAt: number; stats: Record<string, unknown>; syncedAt: string }>();

  function extractLeetCodeUsername(raw: string | undefined | null): string {
    if (!raw) return '';
    const trimmed = raw.trim().replace(/^@/, '');
    if (!trimmed) return '';
    if (/^[a-zA-Z0-9_-]{1,50}$/.test(trimmed)) return trimmed;
    try {
      const parsed = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
      if (!parsed.hostname.toLowerCase().includes('leetcode.com')) return '';
      const segments = parsed.pathname.split('/').filter(Boolean);
      const candidate = segments[0] === 'u' ? segments[1] : segments[0];
      if (candidate && /^[a-zA-Z0-9_-]{1,50}$/.test(candidate)) {
        return candidate;
      }
    } catch {
      return '';
    }
    return '';
  }

  function extractGitHubUsername(raw: string | undefined | null): string {
    if (!raw) return '';
    const trimmed = raw.trim().replace(/^@/, '');
    if (!trimmed) return '';
    const ghPattern = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/;
    if (ghPattern.test(trimmed)) return trimmed;
    try {
      const parsed = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
      if (!parsed.hostname.toLowerCase().includes('github.com')) return '';
      const segments = parsed.pathname.split('/').filter(Boolean);
      const candidate = segments[0];
      if (candidate && ghPattern.test(candidate)) {
        return candidate;
      }
    } catch {
      return '';
    }
    return '';
  }

  function normalizeLeetCodeInput(raw: unknown): string {
    if (typeof raw !== 'string') return '';
    const trimmed = raw.trim();
    if (!trimmed) return '';
    const handle = extractLeetCodeUsername(trimmed);
    if (handle && !trimmed.includes('://') && !trimmed.includes('leetcode.com')) {
      return `https://leetcode.com/u/${encodeURIComponent(handle)}/`;
    }
    return trimmed;
  }

  function normalizeGitHubInput(raw: unknown): string {
    if (typeof raw !== 'string') return '';
    const trimmed = raw.trim();
    if (!trimmed) return '';
    const handle = extractGitHubUsername(trimmed);
    if (handle && !trimmed.includes('://') && !trimmed.includes('github.com')) {
      return `https://github.com/${encodeURIComponent(handle)}`;
    }
    return trimmed;
  }

  function computeMaxStreak(calendarJson: string | null | undefined, currentStreak: number): number {
    let maxRun = currentStreak;
    if (!calendarJson) return maxRun;
    try {
      const parsed = JSON.parse(calendarJson) as Record<string, number>;
      const dayIndices = Array.from(
        new Set(
          Object.entries(parsed)
            .filter(([, count]) => Number(count) > 0)
            .map(([ts]) => Math.floor(Number(ts) / 86400))
            .filter((d) => Number.isFinite(d))
        )
      ).sort((a, b) => a - b);

      let run = 0;
      for (let i = 0; i < dayIndices.length; i++) {
        if (i === 0 || dayIndices[i] === dayIndices[i - 1] + 1) {
          run += 1;
        } else {
          run = 1;
        }
        if (run > maxRun) maxRun = run;
      }
    } catch {
      return maxRun;
    }
    return maxRun;
  }

  async function fetchLiveLeetCodeStats(username: string): Promise<Record<string, unknown>> {
    const gqlResponse = await fetch('https://leetcode.com/graphql', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Referer: 'https://leetcode.com',
        'User-Agent': 'Mozilla/5.0 (compatible; PortfolioBot/1.0)',
      },
      body: JSON.stringify({
        query: `query userProfile($username: String!) {
          allQuestionsCount { difficulty count }
          matchedUser(username: $username) {
            username
            profile { ranking }
            submitStatsGlobal { acSubmissionNum { difficulty count } }
            userCalendar { streak totalActiveDays submissionCalendar }
            badges { id displayName creationDate }
          }
        }`,
        variables: { username },
      }),
    });

    if (!gqlResponse.ok) {
      throw new Error('LeetCode service temporarily unavailable.');
    }

    const payload = (await gqlResponse.json()) as {
      data?: {
        allQuestionsCount?: Array<{ difficulty: string; count: number }>;
        matchedUser?: {
          username: string;
          profile?: { ranking?: number };
          submitStatsGlobal?: {
            acSubmissionNum?: Array<{ difficulty: string; count: number }>;
          };
          userCalendar?: {
            streak?: number;
            totalActiveDays?: number;
            submissionCalendar?: string;
          };
          badges?: Array<{ id: string; displayName: string; creationDate?: string }>;
        } | null;
      };
    };

    const matched = payload.data?.matchedUser;
    if (!matched) {
      const err = new Error(`LeetCode user "@${username}" was not found.`) as Error & { status?: number };
      err.status = 404;
      throw err;
    }

    const totals = new Map<string, number>();
    for (const item of payload.data?.allQuestionsCount || []) {
      totals.set(item.difficulty, item.count);
    }
    const solved = new Map<string, number>();
    for (const item of matched.submitStatsGlobal?.acSubmissionNum || []) {
      solved.set(item.difficulty, item.count);
    }

    const easySolved = solved.get('Easy') ?? 0;
    const mediumSolved = solved.get('Medium') ?? 0;
    const hardSolved = solved.get('Hard') ?? 0;
    const totalSolved = solved.get('All') ?? easySolved + mediumSolved + hardSolved;

    const easyTotal = totals.get('Easy') ?? 0;
    const mediumTotal = totals.get('Medium') ?? 0;
    const hardTotal = totals.get('Hard') ?? 0;
    const totalQuestions = totals.get('All') ?? easyTotal + mediumTotal + hardTotal;

    const streak = matched.userCalendar?.streak ?? 0;
    const totalActiveDays = matched.userCalendar?.totalActiveDays ?? 0;
    const maxStreak = computeMaxStreak(matched.userCalendar?.submissionCalendar, streak);

    const officialBadges = (matched.badges || [])
      .map((b) => b.displayName?.trim().toUpperCase())
      .filter(Boolean);

    const derivedMilestones: string[] = [];
    if (officialBadges.length === 0) {
      if (totalActiveDays > 0) derivedMilestones.push(`${totalActiveDays} ACTIVE DAYS`);
      if (totalSolved > 0) derivedMilestones.push(`${totalSolved} PROBLEMS SOLVED`);
      if (maxStreak >= 3) derivedMilestones.push(`${maxStreak}-DAY CODING STREAK`);
    }

    return {
      username: matched.username,
      profileUrl: `https://leetcode.com/u/${encodeURIComponent(matched.username)}/`,
      ranking: matched.profile?.ranking ?? 0,
      easySolved,
      easyTotal,
      mediumSolved,
      mediumTotal,
      hardSolved,
      hardTotal,
      totalSolved,
      totalQuestions,
      streak,
      maxStreak,
      totalActiveDays,
      badges: officialBadges.length > 0 ? officialBadges : derivedMilestones,
    };
  }

  async function syncAndPersistLeetCode(
    username: string,
    source: 'admin_update' | 'auto_sync' | 'manual_refresh',
    persist = true
  ) {
    const stats = await fetchLiveLeetCodeStats(username);
    const ranking = Number(stats.ranking || 0);
    const summary = `${stats.totalSolved}/${stats.totalQuestions} solved · ${
      ranking > 0 ? `Rank #${ranking.toLocaleString()}` : 'Unranked'
    } · ${stats.streak}d streak`;

    let syncedAt = new Date().toISOString();
    if (persist) {
      const saved = await savePlatformSyncSnapshot({
        platform: 'leetcode',
        username: String(stats.username || username),
        profileUrl: String(stats.profileUrl || ''),
        stats,
        summary,
        source,
      });
      syncedAt = new Date(saved.syncedAt).toISOString();
    }

    leetcodeCache.set(username.toLowerCase(), {
      expiresAt: Date.now() + SYNC_TTL_MS,
      stats,
      syncedAt,
    });

    return { stats, syncedAt, summary };
  }

  async function fetchLiveGitHubStats(username: string): Promise<Record<string, unknown>> {
    const headers: Record<string, string> = {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'MidnightEditorialPortfolio/1.0',
    };
    if (process.env.GITHUB_TOKEN) {
      headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    }

    const [userRes, reposRes] = await Promise.all([
      fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, { headers }),
      fetch(
        `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=100&type=owner`,
        { headers }
      ),
    ]);

    if (userRes.status === 404) {
      const err = new Error(`GitHub user "@${username}" was not found.`) as Error & { status?: number };
      err.status = 404;
      throw err;
    }
    if (userRes.status === 403) {
      const err = new Error('GitHub API rate limit reached. Please try again shortly.') as Error & { status?: number };
      err.status = 429;
      throw err;
    }
    if (!userRes.ok) {
      throw new Error('GitHub service temporarily unavailable.');
    }

    const userData = (await userRes.json()) as {
      login: string;
      name?: string | null;
      html_url: string;
      public_repos?: number;
      followers?: number;
      following?: number;
      created_at?: string;
    };

    const reposData = reposRes.ok
      ? ((await reposRes.json()) as Array<{
          name: string;
          html_url: string;
          description?: string | null;
          language?: string | null;
          stargazers_count?: number;
          forks_count?: number;
          fork?: boolean;
          updated_at?: string;
        }>)
      : [];

    const ownRepos = reposData.filter((r) => !r.fork);
    const sourceRepos = ownRepos.length > 0 ? ownRepos : reposData;

    let totalStars = 0;
    let totalForks = 0;
    const langCounts = new Map<string, number>();

    for (const repo of sourceRepos) {
      totalStars += repo.stargazers_count ?? 0;
      totalForks += repo.forks_count ?? 0;
      if (repo.language) {
        langCounts.set(repo.language, (langCounts.get(repo.language) ?? 0) + 1);
      }
    }

    const taggedRepoCount = Array.from(langCounts.values()).reduce((a, b) => a + b, 0);
    const topLanguages = Array.from(langCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([name, count]) => ({
        name,
        count,
        percentage: taggedRepoCount > 0 ? Math.round((count / taggedRepoCount) * 100) : 0,
      }));

    const recentRepos = [...sourceRepos]
      .sort((a, b) => {
        const starDiff = (b.stargazers_count ?? 0) - (a.stargazers_count ?? 0);
        if (starDiff !== 0) return starDiff;
        return new Date(b.updated_at || 0).getTime() - new Date(a.updated_at || 0).getTime();
      })
      .slice(0, 4)
      .map((r) => ({
        name: r.name,
        htmlUrl: r.html_url,
        description: r.description || '',
        language: r.language || 'Code',
        stars: r.stargazers_count ?? 0,
        forks: r.forks_count ?? 0,
        updatedAt: r.updated_at || '',
      }));

    const joinedYear = userData.created_at
      ? String(new Date(userData.created_at).getUTCFullYear())
      : '';

    const publicRepos = userData.public_repos ?? sourceRepos.length;
    const followers = userData.followers ?? 0;
    const following = userData.following ?? 0;

    const highlights: string[] = [];
    if (joinedYear) highlights.push(`SINCE ${joinedYear}`);
    if (publicRepos > 0) highlights.push(`${publicRepos} PUBLIC REPOS`);
    if (totalStars > 0) highlights.push(`${totalStars} STARS EARNED`);
    if (topLanguages[0]) highlights.push(`${topLanguages[0].name.toUpperCase()} PRIMARY`);

    return {
      username: userData.login,
      name: userData.name || userData.login,
      profileUrl: userData.html_url || `https://github.com/${encodeURIComponent(userData.login)}`,
      publicRepos,
      followers,
      following,
      totalStars,
      totalForks,
      joinedYear,
      taggedRepoCount,
      topLanguages,
      recentRepos,
      highlights,
    };
  }

  async function syncAndPersistGitHub(
    username: string,
    source: 'admin_update' | 'auto_sync' | 'manual_refresh',
    persist = true
  ) {
    const stats = await fetchLiveGitHubStats(username);
    const summary = `${stats.publicRepos} repos · ${stats.totalStars} stars · ${stats.followers} followers`;

    let syncedAt = new Date().toISOString();
    if (persist) {
      const saved = await savePlatformSyncSnapshot({
        platform: 'github',
        username: String(stats.username || username),
        profileUrl: String(stats.profileUrl || ''),
        stats,
        summary,
        source,
      });
      syncedAt = new Date(saved.syncedAt).toISOString();
    }

    githubCache.set(username.toLowerCase(), {
      expiresAt: Date.now() + SYNC_TTL_MS,
      stats,
      syncedAt,
    });

    return { stats, syncedAt, summary };
  }

  function formatHistoryRows(rows: Awaited<ReturnType<typeof listPlatformSyncHistory>>) {
    return rows.map((row) => ({
      id: row.id,
      platform: row.platform,
      username: row.username,
      profileUrl: row.profileUrl,
      summary: row.summary,
      source: row.source,
      syncedAt: row.syncedAt,
    }));
  }

  app.get('/api/public/leetcode', async (_req: Request, res: Response) => {
    try {
      const profile = await getProfileAdmin();
      const username =
        extractLeetCodeUsername(profile?.leetcodeUrl) ||
        extractLeetCodeUsername(profile?.websiteUrl);

      if (!username) {
        res.json({ configured: false, stats: null });
        return;
      }

      const cacheKey = username.toLowerCase();
      const cached = leetcodeCache.get(cacheKey);
      if (cached && cached.expiresAt > Date.now()) {
        res.json({ configured: true, stats: cached.stats });
        return;
      }

      // Always serve the latest saved snapshot updated via Admin (visitors never trigger re-syncs)
      const latestDb = await getLatestPlatformSync('leetcode', username);
      if (latestDb) {
        const syncedAt = new Date(latestDb.syncedAt).toISOString();
        leetcodeCache.set(cacheKey, {
          expiresAt: Date.now() + SYNC_TTL_MS,
          stats: latestDb.stats,
          syncedAt,
        });
        res.json({ configured: true, stats: latestDb.stats });
        return;
      }

      // Bootstrap initial snapshot once if a link exists in DB before first sync
      try {
        const result = await syncAndPersistLeetCode(username, 'auto_sync', true);
        res.json({ configured: true, stats: result.stats });
      } catch (liveErr) {
        const status = (liveErr as { status?: number })?.status || 502;
        res.status(status).json({
          error: liveErr instanceof Error ? liveErr.message : 'Failed to fetch LeetCode profile.',
        });
      }
    } catch (error) {
      sendZodOrServerError(res, error, 'Failed to fetch LeetCode profile.');
    }
  });

  app.get('/api/public/github', async (_req: Request, res: Response) => {
    try {
      const profile = await getProfileAdmin();
      const username = extractGitHubUsername(profile?.githubUrl);

      if (!username) {
        res.json({ configured: false, stats: null });
        return;
      }

      const cacheKey = username.toLowerCase();
      const cached = githubCache.get(cacheKey);
      if (cached && cached.expiresAt > Date.now()) {
        res.json({ configured: true, stats: cached.stats });
        return;
      }

      // Always serve the latest saved snapshot updated via Admin (visitors never trigger re-syncs)
      const latestDb = await getLatestPlatformSync('github', username);
      if (latestDb) {
        const syncedAt = new Date(latestDb.syncedAt).toISOString();
        githubCache.set(cacheKey, {
          expiresAt: Date.now() + SYNC_TTL_MS,
          stats: latestDb.stats,
          syncedAt,
        });
        res.json({ configured: true, stats: latestDb.stats });
        return;
      }

      // Bootstrap initial snapshot once if a link exists in DB before first sync
      try {
        const result = await syncAndPersistGitHub(username, 'auto_sync', true);
        res.json({ configured: true, stats: result.stats });
      } catch (liveErr) {
        const status = (liveErr as { status?: number })?.status || 502;
        res.status(status).json({
          error: liveErr instanceof Error ? liveErr.message : 'Failed to fetch GitHub profile.',
        });
      }
    } catch (error) {
      sendZodOrServerError(res, error, 'Failed to fetch GitHub profile.');
    }
  });

  app.get('/api/public/blog/:slug', async (req: Request, res: Response) => {
    try {
      const slug = String(req.params.slug || '').trim();
      if (!slug) {
        res.status(400).json({ error: 'Invalid article slug.' });
        return;
      }
      const result = await getPublicBlogBySlug(slug);
      if (!result) {
        res.status(404).json({ error: 'Article not found.' });
        return;
      }
      res.json(result);
    } catch (error) {
      sendZodOrServerError(res, error, 'Failed to load article.');
    }
  });

  app.get('/api/public/resume', async (req: Request, res: Response) => {
    try {
      const asset = await getResumeAsset();
      const isDownload = req.query.download === '1';
      if (!asset) {
        const candidatePaths = [
          path.resolve(__dirname, 'public', 'assets', 'aistudio', 'Hari_Resume_6fcca6f7.pdf'),
          path.resolve(process.cwd(), 'public', 'assets', 'aistudio', 'Hari_Resume_6fcca6f7.pdf'),
        ];
        const defaultResumePath = candidatePaths.find((p) => fs.existsSync(p));
        if (!defaultResumePath) {
          res.status(404).json({ error: 'Resume file not found.' });
          return;
        }
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader(
          'Content-Disposition',
          `${isDownload ? 'attachment' : 'inline'}; filename="Sanneboina_Hari_Krishna_Resume.pdf"`
        );
        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.sendFile(defaultResumePath);
        return;
      }
      const buffer = Buffer.from(asset.dataBase64, 'base64');
      const safeName = asset.filename.replace(/[^a-zA-Z0-9._-]/g, '_');
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader(
        'Content-Disposition',
        `${isDownload ? 'attachment' : 'inline'}; filename="${safeName}"`
      );
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.send(buffer);
    } catch (error) {
      sendZodOrServerError(res, error, 'Failed to load resume.');
    }
  });

  app.get('/api/media/:id', async (req: Request, res: Response) => {
    try {
      const id = parseNumericId(req.params.id);
      if (!id) {
        res.status(400).json({ error: 'Invalid media ID.' });
        return;
      }
      const asset = await getMediaAssetById(id);
      if (!asset || !ALLOWED_UPLOAD_MIMES.has(asset.mimeType)) {
        res.status(404).json({ error: 'Media asset not found.' });
        return;
      }
      const buffer = Buffer.from(asset.dataBase64, 'base64');
      res.setHeader('Content-Type', asset.mimeType);
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.send(buffer);
    } catch (error) {
      sendZodOrServerError(res, error, 'Failed to load media.');
    }
  });

  app.post('/api/contact', async (req: Request, res: Response) => {
    try {
      const parsed = contactSchema.parse(req.body);
      const created = await createContactMessage(parsed);
      res.status(201).json({ id: created.id, message: 'Message received.' });
    } catch (error) {
      sendZodOrServerError(res, error, 'Failed to submit contact message.');
    }
  });

  // ==================== AUTH CHECK ====================

  app.get('/api/auth/me', requireAuth, (req: AuthRequest, res: Response) => {
    res.json({ user: req.dbUser });
  });

  // ==================== PRIVATE ADMIN API ====================

  const adminRouter = express.Router();
  adminRouter.use(requireAuth, requireAdmin);

  adminRouter.get('/overview', async (_req: AuthRequest, res: Response) => {
    try {
      const overview = await getAdminOverview();
      res.json(overview);
    } catch (error) {
      sendZodOrServerError(res, error, 'Failed to load overview.');
    }
  });

  // Profile
  adminRouter.get('/profile', async (_req: AuthRequest, res: Response) => {
    try {
      res.json(await getProfileAdmin());
    } catch (error) {
      sendZodOrServerError(res, error, 'Failed to load profile.');
    }
  });

  adminRouter.put('/profile', async (req: AuthRequest, res: Response) => {
    try {
      const normalizeSocialHandleUrl = (raw: unknown, baseUrl: string) => {
        if (typeof raw !== 'string') return '';
        const trimmed = raw.trim();
        if (!trimmed) return '';
        if (/^https?:\/\//i.test(trimmed)) return trimmed;
        const handle = trimmed.replace(/^@/, '').replace(/^\/+|\/+$/g, '');
        return handle ? `${baseUrl}/${handle}` : '';
      };

      const normalizedBody = {
        ...req.body,
        githubUrl: normalizeGitHubInput(req.body?.githubUrl),
        leetcodeUrl: normalizeLeetCodeInput(req.body?.leetcodeUrl),
        instagramUrl: normalizeSocialHandleUrl(req.body?.instagramUrl, 'https://www.instagram.com'),
        twitterUrl: normalizeSocialHandleUrl(req.body?.twitterUrl, 'https://x.com'),
      };
      const parsed = profileSchema.parse(normalizedBody);
      const updated = await updateProfileAdmin(parsed);

      // Clear caches so public portfolio switches immediately to updated accounts
      leetcodeCache.clear();
      githubCache.clear();

      const lcHandle =
        extractLeetCodeUsername(updated.leetcodeUrl) ||
        extractLeetCodeUsername(updated.websiteUrl);
      const ghHandle = extractGitHubUsername(updated.githubUrl);

      const syncStatus: {
        leetcode?: { ok: boolean; username?: string; summary?: string; error?: string };
        github?: { ok: boolean; username?: string; summary?: string; error?: string };
      } = {};

      await Promise.all([
        lcHandle
          ? syncAndPersistLeetCode(lcHandle, 'admin_update', true)
              .then((r) => {
                syncStatus.leetcode = { ok: true, username: lcHandle, summary: r.summary };
              })
              .catch((err) => {
                syncStatus.leetcode = {
                  ok: false,
                  username: lcHandle,
                  error: err instanceof Error ? err.message : 'Sync failed',
                };
              })
          : Promise.resolve(),
        ghHandle
          ? syncAndPersistGitHub(ghHandle, 'admin_update', true)
              .then((r) => {
                syncStatus.github = { ok: true, username: ghHandle, summary: r.summary };
              })
              .catch((err) => {
                syncStatus.github = {
                  ok: false,
                  username: ghHandle,
                  error: err instanceof Error ? err.message : 'Sync failed',
                };
              })
          : Promise.resolve(),
      ]);

      res.json({ ...updated, syncStatus });
    } catch (error) {
      sendZodOrServerError(res, error, 'Failed to update profile.');
    }
  });

  // Platform Sync History (LeetCode & GitHub)
  adminRouter.get('/platform-history', async (req: AuthRequest, res: Response) => {
    try {
      const platformRaw = typeof req.query.platform === 'string' ? req.query.platform : '';
      const platform =
        platformRaw === 'leetcode' || platformRaw === 'github' ? platformRaw : undefined;
      const rows = await listPlatformSyncHistory(platform, undefined, 40);
      res.json(formatHistoryRows(rows));
    } catch (error) {
      sendZodOrServerError(res, error, 'Failed to load platform sync history.');
    }
  });

  adminRouter.post('/platform-sync', async (_req: AuthRequest, res: Response) => {
    try {
      const profile = await getProfileAdmin();
      leetcodeCache.clear();
      githubCache.clear();

      const lcHandle =
        extractLeetCodeUsername(profile?.leetcodeUrl) ||
        extractLeetCodeUsername(profile?.websiteUrl);
      const ghHandle = extractGitHubUsername(profile?.githubUrl);

      const results: {
        leetcode?: { ok: boolean; username?: string; summary?: string; error?: string };
        github?: { ok: boolean; username?: string; summary?: string; error?: string };
      } = {};

      await Promise.all([
        lcHandle
          ? syncAndPersistLeetCode(lcHandle, 'manual_refresh', true)
              .then((r) => {
                results.leetcode = { ok: true, username: lcHandle, summary: r.summary };
              })
              .catch((err) => {
                results.leetcode = {
                  ok: false,
                  username: lcHandle,
                  error: err instanceof Error ? err.message : 'Sync failed',
                };
              })
          : Promise.resolve(),
        ghHandle
          ? syncAndPersistGitHub(ghHandle, 'manual_refresh', true)
              .then((r) => {
                results.github = { ok: true, username: ghHandle, summary: r.summary };
              })
              .catch((err) => {
                results.github = {
                  ok: false,
                  username: ghHandle,
                  error: err instanceof Error ? err.message : 'Sync failed',
                };
              })
          : Promise.resolve(),
      ]);

      if (results.leetcode?.ok || results.github?.ok) {
        await updateProfileAdmin({});
      }

      const history = await listPlatformSyncHistory(undefined, undefined, 40);
      res.json({ results, history: formatHistoryRows(history) });
    } catch (error) {
      sendZodOrServerError(res, error, 'Failed to sync platforms.');
    }
  });

  // Site Settings
  adminRouter.get('/settings', async (_req: AuthRequest, res: Response) => {
    try {
      res.json(await getSettingsAdmin());
    } catch (error) {
      sendZodOrServerError(res, error, 'Failed to load settings.');
    }
  });

  adminRouter.put('/settings', async (req: AuthRequest, res: Response) => {
    try {
      const parsed = settingsSchema.parse(req.body);
      const updated = await updateSettingsAdmin(parsed);
      res.json(updated);
    } catch (error) {
      sendZodOrServerError(res, error, 'Failed to update settings.');
    }
  });

  // File Upload (Images & PDFs)
  adminRouter.post(
    '/upload',
    (req, res, next) => {
      upload.single('file')(req, res, (err) => {
        if (err) {
          res.status(400).json({ error: err.message || 'File upload failed.' });
          return;
        }
        next();
      });
    },
    async (req: AuthRequest, res: Response) => {
      try {
        const file = req.file;
        if (!file) {
          res.status(400).json({ error: 'No file provided.' });
          return;
        }
        const saved = await createMediaAsset({
          filename: file.originalname.slice(0, 180),
          mimeType: file.mimetype,
          sizeBytes: file.size,
          dataBase64: file.buffer.toString('base64'),
          uploadedByUid: req.dbUser?.uid || '',
        });
        res.status(201).json({
          id: saved.id,
          url: `/api/media/${saved.id}`,
          filename: saved.filename,
          mimeType: saved.mimeType,
          sizeBytes: saved.sizeBytes,
        });
      } catch (error) {
        sendZodOrServerError(res, error, 'Failed to save uploaded file.');
      }
    }
  );

  // Resume Upload (PDF only)
  adminRouter.post(
    '/resume',
    (req, res, next) => {
      upload.single('file')(req, res, (err) => {
        if (err) {
          res.status(400).json({ error: err.message || 'Resume upload failed.' });
          return;
        }
        next();
      });
    },
    async (req: AuthRequest, res: Response) => {
      try {
        const file = req.file;
        if (!file) {
          res.status(400).json({ error: 'Please select a PDF file.' });
          return;
        }
        if (file.mimetype !== 'application/pdf') {
          res.status(400).json({ error: 'Resume must be a PDF document.' });
          return;
        }
        const saved = await createMediaAsset({
          filename: file.originalname.slice(0, 180),
          mimeType: file.mimetype,
          sizeBytes: file.size,
          dataBase64: file.buffer.toString('base64'),
          uploadedByUid: req.dbUser?.uid || '',
        });
        const updated = await updateProfileAdmin({
          resumeMediaId: saved.id,
          resumeFilename: saved.filename,
        });
        res.status(201).json(updated);
      } catch (error) {
        sendZodOrServerError(res, error, 'Failed to upload resume.');
      }
    }
  );

  // Projects CRUD
  adminRouter.get('/projects', async (_req, res) => {
    try {
      res.json(await listProjectsAdmin());
    } catch (error) {
      sendZodOrServerError(res, error, 'Failed to list projects.');
    }
  });

  adminRouter.post('/projects', async (req, res) => {
    try {
      const parsed = projectSchema.parse(req.body);
      const finalSlug = slugify(parsed.slug || parsed.title);
      const created = await createProjectAdmin({ ...parsed, slug: finalSlug });
      res.status(201).json(created);
    } catch (error) {
      sendZodOrServerError(res, error, 'Failed to create project.');
    }
  });

  adminRouter.put('/projects/:id', async (req, res) => {
    try {
      const id = parseNumericId(req.params.id);
      if (!id) {
        res.status(400).json({ error: 'Invalid project ID.' });
        return;
      }
      const parsed = projectSchema.parse(req.body);
      const finalSlug = slugify(parsed.slug || parsed.title);
      const updated = await updateProjectAdmin(id, { ...parsed, slug: finalSlug });
      if (!updated) {
        res.status(404).json({ error: 'Project not found.' });
        return;
      }
      res.json(updated);
    } catch (error) {
      sendZodOrServerError(res, error, 'Failed to update project.');
    }
  });

  adminRouter.delete('/projects/:id', async (req, res) => {
    try {
      const id = parseNumericId(req.params.id);
      if (!id) {
        res.status(400).json({ error: 'Invalid project ID.' });
        return;
      }
      const deleted = await deleteProjectAdmin(id);
      if (!deleted) {
        res.status(404).json({ error: 'Project not found.' });
        return;
      }
      res.json({ deleted: true, id });
    } catch (error) {
      sendZodOrServerError(res, error, 'Failed to delete project.');
    }
  });

  // Skills CRUD
  adminRouter.get('/skills', async (_req, res) => {
    try {
      res.json(await listSkillsAdmin());
    } catch (error) {
      sendZodOrServerError(res, error, 'Failed to list skills.');
    }
  });

  adminRouter.post('/skills', async (req, res) => {
    try {
      const parsed = skillSchema.parse(req.body);
      res.status(201).json(await createSkillAdmin(parsed));
    } catch (error) {
      sendZodOrServerError(res, error, 'Failed to create skill.');
    }
  });

  adminRouter.put('/skills/:id', async (req, res) => {
    try {
      const id = parseNumericId(req.params.id);
      if (!id) {
        res.status(400).json({ error: 'Invalid skill ID.' });
        return;
      }
      const parsed = skillSchema.parse(req.body);
      const updated = await updateSkillAdmin(id, parsed);
      if (!updated) {
        res.status(404).json({ error: 'Skill not found.' });
        return;
      }
      res.json(updated);
    } catch (error) {
      sendZodOrServerError(res, error, 'Failed to update skill.');
    }
  });

  adminRouter.delete('/skills/:id', async (req, res) => {
    try {
      const id = parseNumericId(req.params.id);
      if (!id) {
        res.status(400).json({ error: 'Invalid skill ID.' });
        return;
      }
      const deleted = await deleteSkillAdmin(id);
      if (!deleted) {
        res.status(404).json({ error: 'Skill not found.' });
        return;
      }
      res.json({ deleted: true, id });
    } catch (error) {
      sendZodOrServerError(res, error, 'Failed to delete skill.');
    }
  });

  // Certifications CRUD
  adminRouter.get('/certifications', async (_req, res) => {
    try {
      res.json(await listCertificationsAdmin());
    } catch (error) {
      sendZodOrServerError(res, error, 'Failed to list certifications.');
    }
  });

  adminRouter.post('/certifications', async (req, res) => {
    try {
      const parsed = certificationSchema.parse(req.body);
      res.status(201).json(await createCertificationAdmin(parsed));
    } catch (error) {
      sendZodOrServerError(res, error, 'Failed to create certification.');
    }
  });

  adminRouter.put('/certifications/:id', async (req, res) => {
    try {
      const id = parseNumericId(req.params.id);
      if (!id) {
        res.status(400).json({ error: 'Invalid certification ID.' });
        return;
      }
      const parsed = certificationSchema.parse(req.body);
      const updated = await updateCertificationAdmin(id, parsed);
      if (!updated) {
        res.status(404).json({ error: 'Certification not found.' });
        return;
      }
      res.json(updated);
    } catch (error) {
      sendZodOrServerError(res, error, 'Failed to update certification.');
    }
  });

  adminRouter.delete('/certifications/:id', async (req, res) => {
    try {
      const id = parseNumericId(req.params.id);
      if (!id) {
        res.status(400).json({ error: 'Invalid certification ID.' });
        return;
      }
      const deleted = await deleteCertificationAdmin(id);
      if (!deleted) {
        res.status(404).json({ error: 'Certification not found.' });
        return;
      }
      res.json({ deleted: true, id });
    } catch (error) {
      sendZodOrServerError(res, error, 'Failed to delete certification.');
    }
  });

  // Experience CRUD
  adminRouter.get('/experiences', async (_req, res) => {
    try {
      res.json(await listExperiencesAdmin());
    } catch (error) {
      sendZodOrServerError(res, error, 'Failed to list experiences.');
    }
  });

  adminRouter.post('/experiences', async (req, res) => {
    try {
      const parsed = experienceSchema.parse(req.body);
      res.status(201).json(await createExperienceAdmin(parsed));
    } catch (error) {
      sendZodOrServerError(res, error, 'Failed to create experience.');
    }
  });

  adminRouter.put('/experiences/:id', async (req, res) => {
    try {
      const id = parseNumericId(req.params.id);
      if (!id) {
        res.status(400).json({ error: 'Invalid experience ID.' });
        return;
      }
      const parsed = experienceSchema.parse(req.body);
      const updated = await updateExperienceAdmin(id, parsed);
      if (!updated) {
        res.status(404).json({ error: 'Experience not found.' });
        return;
      }
      res.json(updated);
    } catch (error) {
      sendZodOrServerError(res, error, 'Failed to update experience.');
    }
  });

  adminRouter.delete('/experiences/:id', async (req, res) => {
    try {
      const id = parseNumericId(req.params.id);
      if (!id) {
        res.status(400).json({ error: 'Invalid experience ID.' });
        return;
      }
      const deleted = await deleteExperienceAdmin(id);
      if (!deleted) {
        res.status(404).json({ error: 'Experience not found.' });
        return;
      }
      res.json({ deleted: true, id });
    } catch (error) {
      sendZodOrServerError(res, error, 'Failed to delete experience.');
    }
  });

  // Education CRUD
  adminRouter.get('/education', async (_req, res) => {
    try {
      res.json(await listEducationAdmin());
    } catch (error) {
      sendZodOrServerError(res, error, 'Failed to list education.');
    }
  });

  adminRouter.post('/education', async (req, res) => {
    try {
      const parsed = educationSchema.parse(req.body);
      res.status(201).json(await createEducationAdmin(parsed));
    } catch (error) {
      sendZodOrServerError(res, error, 'Failed to create education.');
    }
  });

  adminRouter.put('/education/:id', async (req, res) => {
    try {
      const id = parseNumericId(req.params.id);
      if (!id) {
        res.status(400).json({ error: 'Invalid education ID.' });
        return;
      }
      const parsed = educationSchema.parse(req.body);
      const updated = await updateEducationAdmin(id, parsed);
      if (!updated) {
        res.status(404).json({ error: 'Education entry not found.' });
        return;
      }
      res.json(updated);
    } catch (error) {
      sendZodOrServerError(res, error, 'Failed to update education.');
    }
  });

  adminRouter.delete('/education/:id', async (req, res) => {
    try {
      const id = parseNumericId(req.params.id);
      if (!id) {
        res.status(400).json({ error: 'Invalid education ID.' });
        return;
      }
      const deleted = await deleteEducationAdmin(id);
      if (!deleted) {
        res.status(404).json({ error: 'Education entry not found.' });
        return;
      }
      res.json({ deleted: true, id });
    } catch (error) {
      sendZodOrServerError(res, error, 'Failed to delete education.');
    }
  });

  // Blog Categories CRUD
  adminRouter.get('/blog-categories', async (_req, res) => {
    try {
      res.json(await listBlogCategoriesAdmin());
    } catch (error) {
      sendZodOrServerError(res, error, 'Failed to list blog categories.');
    }
  });

  adminRouter.post('/blog-categories', async (req, res) => {
    try {
      const parsed = blogCategorySchema.parse(req.body);
      const created = await createBlogCategoryAdmin({
        ...parsed,
        slug: slugify(parsed.name),
      });
      res.status(201).json(created);
    } catch (error) {
      sendZodOrServerError(res, error, 'Failed to create blog category.');
    }
  });

  adminRouter.delete('/blog-categories/:id', async (req, res) => {
    try {
      const id = parseNumericId(req.params.id);
      if (!id) {
        res.status(400).json({ error: 'Invalid category ID.' });
        return;
      }
      const deleted = await deleteBlogCategoryAdmin(id);
      if (!deleted) {
        res.status(404).json({ error: 'Category not found.' });
        return;
      }
      res.json({ deleted: true, id });
    } catch (error) {
      sendZodOrServerError(res, error, 'Failed to delete category.');
    }
  });

  // Blog Posts CRUD
  adminRouter.get('/blog', async (_req, res) => {
    try {
      res.json(await listBlogPostsAdmin());
    } catch (error) {
      sendZodOrServerError(res, error, 'Failed to list blog posts.');
    }
  });

  adminRouter.post('/blog', async (req, res) => {
    try {
      const parsed = blogPostSchema.parse(req.body);
      const created = await createBlogPostAdmin({
        ...parsed,
        slug: slugify(parsed.slug || parsed.title),
        categoryId: parsed.categoryId ?? null,
        readingTimeMinutes: estimateReadingTime(parsed.content),
        publishedAt: parsed.status === 'published' ? new Date() : null,
      });
      res.status(201).json(created);
    } catch (error) {
      sendZodOrServerError(res, error, 'Failed to create blog post.');
    }
  });

  adminRouter.put('/blog/:id', async (req, res) => {
    try {
      const id = parseNumericId(req.params.id);
      if (!id) {
        res.status(400).json({ error: 'Invalid post ID.' });
        return;
      }
      const parsed = blogPostSchema.parse(req.body);
      const updated = await updateBlogPostAdmin(id, {
        ...parsed,
        slug: slugify(parsed.slug || parsed.title),
        categoryId: parsed.categoryId ?? null,
        readingTimeMinutes: estimateReadingTime(parsed.content),
        publishedAt: parsed.status === 'published' ? new Date() : null,
      });
      if (!updated) {
        res.status(404).json({ error: 'Blog post not found.' });
        return;
      }
      res.json(updated);
    } catch (error) {
      sendZodOrServerError(res, error, 'Failed to update blog post.');
    }
  });

  adminRouter.delete('/blog/:id', async (req, res) => {
    try {
      const id = parseNumericId(req.params.id);
      if (!id) {
        res.status(400).json({ error: 'Invalid post ID.' });
        return;
      }
      const deleted = await deleteBlogPostAdmin(id);
      if (!deleted) {
        res.status(404).json({ error: 'Blog post not found.' });
        return;
      }
      res.json({ deleted: true, id });
    } catch (error) {
      sendZodOrServerError(res, error, 'Failed to delete blog post.');
    }
  });

  // Achievements CRUD
  adminRouter.get('/achievements', async (_req, res) => {
    try {
      res.json(await listAchievementsAdmin());
    } catch (error) {
      sendZodOrServerError(res, error, 'Failed to list achievements.');
    }
  });

  adminRouter.post('/achievements', async (req, res) => {
    try {
      const parsed = achievementSchema.parse(req.body);
      res.status(201).json(await createAchievementAdmin(parsed));
    } catch (error) {
      sendZodOrServerError(res, error, 'Failed to create achievement.');
    }
  });

  adminRouter.put('/achievements/:id', async (req, res) => {
    try {
      const id = parseNumericId(req.params.id);
      if (!id) {
        res.status(400).json({ error: 'Invalid achievement ID.' });
        return;
      }
      const parsed = achievementSchema.parse(req.body);
      const updated = await updateAchievementAdmin(id, parsed);
      if (!updated) {
        res.status(404).json({ error: 'Achievement not found.' });
        return;
      }
      res.json(updated);
    } catch (error) {
      sendZodOrServerError(res, error, 'Failed to update achievement.');
    }
  });

  adminRouter.delete('/achievements/:id', async (req, res) => {
    try {
      const id = parseNumericId(req.params.id);
      if (!id) {
        res.status(400).json({ error: 'Invalid achievement ID.' });
        return;
      }
      const deleted = await deleteAchievementAdmin(id);
      if (!deleted) {
        res.status(404).json({ error: 'Achievement not found.' });
        return;
      }
      res.json({ deleted: true, id });
    } catch (error) {
      sendZodOrServerError(res, error, 'Failed to delete achievement.');
    }
  });

  // Contact Messages CRUD
  adminRouter.get('/messages', async (_req, res) => {
    try {
      res.json(await listContactMessagesAdmin());
    } catch (error) {
      sendZodOrServerError(res, error, 'Failed to list contact messages.');
    }
  });

  adminRouter.patch('/messages/:id', async (req, res) => {
    try {
      const id = parseNumericId(req.params.id);
      if (!id) {
        res.status(400).json({ error: 'Invalid message ID.' });
        return;
      }
      const parsed = z.object({ isRead: z.boolean() }).parse(req.body);
      const updated = await updateContactMessageReadAdmin(id, parsed.isRead);
      if (!updated) {
        res.status(404).json({ error: 'Message not found.' });
        return;
      }
      res.json(updated);
    } catch (error) {
      sendZodOrServerError(res, error, 'Failed to update message.');
    }
  });

  adminRouter.delete('/messages/:id', async (req, res) => {
    try {
      const id = parseNumericId(req.params.id);
      if (!id) {
        res.status(400).json({ error: 'Invalid message ID.' });
        return;
      }
      const deleted = await deleteContactMessageAdmin(id);
      if (!deleted) {
        res.status(404).json({ error: 'Message not found.' });
        return;
      }
      res.json({ deleted: true, id });
    } catch (error) {
      sendZodOrServerError(res, error, 'Failed to delete message.');
    }
  });

  app.use('/api/admin', adminRouter);

  return app;
}

const app = createApp();

export default app;

async function startServer() {
  const PORT = Number(process.env.PORT || 3000);

  // ==================== FRONTEND SERVING ====================

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Midnight Editorial server running on http://0.0.0.0:${PORT}`);
  });
}

if (!process.env.VERCEL) {
  startServer().catch((err) => {
    console.error('Fatal server startup error:', err);
    process.exit(1);
  });
}
