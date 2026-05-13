import { NavLink, useNavigate, Outlet } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  Sprout, 
  FlaskConical, 
  MessageSquareQuote, 
  BarChart3,
  LogOut,
  Menu,
  X
} from 'lucide-react';
import { useState } from 'react';
import { User } from '../../types';
import { cn } from '../../lib/utils';

interface SidebarItem {
  name: string;
  path: string;
  icon: any;
}

interface AdminLayoutProps {
  user: User;
  onLogout: () => void;
}

export default function AdminLayout({ user, onLogout }: AdminLayoutProps) {
  const [isOpen, setIsOpen] = useState(true);

  const menuItems: SidebarItem[] = [
    { name: 'Dashboard', path: 'dashboard', icon: LayoutDashboard },
    { name: 'Manage Crops', path: 'manage-crops', icon: Sprout },
    { name: 'Fertilizers', path: 'manage-fertilizers', icon: FlaskConical },
    { name: 'Advisory', path: 'advisory', icon: MessageSquareQuote },
    { name: 'Reports', path: 'reports', icon: BarChart3 },
  ];

  return (
    <div className="min-h-screen bg-agri-bg flex">
      {/* Sidebar */}
      <aside className={cn(
        "bg-agri-sidebar text-white transition-all duration-300 fixed h-full z-50 border-right border-slate-800 flex flex-col",
        isOpen ? "w-64" : "w-0 -translate-x-full md:w-20 md:translate-x-0"
      )}>
        <div className="p-6 flex items-center gap-3 overflow-hidden border-b border-white/5 flex-shrink-0">
          <div className="bg-emerald-500 p-2 rounded flex-shrink-0">
            <Sprout className="text-slate-900 w-6 h-6" />
          </div>
          <h1 className={cn("text-xl font-black tracking-tighter whitespace-nowrap", !isOpen && "hidden md:hidden")}>
            ADMIN-<span className="text-emerald-500">SYNC</span>
          </h1>
        </div>

        <nav className="mt-8 px-4 space-y-2 flex-1 overflow-y-auto custom-scrollbar">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => cn(
                "flex items-center gap-3 p-3 rounded-xl transition-all group",
                isActive ? "bg-emerald-500 text-slate-950 font-black shadow-lg shadow-emerald-500/20" : "text-slate-400 hover:bg-white/5 hover:text-white"
              )}
            >
              <item.icon size={18} className={cn("flex-shrink-0", isOpen ? "" : "md:mx-auto")} />
              <span className={cn("text-xs font-bold uppercase tracking-widest transition-opacity", !isOpen && "opacity-0 invisible md:hidden")}>
                {item.name}
              </span>
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-white/5 flex-shrink-0 text-center">
          <div className="mb-4 px-3 py-2 bg-slate-900/50 rounded-lg border border-white/5 text-[10px] font-mono text-slate-500">
            <p>ROOTAUTH: VERIFIED</p>
            <p>LATENCY: 12ms</p>
          </div>
          <button
            onClick={onLogout}
            className="flex items-center gap-3 p-3 w-full rounded-xl text-slate-400 hover:bg-red-500/10 hover:text-red-400 transition-all group"
          >
            <LogOut size={18} className={cn("flex-shrink-0", isOpen ? "" : "md:mx-auto")} />
            <span className={cn("text-xs font-bold uppercase tracking-widest", !isOpen && "opacity-0 invisible md:hidden")}>
              Terminate
            </span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className={cn(
        "flex-1 transition-all duration-300 min-h-screen grid geometric-grid",
        isOpen ? "md:ml-64" : "md:ml-20"
      )}>
        <header className="bg-slate-900/50 backdrop-blur-md border-b border-slate-800 p-6 flex justify-between items-center sticky top-0 z-40">
          <button 
            onClick={() => setIsOpen(!isOpen)}
            className="p-2 bg-slate-800 rounded border border-slate-700 text-emerald-500 cursor-pointer hover:bg-slate-700 transition-colors"
          >
            {isOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          <div className="flex items-center gap-6">
            <div className="flex gap-2">
              <div className="px-3 py-1 bg-slate-950 rounded text-[10px] font-bold text-emerald-500 border border-emerald-500/20 uppercase">
                System Administrator
              </div>
            </div>
            <div className="text-right hidden sm:block">
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Master Identity</p>
              <p className="font-bold text-white text-lg tracking-tight">{user.name}</p>
            </div>
            <div className="w-12 h-12 bg-emerald-500 rounded border-2 border-slate-800 shadow-lg flex items-center justify-center text-slate-950 font-black text-xl">
              {user.name.charAt(0)}
            </div>
          </div>
        </header>

        <div className="p-8 max-w-7xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
