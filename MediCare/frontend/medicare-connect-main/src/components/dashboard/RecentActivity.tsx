import { Calendar, FileText, CreditCard, UserPlus } from 'lucide-react';

interface Activity {
  id: string;
  type: 'appointment' | 'record' | 'billing' | 'registration';
  title: string;
  description: string;
  time: string;
}

const activities: Activity[] = [
  {
    id: '1',
    type: 'appointment',
    title: 'New Appointment',
    description: 'Ram Sharma booked with Dr. Anil',
    time: '2 min ago',
  },
  {
    id: '2',
    type: 'registration',
    title: 'Patient Registered',
    description: 'Sita Thapa registered as new patient',
    time: '15 min ago',
  },
  {
    id: '3',
    type: 'billing',
    title: 'Payment Received',
    description: 'Rs. 2,260 paid by Hari Gurung',
    time: '30 min ago',
  },
  {
    id: '4',
    type: 'record',
    title: 'Medical Record Updated',
    description: 'Dr. Sunita updated patient records',
    time: '1 hour ago',
  },
  {
    id: '5',
    type: 'appointment',
    title: 'Appointment Completed',
    description: 'Dr. Rajesh completed consultation',
    time: '2 hours ago',
  },
];

const iconMap = {
  appointment: Calendar,
  record: FileText,
  billing: CreditCard,
  registration: UserPlus,
};

const colorMap = {
  appointment: 'bg-blue-100 text-blue-600',
  record: 'bg-purple-100 text-purple-600',
  billing: 'bg-green-100 text-green-600',
  registration: 'bg-orange-100 text-orange-600',
};

export function RecentActivity() {
  return (
    <div className="medicare-card">
      <div className="p-4 border-b border-border">
        <h3 className="font-display font-semibold text-foreground">Recent Activity</h3>
      </div>
      <div className="divide-y divide-border">
        {activities.map((activity) => {
          const Icon = iconMap[activity.type];
          return (
            <div key={activity.id} className="flex items-start gap-3 p-4 hover:bg-muted/50 transition-colors">
              <div className={`rounded-lg p-2 ${colorMap[activity.type]}`}>
                <Icon className="h-4 w-4" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm text-foreground">{activity.title}</p>
                <p className="text-sm text-muted-foreground truncate">{activity.description}</p>
              </div>
              <span className="text-xs text-muted-foreground whitespace-nowrap">{activity.time}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
