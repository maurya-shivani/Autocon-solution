import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, ExternalLink, FolderKanban, Inbox, LayoutGrid, LogOut, Settings2 } from 'lucide-react';
import Logo from '../../components/Logo';
import { useAuth } from '../../context/AuthContext';
import IndustriesPanel from './IndustriesPanel';
import InquiriesPanel from './InquiriesPanel';
import ProjectsPanel from './ProjectsPanel';
import ServicesPanel from './ServicesPanel';
import SettingsPanel from './SettingsPanel';

const TABS = [
  { key: 'inquiries', label: 'Inquiries', icon: Inbox, Panel: InquiriesPanel },
  { key: 'projects', label: 'Projects', icon: FolderKanban, Panel: ProjectsPanel },
  { key: 'services', label: 'Services', icon: LayoutGrid, Panel: ServicesPanel },
  { key: 'industries', label: 'Find Your Space', icon: Building2, Panel: IndustriesPanel },
  { key: 'settings', label: 'Site Settings', icon: Settings2, Panel: SettingsPanel },
];
const TAB_KEY = 'autocon_admin_tab';

export default function AdminDashboard() {
  const { admin, logout } = useAuth();
  // Remember the open tab, so a page refresh keeps the admin where they were.
  const [tab, setTabState] = useState(() => {
    const saved = sessionStorage.getItem(TAB_KEY);
    return TABS.some((t) => t.key === saved) ? saved : 'inquiries';
  });
  const setTab = (key) => {
    sessionStorage.setItem(TAB_KEY, key);
    setTabState(key);
  };
  const { Panel } = TABS.find((t) => t.key === tab);

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-white/5 bg-ink-950/90 backdrop-blur-xl">
        <div className="container-x flex h-16 items-center justify-between gap-4">
          <Logo to="/admin/dashboard" />
          <div className="flex items-center gap-3 text-sm">
            <span className="hidden text-slate-500 sm:inline">{admin?.email}</span>
            <Link to="/" className="btn-ghost btn-sm"><ExternalLink className="h-3.5 w-3.5" /> <span className="hidden sm:inline">View site</span></Link>
            <button type="button" onClick={logout} className="btn-ghost btn-sm"><LogOut className="h-3.5 w-3.5" /> <span className="hidden sm:inline">Logout</span></button>
          </div>
        </div>
      </header>

      <main className="container-x py-10">
        <div className="mb-8 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span className="eyebrow">Admin Dashboard</span>
            <h1 className="heading mt-2 text-4xl">Control room</h1>
          </div>
          <nav className="inline-flex max-w-full overflow-x-auto rounded-full border border-white/10 bg-ink-950/60 p-1" role="tablist">
            {TABS.map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={tab === key}
                onClick={() => setTab(key)}
                className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm whitespace-nowrap transition ${
                  tab === key ? 'bg-brand-500 font-semibold text-ink-950' : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                <Icon className="h-4 w-4" /> {label}
              </button>
            ))}
          </nav>
        </div>
        <Panel />
      </main>
    </div>
  );
}
