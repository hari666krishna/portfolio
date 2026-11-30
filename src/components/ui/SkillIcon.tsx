import React from 'react';
import {
  Boxes,
  Code2,
  Container,
  Cpu,
  Database,
  Eye,
  FileCode2,
  GitBranch,
  Globe,
  Layers,
  Layout,
  Network,
  Palette,
  PenTool,
  Server,
  ShieldCheck,
  Sparkles,
  Table2,
  Terminal,
  Zap,
} from 'lucide-react';

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  FileCode2,
  Terminal,
  Cpu,
  Database,
  Layers,
  Palette,
  Sparkles,
  Eye,
  Server,
  Network,
  ShieldCheck,
  Table2,
  Zap,
  Layout,
  Boxes,
  Container,
  GitBranch,
  PenTool,
  Globe,
  Code2,
};

export const SKILL_ICON_NAMES = Object.keys(ICON_MAP);

export const SkillIcon: React.FC<{ name: string; className?: string }> = ({
  name,
  className = 'h-4 w-4',
}) => {
  const Icon = ICON_MAP[name] || Code2;
  return <Icon className={className} />;
};
