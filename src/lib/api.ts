import type {
  GitHubApiResponse,
  LeetCodeApiResponse,
  PublicPortfolioData,
} from '../types/portfolio';

export async function fetchPublicPortfolio(): Promise<PublicPortfolioData> {
  const res = await fetch('/api/public/portfolio', { cache: 'no-store' });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to load portfolio data.');
  }
  return res.json();
}

export async function fetchPublicLeetCode(): Promise<LeetCodeApiResponse> {
  const res = await fetch('/api/public/leetcode', { cache: 'no-store' });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Unable to load LeetCode profile.');
  }
  return data as LeetCodeApiResponse;
}

export async function fetchPublicGitHub(): Promise<GitHubApiResponse> {
  const res = await fetch('/api/public/github', { cache: 'no-store' });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Unable to load GitHub profile.');
  }
  return data as GitHubApiResponse;
}

export async function submitContactForm(payload: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<{ id: number; message: string }> {
  const res = await fetch('/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Unable to send your message right now.');
  }
  return data;
}

export async function adminFetch<T>(
  path: string,
  token: string,
  options: RequestInit = {}
): Promise<T> {
  const headers = new Headers(options.headers || {});
  headers.set('Authorization', `Bearer ${token}`);
  if (options.body && !(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetch(path, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export async function adminUploadFile(
  file: File,
  token: string
): Promise<{ id: number; url: string; filename: string; mimeType: string; sizeBytes: number }> {
  const formData = new FormData();
  formData.append('file', file);
  return adminFetch('/api/admin/upload', token, {
    method: 'POST',
    body: formData,
  });
}

export async function adminUploadResume(file: File, token: string) {
  const formData = new FormData();
  formData.append('file', file);
  return adminFetch('/api/admin/resume', token, {
    method: 'POST',
    body: formData,
  });
}

export function safeHref(url: string | undefined | null): string | undefined {
  if (!url) return undefined;
  const trimmed = url.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return undefined;
  }
  return undefined;
}
