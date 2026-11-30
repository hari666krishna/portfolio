import React, { useCallback, useState } from 'react';
import {
  Award,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileText,
  FolderKanban,
  GraduationCap,
  Inbox,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  Settings,
  ShieldAlert,
  Sparkles,
  Trophy,
  UserCircle2,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ToastContainer } from '../ui/Toast';
import type { ToastItem } from '../ui/Toast';
import { AdminOverview } from './AdminOverview';
import { AdminProfileModule, AdminSettingsModule } from './AdminProfileSettings';
import { AdminProjectsModule } from './AdminProjectsModule';
import { AdminCertificationsModule, AdminSkillsModule } from './AdminSkillsCertsModule';
import {
  AdminAchievementsModule,
  AdminEducationModule,
  AdminExperienceModule,
} from './AdminCareerModule';
import { AdminMessagesModule, AdminResumeModule } from './AdminResumeMessagesModule';

interface AdminDashboardProps {
  onNavigatePublic: () => void;
  onPortfolioMutated: () => void;
}

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'profile', label: 'Profile', icon: UserCircle2 },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'skills', label: 'Skills', icon: Sparkles },
  { id: 'certifications', label: 'Certifications', icon: Award },
  { id: 'experience', label: 'Experience', icon: Briefcase },
  { id: 'education', label: 'Education', icon: GraduationCap },
  { id: 'achievements', label: 'Achievements', icon: Trophy },
  { id: 'resume', label: 'Resume', icon: FileText },
  { id: 'messages', label: 'Messages', icon: Inbox },
  { id: 'settings', label: 'Settings', icon: Settings },
] as const;

