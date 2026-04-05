import { Link } from 'react-router-dom';
import { UserPlus, Calendar, FileText, CreditCard, Stethoscope, ClipboardList } from 'lucide-react';
import { UserRole } from '@/types';
import { cn } from '@/lib/utils';

interface QuickAction {
  label: string;
  icon: React.ElementType;
  href: string;
  color: string;
  roles: UserRole[];
}

const quickActions: QuickAction[] = [
  {
    label: 'Register Patient',
    icon: UserPlus,
    href: '/receptionist/patients',
    color: 'bg-blue-500 hover:bg-blue-600',
    roles: ['admin', 'receptionist'],
  },
  {
    label: 'New Appointment',
    icon: Calendar,
    href: '/receptionist/appointments',
    color: 'bg-green-500 hover:bg-green-600',
    roles: ['admin', 'receptionist'],
  },
  {
    label: 'Add Doctor',
    icon: Stethoscope,
    href: '/admin/doctors',
    color: 'bg-purple-500 hover:bg-purple-600',
    roles: ['admin'],
  },
  {
    label: 'Generate Bill',
    icon: CreditCard,
    href: '/receptionist/billing',
    color: 'bg-orange-500 hover:bg-orange-600',
    roles: ['admin', 'receptionist'],
  },
  {
    label: 'View Reports',
    icon: FileText,
    href: '/admin/reports',
    color: 'bg-teal-500 hover:bg-teal-600',
    roles: ['admin'],
  },
  {
    label: 'Book Appointment',
    icon: Calendar,
    href: '/patient/book',
    color: 'bg-blue-500 hover:bg-blue-600',
    roles: ['patient'],
  },
  {
    label: 'View Schedule',
    icon: ClipboardList,
    href: '/doctor/schedule',
    color: 'bg-teal-500 hover:bg-teal-600',
    roles: ['doctor'],
  },
];

interface QuickActionsProps {
  role: UserRole;
}

export function QuickActions({ role }: QuickActionsProps) {
  const filteredActions = quickActions.filter(action => action.roles.includes(role));

  return (
    <div className="medicare-card p-4">
      <h3 className="font-display font-semibold text-foreground mb-4">Quick Actions</h3>
      <div className="grid grid-cols-2 gap-3">
        {filteredActions.map((action) => (
          <Link
            key={action.href}
            to={action.href}
            className={cn(
              'flex items-center gap-2 rounded-lg p-3 text-white transition-all duration-200 hover:scale-[1.02]',
              action.color
            )}
          >
            <action.icon className="h-5 w-5" />
            <span className="text-sm font-medium">{action.label}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
