import React from 'react';
import { LayoutDashboard, FileEdit, FileSpreadsheet, Landmark, LogOut, Shield } from 'lucide-react';

export default function Navbar({ activeTab, setActiveTab, user, onLogout }) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'updations', label: 'Updations', icon: FileEdit },
    { id: 'reports', label: 'Reports', icon: FileSpreadsheet },
  ];

  const isAdmin = user?.role === 'admin';

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200/90 shadow-xs no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between py-3 gap-3">
          {/* Brand Title */}
          <div className="flex items-center gap-3">
            <div className="bg-amber-500/20 border border-amber-400/40 p-2.5 rounded-xl text-amber-300">
              <Landmark className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-white">
                Masjid Extension Fund
              </h1>
              <p className="text-xs text-emerald-300">
                Chunkam, Pirayiri, Palakkad
              </p>
            </div>
          </div>

          {/* Navigation Menu */}
          <nav className="flex items-center bg-emerald-900/80 p-1 rounded-xl border border-emerald-800">
            {navItems.map(({ id, label, icon: Icon }) => {
              const isActive = activeTab === id;
              return (
                <button
                  key={id}
                  onClick={() => setActiveTab(id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-amber-500 text-emerald-950 shadow font-semibold'
                      : 'text-emerald-100 hover:bg-emerald-800/70'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>

          {/* Role Badge & Logout */}
          {user && (
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-xs font-semibold text-white">{user.name}</p>
                <span
                  className={`inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full font-semibold ${
                    isAdmin
                      ? 'bg-amber-400/20 text-amber-300 border border-amber-400/40'
                      : 'bg-emerald-800 text-emerald-200 border border-emerald-700'
                  }`}
                >
                  <Shield className="w-3 h-3" /> {isAdmin ? 'Admin' : 'Viewer'}
                </span>
              </div>
              <button
                onClick={onLogout}
                title="Sign Out"
                className="p-2 rounded-xl bg-emerald-900 hover:bg-red-900/70 text-emerald-200 hover:text-white transition"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}