type AdminTab = (typeof NAV_ITEMS)[number]['id'];

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  onNavigatePublic,
  onPortfolioMutated,
}) => {
  const { firebaseUser, dbUser, isAdmin, loading, authError, signInWithGoogle, logout, getToken } =
    useAuth();
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const notify = useCallback((type: 'success' | 'error', message: string) => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev, { id, type, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Auth Loading State
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#101010] px-6">
        <div className="w-full max-w-md border border-[#343434] bg-[#191919] p-8 text-center">
          <p className="font-mono text-xs text-[var(--color-accent)]">Midnight Editorial</p>
          <p className="mt-3 font-serif text-xl text-[#F4F0E8]">Verifying session...</p>
        </div>
      </div>
    );
  }

  // Unauthenticated Sign-In Gate
  if (!firebaseUser) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#101010] px-6">
        <div className="w-full max-w-md border border-[#343434] bg-[#191919] p-10">
          <div className="flex h-11 w-11 items-center justify-center border border-[#343434] bg-[#101010]">
            <Lock className="h-4 w-4 text-[var(--color-accent)]" />
          </div>
          <p className="mt-6 font-mono text-xs text-[var(--color-accent)]">
            Private Editorial Console
          </p>
          <h1 className="mt-2 font-serif text-3xl font-normal text-[#F4F0E8]">
            Administrator Sign In
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#A3A3A3]">
            Sign in with your authorized Google account to manage projects, credentials,
            achievements, resume files, and private messages.
          </p>

          {authError && (
            <div
              role="alert"
              className="mt-5 border border-red-800/70 bg-red-950/30 px-4 py-3 text-xs text-red-200"
            >
              {authError}
            </div>
          )}

          <button
            type="button"
            onClick={signInWithGoogle}
            className="mt-7 flex h-12 w-full items-center justify-center gap-3 bg-[var(--color-accent)] text-sm font-medium text-[#101010] transition-opacity hover:opacity-90"
          >
            <span>Continue with Google</span>
          </button>

          <button
            type="button"
            onClick={onNavigatePublic}
            className="mt-4 flex h-10 w-full items-center justify-center border border-[#343434] text-xs text-[#A3A3A3] transition-colors hover:border-[#F4F0E8] hover:text-[#F4F0E8]"
          >
            Return to Public Portfolio
          </button>
        </div>
      </div>
    );
  }

  // Authenticated Non-Admin Access Denied Gate
  if (!isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#101010] px-6">
        <div className="w-full max-w-md border border-[#343434] bg-[#191919] p-10">
          <ShieldAlert className="h-8 w-8 text-red-400" />
          <h1 className="mt-5 font-serif text-2xl text-[#F4F0E8]">Administrator Access Required</h1>
          <p className="mt-3 text-sm leading-relaxed text-[#A3A3A3]">
            Signed in as <span className="text-[#F4F0E8]">{dbUser?.email || firebaseUser.email}</span>
            , which does not hold administrator privileges for this portfolio.
          </p>
          <div className="mt-7 flex flex-col gap-3">
            <button
              type="button"
              onClick={logout}
              className="h-11 w-full bg-[var(--color-accent)] text-xs font-medium text-[#101010]"
            >
              Sign Out &amp; Switch Account
            </button>
            <button
              type="button"
              onClick={onNavigatePublic}
              className="h-10 w-full border border-[#343434] text-xs text-[#A3A3A3] hover:text-[#F4F0E8]"
            >
              Return to Public Portfolio
            </button>
          </div>
        </div>
      </div>
    );
  }

  const activeNav = NAV_ITEMS.find((n) => n.id === activeTab) || NAV_ITEMS[0];

  const moduleProps = {
    getToken,
    notify,
    onDataChanged: onPortfolioMutated,
  };

  const renderModule = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <AdminOverview
            getToken={getToken}
            onNavigateTab={(tab) => setActiveTab(tab as AdminTab)}
          />
        );
      case 'profile':
        return <AdminProfileModule {...moduleProps} />;
      case 'projects':
        return <AdminProjectsModule {...moduleProps} />;
      case 'skills':
        return <AdminSkillsModule {...moduleProps} />;
      case 'certifications':
        return <AdminCertificationsModule {...moduleProps} />;
      case 'experience':
        return <AdminExperienceModule {...moduleProps} />;
      case 'education':
        return <AdminEducationModule {...moduleProps} />;
      case 'achievements':
        return <AdminAchievementsModule {...moduleProps} />;
      case 'resume':
        return <AdminResumeModule {...moduleProps} />;
      case 'messages':
        return <AdminMessagesModule {...moduleProps} />;
      case 'settings':
        return <AdminSettingsModule {...moduleProps} />;
      default:
        return null;
    }
  };

  return (
    <div className="flex min-h-screen bg-[#101010] text-[#F4F0E8]">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden shrink-0 flex-col border-r border-[#343434] bg-[#141414] transition-[width] duration-200 lg:flex ${
          collapsed ? 'w-[72px]' : 'w-64'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-[#343434] px-4">
          {!collapsed && (
            <span className="truncate font-serif text-base text-[#F4F0E8]">
              Midnight CMS
            </span>
          )}
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="flex h-8 w-8 items-center justify-center border border-[#343434] text-[#A3A3A3] hover:text-[#F4F0E8]"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label="Admin sections">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                title={collapsed ? item.label : undefined}
                className={`flex h-10 w-full items-center gap-3 px-3 text-sm transition-colors ${
                  active
                    ? 'bg-[#1E1E1E] text-[var(--color-accent)] border border-[#343434]'
                    : 'border border-transparent text-[#A3A3A3] hover:bg-[#191919] hover:text-[#F4F0E8]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!collapsed && <span className="truncate whitespace-nowrap">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-[#343434] p-3">
          <button
            type="button"
            onClick={logout}
            title={collapsed ? 'Sign out' : undefined}
            className="flex h-10 w-full items-center gap-3 px-3 text-sm text-[#A3A3A3] transition-colors hover:bg-[#191919] hover:text-[#F4F0E8]"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-black/75 lg:hidden"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setMobileMenuOpen(false);
          }}
        >
          <aside className="flex w-64 flex-col border-r border-[#343434] bg-[#141414]">
            <div className="flex h-16 items-center justify-between border-b border-[#343434] px-4">
              <span className="font-serif text-base text-[#F4F0E8]">Midnight CMS</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close sidebar"
                className="flex h-9 w-9 items-center justify-center border border-[#343434] text-[#A3A3A3]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 overflow-y-auto p-3">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`flex h-11 w-full items-center gap-3 px-3 text-sm ${
                      active
                        ? 'border border-[#343434] bg-[#1E1E1E] text-[var(--color-accent)]'
                        : 'text-[#A3A3A3] hover:bg-[#191919] hover:text-[#F4F0E8]'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="border-t border-[#343434] p-3">
              <button
                type="button"
                onClick={logout}
                className="flex h-11 w-full items-center gap-3 px-3 text-sm text-[#A3A3A3] hover:text-[#F4F0E8]"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="flex h-16 shrink-0 items-center justify-between gap-4 border-b border-[#343434] bg-[#141414] px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="flex h-10 w-10 items-center justify-center border border-[#343434] text-[#F4F0E8] lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-2 font-mono text-xs text-[#A3A3A3] truncate">
              <span>Admin</span>
              <span aria-hidden="true">/</span>
              <span className="text-[#F4F0E8]">{activeNav.label}</span>
            </div>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <span className="hidden font-mono text-xs text-[#A3A3A3] sm:inline">
              {dbUser?.email || firebaseUser.email}
            </span>
            <button
              type="button"
              onClick={onNavigatePublic}
              className="inline-flex h-9 items-center gap-1.5 border border-[#343434] px-3.5 text-xs text-[#F4F0E8] transition-colors hover:border-[var(--color-accent)] whitespace-nowrap"
            >
              <span>Live Site</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </button>
          </div>
        </header>

        {/* Active Module Content */}
        <main className="flex-1 overflow-y-auto px-6 py-8 lg:px-10 lg:py-10">
          {renderModule()}
        </main>
      </div>

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
};
