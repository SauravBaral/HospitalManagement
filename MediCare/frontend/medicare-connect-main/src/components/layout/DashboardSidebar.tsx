import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Users, Calendar, FileText, ClipboardList,
  CreditCard, Settings, LogOut, Stethoscope, Building2,
  BarChart3, MessageSquare, UserPlus, History, Pill, Sun, Moon, User, UserCog,
} from 'lucide-react';
import { Logo } from './Logo';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { cn } from '@/lib/utils';
import { UserRole } from '@/types';

interface NavItem {
  label: string;
  icon: React.ElementType;
  href: string;
  roles: UserRole[];
}

const navItems: NavItem[] = [
  // Admin
  { label: 'Dashboard',    icon: LayoutDashboard, href: '/admin',               roles: ['admin'] },
  { label: 'Users',        icon: Users,           href: '/admin/users',         roles: ['admin'] },
  { label: 'Doctors',      icon: Stethoscope,     href: '/admin/doctors',       roles: ['admin'] },
  { label: 'Receptionists', icon: UserCog,         href: '/admin/receptionists', roles: ['admin'] },
  { label: 'Departments',  icon: Building2,       href: '/admin/departments',   roles: ['admin'] },
  { label: 'Appointments', icon: Calendar,        href: '/admin/appointments',  roles: ['admin'] },
  { label: 'Billing',     icon: CreditCard,      href: '/admin/billing',       roles: ['admin'] },
  { label: 'Reports',      icon: BarChart3,       href: '/admin/reports',       roles: ['admin'] },
  { label: 'Leaves',       icon: Calendar,        href: '/admin/leaves',        roles: ['admin'] },

  // Doctor
  { label: 'Dashboard',      icon: LayoutDashboard, href: '/doctor',               roles: ['doctor'] },
  { label: 'My Appointments', icon: Calendar,       href: '/doctor/appointments',  roles: ['doctor'] },
  { label: 'My Slots',       icon: ClipboardList,   href: '/doctor/slots',         roles: ['doctor'] },
  { label: 'Patients',       icon: Users,           href: '/doctor/patients',      roles: ['doctor'] },
  { label: 'Medical Records', icon: FileText,       href: '/doctor/records',       roles: ['doctor'] },
  { label: 'Prescriptions',  icon: Pill,            href: '/doctor/prescriptions', roles: ['doctor'] },
  { label: 'Leave Request',  icon: Calendar,        href: '/doctor/leaves',        roles: ['doctor'] },

  // Receptionist
  { label: 'Dashboard',       icon: LayoutDashboard, href: '/receptionist',              roles: ['receptionist'] },
  { label: 'Appointments',    icon: Calendar,        href: '/receptionist/appointments', roles: ['receptionist'] },
  { label: 'Billing',         icon: CreditCard,      href: '/receptionist/billing',      roles: ['receptionist'] },
  { label: 'Patients',        icon: Users,           href: '/receptionist/patients',     roles: ['receptionist'] },
  { label: 'Leave Request',  icon: Calendar,        href: '/receptionist/leaves',       roles: ['receptionist'] },

  // Patient
  { label: 'Dashboard',       icon: LayoutDashboard, href: '/patient',              roles: ['patient'] },
  { label: 'Book Appointment', icon: Calendar,       href: '/patient/book',         roles: ['patient'] },
  { label: 'My Appointments', icon: ClipboardList,   href: '/patient/appointments', roles: ['patient'] },
  { label: 'Medical History', icon: History,         href: '/patient/history',      roles: ['patient'] },
  { label: 'Prescriptions',   icon: Pill,            href: '/patient/prescriptions', roles: ['patient'] },
  { label: 'Bills',           icon: CreditCard,      href: '/patient/bills',        roles: ['patient'] },
];

export function DashboardSidebar({ mobileOpen, onClose }: { mobileOpen?: boolean; onClose?: () => void }) {
  const location = useLocation();
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  if (!user) return null;

  const filteredItems = navItems.filter(item => item.roles.includes(user.role));

  return (
    <aside className={cn(
      'fixed left-0 top-0 z-40 h-screen w-64 medicare-sidebar transition-transform duration-200',
      'lg:translate-x-0',
      mobileOpen ? 'translate-x-0' : '-translate-x-full'
    )}>
      <div className="flex h-full flex-col">
        {/* Logo */}
        <div className="flex h-16 items-center px-6 border-b border-sidebar-border">
          <Logo variant="white" size="md" />
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-3">
          <ul className="space-y-0.5">
            {filteredItems.map(item => {
              const isActive = location.pathname === item.href;
              return (
                <li key={item.href}>
                  <Link
                    to={item.href}
                    onClick={onClose}
                    className={cn(
                      'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-150',
                      isActive
                        ? 'bg-sidebar-primary text-white'
                        : 'text-sidebar-foreground/75 hover:bg-sidebar-accent hover:text-sidebar-foreground'
                    )}
                  >
                    <item.icon className="h-4 w-4 shrink-0" />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Bottom — dark mode toggle + sign out */}
        <div className="p-3 border-t border-sidebar-border space-y-1">
          <button
            onClick={logout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-sidebar-foreground/75 hover:bg-red-500/20 hover:text-red-400 transition-all"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </div>
    </aside>
  );
}
