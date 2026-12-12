import { LayoutDashboard, Users, Briefcase, Mic, Library, FileText, UserCog, Sparkles, NotebookPen, ShieldCheck, ListChecks, History, Search, BarChart3, Settings } from 'lucide-react';

export const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/clients', label: 'Clients', icon: Users },
  { to: '/cases', label: 'Cases', icon: Briefcase },
  { to: '/studio', label: 'Recording Studio', icon: Mic },
  { to: '/recordings', label: 'Recording Library', icon: Library },
  { to: '/transcriptions', label: 'Transcriptions', icon: FileText },
  { to: '/speakers', label: 'Speaker Management', icon: UserCog },
  { to: '/ai-intelligence', label: 'AI Intelligence', icon: Sparkles },
  { to: '/notes', label: 'Smart Case Notes', icon: NotebookPen },
  { to: '/approval', label: 'Review & Approval', icon: ShieldCheck },
  { to: '/tasks', label: 'Action Items', icon: ListChecks },
  { to: '/history', label: 'Conversation History', icon: History },
  { to: '/search', label: 'Global Search', icon: Search },
  { to: '/analytics', label: 'Analytics & Reports', icon: BarChart3 },
  { to: '/settings', label: 'Settings', icon: Settings },
];
