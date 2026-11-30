import React, { Component, useCallback, useEffect, useState } from 'react';
import type { PublicPortfolioData } from './types/portfolio';
import { fetchPublicPortfolio } from './lib/api';
import { AuthProvider } from './context/AuthContext';
import { MagneticCursor } from './components/ui/MagneticCursor';
import { Navbar } from './components/sections/Navbar';
import { HeroSection } from './components/sections/HeroSection';
import { AboutSection } from './components/sections/AboutSection';
import { ProjectsSection } from './components/sections/ProjectsSection';
import { SkillsSection } from './components/sections/SkillsSection';
import { ExperienceSection } from './components/sections/ExperienceSection';
import { EducationSection } from './components/sections/EducationSection';
import { CertificationsAchievementsSection } from './components/sections/CertificationsAchievementsSection';
import { LeetCodeSection } from './components/sections/LeetCodeSection';
import { GitHubSection } from './components/sections/GitHubSection';
import { ResumeModal } from './components/sections/ResumeModal';
import { ContactSection } from './components/sections/ContactSection';
import { Footer } from './components/sections/Footer';
import { AdminDashboard } from './components/admin/AdminDashboard';

class ErrorBoundary extends Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message || 'An unexpected error occurred.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#101010] px-6 text-center">
          <div className="max-w-md border border-[#343434] bg-[#191919] p-10">
            <p className="font-mono text-xs text-[#B39A65]">Midnight Editorial</p>
            <h1 className="mt-3 font-serif text-2xl text-[#F4F0E8]">Something went wrong</h1>
            <p className="mt-3 text-sm text-[#A3A3A3]">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 bg-[#B39A65] px-5 py-2.5 text-xs font-medium text-[#101010]"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function PortfolioApp() {
  const [path, setPath] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );
  const [data, setData] = useState<PublicPortfolioData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [resumeOpen, setResumeOpen] = useState(false);

  const loadPortfolio = useCallback(async () => {
    try {
      const portfolio = await fetchPublicPortfolio();
      setData(portfolio);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load portfolio.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPortfolio();
  }, [loadPortfolio]);

  // Automatically re-sync portfolio when returning to tab (e.g., after editing in /admin in another tab)
  useEffect(() => {
    if (path.startsWith('/admin')) return;
    const handleRefresh = () => {
      if (document.visibilityState === 'visible') {
        loadPortfolio();
      }
    };
    window.addEventListener('focus', handleRefresh);
    document.addEventListener('visibilitychange', handleRefresh);
    return () => {
      window.removeEventListener('focus', handleRefresh);
      document.removeEventListener('visibilitychange', handleRefresh);
    };
  }, [path, loadPortfolio]);

  useEffect(() => {
    const handlePop = () => setPath(window.location.pathname);
    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, []);

  // Apply dynamic accent color and SEO metadata from MongoDB site_settings
  useEffect(() => {
    if (!data?.settings) return;
    document.documentElement.style.setProperty(
      '--color-accent',
      data.settings.accentColor || '#B39A65'
    );
    if (data.settings.seoTitle) {
      document.title = path.startsWith('/admin')
        ? `Admin — ${data.settings.siteTitle}`
        : data.settings.seoTitle;
    }
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && data.settings.seoDescription) {
      metaDesc.setAttribute('content', data.settings.seoDescription);
    }
  }, [data?.settings, path]);

  const navigate = useCallback((nextPath: string) => {
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
      setPath(nextPath);
    }
  }, []);

  const handleNavigateHome = useCallback(
    (sectionId?: string) => {
      if (path !== '/') {
        navigate('/');
        window.setTimeout(() => {
          if (!sectionId || sectionId === 'top') {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          } else {
            document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
          }
        }, 80);
        return;
      }
      if (!sectionId || sectionId === 'top') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }
    },
    [path, navigate]
  );

  // Private Admin Route
  if (path === '/admin' || path.startsWith('/admin/')) {
    return (
      <AdminDashboard
        onNavigatePublic={() => {
          navigate('/');
          loadPortfolio();
          window.scrollTo({ top: 0 });
        }}
        onPortfolioMutated={loadPortfolio}
      />
    );
  }

  // Loading Skeleton for Public Portfolio
  if (loading) {
    return (
      <div className="min-h-screen bg-[#101010] px-6 py-28">
        <div className="mx-auto max-w-7xl space-y-10 animate-pulse">
          <div className="h-4 w-48 bg-[#1E1E1E]" />
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-7">
              <div className="h-16 w-4/5 bg-[#1E1E1E]" />
              <div className="h-16 w-3/5 bg-[#1E1E1E]" />
              <div className="h-24 w-full bg-[#191919]" />
            </div>
            <div className="aspect-[3/4] bg-[#191919] lg:col-span-5" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#101010] px-6 text-center">
        <div className="max-w-md border border-[#343434] bg-[#191919] p-10">
          <p className="font-mono text-xs text-[var(--color-accent)]">Midnight Editorial</p>
          <h1 className="mt-3 font-serif text-2xl text-[#F4F0E8]">Unable to load portfolio</h1>
          <p className="mt-3 text-sm text-[#A3A3A3]">{error || 'Please try again shortly.'}</p>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              loadPortfolio();
            }}
            className="mt-6 bg-[var(--color-accent)] px-5 py-2.5 text-xs font-medium text-[#101010]"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen overflow-x-clip bg-[#101010] text-[#F4F0E8]">
      <MagneticCursor />

      <Navbar
        profile={data.profile}
        settings={data.settings}
        onNavigateHome={handleNavigateHome}
        onOpenResume={() => setResumeOpen(true)}
        activePath={path}
      />

      <main>
        <HeroSection
          profile={data.profile}
          settings={data.settings}
          onExploreProjects={() => handleNavigateHome('projects')}
          onContact={() => handleNavigateHome('contact')}
          onOpenResume={() => setResumeOpen(true)}
          projectCount={data.projects.length}
          experienceYears={data.education[0]?.gpa || '7.74 CGPA'}
          skillCount={data.skills.length}
        />

        <AboutSection
          profile={data.profile}
          education={data.education}
          projectCount={data.projects.length}
          certificationCount={data.certifications.length}
        />

        <SkillsSection skills={data.skills} />

        <ProjectsSection projects={data.projects} />

        <CertificationsAchievementsSection
          certifications={data.certifications}
          achievements={data.achievements}
        />

        <ExperienceSection experiences={data.experiences} />

        <EducationSection education={data.education} />

        <LeetCodeSection profile={data.profile} />

        <GitHubSection profile={data.profile} />

        <ContactSection profile={data.profile} />
      </main>

      <Footer
        profile={data.profile}
        settings={data.settings}
        onBackToHome={() => handleNavigateHome('top')}
      />

      <ResumeModal
        open={resumeOpen}
        onClose={() => setResumeOpen(false)}
        filename={data.profile.resumeFilename}
        resumeMediaId={data.profile.resumeMediaId}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <PortfolioApp />
      </AuthProvider>
    </ErrorBoundary>
  );
}
