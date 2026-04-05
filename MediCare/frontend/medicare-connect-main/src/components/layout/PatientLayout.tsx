import { ReactNode, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Heart, Menu, X, User, Calendar, FileText, Pill, CreditCard, Settings, LogOut, ChevronDown } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { cn } from '@/lib/utils';
import { Sun, Moon } from 'lucide-react';

const navLinks = [
  { label: 'Dashboard',       href: '/patient',              icon: Heart },
  { label: 'Book Appointment', href: '/patient/book',        icon: Calendar },
  { label: 'My Appointments', href: '/patient/appointments', icon: Calendar },
  { label: 'Medical History', href: '/patient/history',      icon: FileText },
  { label: 'Prescriptions',   href: '/patient/prescriptions', icon: Pill },
  { label: 'Bills',           href: '/patient/bills',        icon: CreditCard },
];

export function PatientLayout({ children, title }: { children: ReactNode; title?: string }) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-50 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          {/* Logo */}
          <Link to="/patient" className="flex items-center gap-2 shrink-0">
            <div className="h-8 w-8 bg-gradient-to-br from-blue-600 to-teal-500 rounded-lg flex items-center justify-center">
              <Heart className="h-4 w-4 text-white fill-white" />
            </div>
            <span className="font-bold text-lg text-gray-900 dark:text-white">Medicare</span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map(link => (
              <Link key={link.href} to={link.href}
                className={cn(
                  'px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                  location.pathname === link.href
                    ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                    : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                )}>
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-2">
            {/* Dark mode */}
            <button onClick={toggleTheme}
              className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {/* Profile dropdown */}
            <div className="relative">
              <button onClick={() => setProfileOpen(o => !o)}
                className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                <div className="h-7 w-7 rounded-full bg-gradient-to-br from-blue-500 to-teal-500 flex items-center justify-center">
                  <span className="text-white text-xs font-bold">{user?.firstName?.[0]}{user?.lastName?.[0]}</span>
                </div>
                <span className="text-sm font-medium text-gray-700 dark:text-gray-200 hidden sm:block">{user?.firstName}</span>
                <ChevronDown className="h-3 w-3 text-gray-400" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 top-full mt-1 w-48 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl shadow-lg py-1 z-50">
                  <Link to="/patient/profile" onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800">
                    <User className="h-4 w-4" /> My Profile
                  </Link>
                  <Link to="/patient/settings" onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800">
                    <Settings className="h-4 w-4" /> Settings
                  </Link>
                  <div className="border-t border-gray-100 dark:border-gray-800 my-1" />
                  <button onClick={handleLogout}
                    className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20">
                    <LogOut className="h-4 w-4" /> Sign Out
                  </button>
                </div>
              )}
            </div>

            {/* Mobile menu */}
            <button onClick={() => setMobileOpen(o => !o)} className="md:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav */}
        {mobileOpen && (
          <div className="md:hidden border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 px-4 py-3 space-y-1">
            {navLinks.map(link => (
              <Link key={link.href} to={link.href} onClick={() => setMobileOpen(false)}
                className={cn('flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium',
                  location.pathname === link.href
                    ? 'bg-blue-50 text-blue-600'
                    : 'text-gray-600 hover:bg-gray-100')}>
                <link.icon className="h-4 w-4" /> {link.label}
              </Link>
            ))}
          </div>
        )}
      </header>

      {/* Page content */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-6">
        {title && (
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">{title}</h1>
        )}
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 mt-auto">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-6">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <div className="h-7 w-7 bg-gradient-to-br from-blue-600 to-teal-500 rounded-lg flex items-center justify-center">
                  <Heart className="h-3.5 w-3.5 text-white fill-white" />
                </div>
                <span className="font-bold text-gray-900 dark:text-white">Medicare Connect</span>
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Your trusted hospital management system for quality healthcare.</p>
            </div>
            <div>
              <p className="font-semibold text-gray-800 dark:text-gray-200 mb-3">Quick Links</p>
              <div className="space-y-1.5">
                {navLinks.slice(0, 4).map(l => (
                  <Link key={l.href} to={l.href} className="block text-sm text-gray-500 dark:text-gray-400 hover:text-blue-600 transition-colors">{l.label}</Link>
                ))}
              </div>
            </div>
            <div>
              <p className="font-semibold text-gray-800 dark:text-gray-200 mb-3">Contact</p>
              <div className="space-y-1.5 text-sm text-gray-500 dark:text-gray-400">
                <p>📍 Kathmandu, Nepal</p>
                <p>📞 +977-01-XXXXXXX</p>
                <p>✉️ info@medicare.com</p>
                <p>🕐 24/7 Emergency Services</p>
              </div>
            </div>
          </div>
          <div className="border-t border-gray-100 dark:border-gray-800 pt-4 text-center text-xs text-gray-400">
            © 2024 Medicare Connect. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}

// Alias so patient pages can import { DashboardLayout } from './PatientLayout'
export { PatientLayout as DashboardLayout };
