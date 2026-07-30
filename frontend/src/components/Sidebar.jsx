import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  PlayCircle,
  FileText,
  Award,
  User,
  Shield,
  Zap,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Sidebar = () => {
  const { user } = useAuth();

  const navItems = [
    { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { label: 'New Interview', path: '/interview/new', icon: PlayCircle },
    { label: 'My Profile', path: '/profile', icon: User },
  ];

  if (user?.role === 'admin') {
    navItems.push({ label: 'Admin Panel', path: '/admin', icon: Shield });
  }

  return (
    <aside className="w-64 glass-panel border-r border-gray-800 hidden lg:flex flex-col justify-between p-4 min-h-[calc(100vh-73px)]">
      <div className="space-y-6">
        {/* User Card Mini */}
        <div className="p-3.5 rounded-2xl bg-gray-800/40 border border-gray-700/50 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-brand-500 to-purple-500 flex items-center justify-center font-bold text-white shadow-glow">
            {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
          </div>
          <div className="overflow-hidden">
            <h4 className="text-sm font-semibold text-white truncate">{user?.name || 'Candidate'}</h4>
            <p className="text-xs text-indigo-400 truncate">{user?.targetRole || 'Full Stack Engineer'}</p>
          </div>
        </div>

        {/* Navigation Section */}
        <nav className="space-y-1">
          <div className="px-3 pb-2 text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
            Navigation
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-brand-600/30 to-purple-600/20 text-white border border-brand-500/40 shadow-glow'
                      : 'text-gray-400 hover:text-white hover:bg-gray-800/50'
                  }`
                }
              >
                <Icon className="w-4 h-4 text-indigo-400" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Streak / Pro Upgrade Banner */}
      <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-950/80 to-purple-950/60 border border-indigo-800/50 space-y-3">
        <div className="flex items-center gap-2 text-amber-400 font-semibold text-xs uppercase tracking-wider">
          <Zap className="w-4 h-4 fill-current" />
          <span>Interview Streak</span>
        </div>
        <div className="flex items-baseline gap-1">
          <span className="text-2xl font-extrabold text-white">{user?.streakDays || 3}</span>
          <span className="text-xs text-gray-400">Days Active</span>
        </div>
        <p className="text-xs text-gray-300 leading-relaxed">
          Consistent practice boosts technical communication clarity by 40%.
        </p>
      </div>
    </aside>
  );
};
