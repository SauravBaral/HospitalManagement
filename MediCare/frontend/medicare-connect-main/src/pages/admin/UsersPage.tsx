import { useState, useEffect } from 'react';
import { Users, Search, Shield, Stethoscope, UserCog, User } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import axios from 'axios';

const API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

const roleIcon: Record<string, React.ElementType> = { admin: Shield, doctor: Stethoscope, receptionist: UserCog, patient: User };
const roleColor: Record<string, string> = {
  admin: 'bg-purple-100 text-purple-700', doctor: 'bg-teal-100 text-teal-700',
  receptionist: 'bg-orange-100 text-orange-700', patient: 'bg-blue-100 text-blue-700',
};

interface UserItem {
  id: number; firstName: string; lastName: string; email: string;
  phone: string; role: string; isActive: boolean;
}

export default function UsersPage() {
  const [users, setUsers] = useState<UserItem[]>([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const token = localStorage.getItem('access_token');
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    const allUsers: UserItem[] = [];

    const fetchDoctors = axios.get(`${API}/doctors/`, { headers }).then(r => {
      (r.data.results || r.data).forEach((d: any) => {
        if (d.user) allUsers.push({
          id: d.user.id, firstName: d.user.first_name, lastName: d.user.last_name,
          email: d.user.email, phone: d.user.phone || '', role: 'doctor', isActive: d.user.is_active,
        });
      });
    }).catch(() => {});

    const fetchPatients = axios.get(`${API}/patients/`, { headers }).then(r => {
      (r.data.results || r.data).forEach((p: any) => {
        if (p.user) allUsers.push({
          id: p.user.id, firstName: p.user.first_name, lastName: p.user.last_name,
          email: p.user.email, phone: p.user.phone || '', role: 'patient', isActive: p.user.is_active,
        });
      });
    }).catch(() => {});

    Promise.all([fetchDoctors, fetchPatients]).then(() => {
      setUsers(allUsers);
    });
  }, []);

  const filtered = users.filter(u => {
    const matchSearch = !search || `${u.firstName} ${u.lastName} ${u.email}`.toLowerCase().includes(search.toLowerCase());
    const matchRole = roleFilter === 'all' || u.role === roleFilter;
    return matchSearch && matchRole;
  });

  const roleCounts = { admin: 0, doctor: 0, receptionist: 0, patient: 0 };
  users.forEach(u => { if (u.role in roleCounts) roleCounts[u.role as keyof typeof roleCounts]++; });

  return (
    <DashboardLayout title="User Management" subtitle="Manage all system users">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {(['doctor', 'patient'] as const).map(role => {
          const Icon = roleIcon[role];
          return (
            <div key={role} className="medicare-card p-4 flex items-center gap-3">
              <div className={cn('p-2 rounded-lg', roleColor[role])}><Icon className="h-5 w-5" /></div>
              <div>
                <p className="text-xs text-muted-foreground capitalize">{role}s</p>
                <p className="text-xl font-bold">{roleCounts[role]}</p>
              </div>
            </div>
          );
        })}
        <div className="medicare-card p-4 flex items-center gap-3">
          <div className="p-2 rounded-lg bg-gray-100"><Users className="h-5 w-5 text-gray-700" /></div>
          <div>
            <p className="text-xs text-muted-foreground">Total Users</p>
            <p className="text-xl font-bold">{users.length}</p>
          </div>
        </div>
      </div>

      <div className="flex gap-3 mb-4 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search users..." value={search} onChange={e => setSearch(e.target.value)} className="pl-10" />
        </div>
        {['all', 'doctor', 'patient'].map(r => (
          <button key={r} onClick={() => setRoleFilter(r)}
            className={cn('px-4 py-2 rounded-lg text-sm font-medium transition-colors capitalize',
              roleFilter === r ? 'bg-primary text-white' : 'bg-muted text-muted-foreground hover:bg-muted/80')}>
            {r}
          </button>
        ))}
      </div>

      <div className="medicare-card">
        <div className="p-4 border-b border-border"><h3 className="font-semibold">Users ({filtered.length})</h3></div>
        {filtered.length === 0 ? (
          <div className="p-12 text-center text-muted-foreground">
            <Users className="h-10 w-10 mx-auto mb-2 opacity-30" />
            <p>No users found.</p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {filtered.map(u => {
              const Icon = roleIcon[u.role] || User;
              return (
                <div key={u.id} className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <span className="text-primary font-semibold text-sm">{u.firstName?.[0]}{u.lastName?.[0]}</span>
                    </div>
                    <div>
                      <p className="font-medium">{u.firstName} {u.lastName}</p>
                      <p className="text-sm text-muted-foreground">{u.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={cn('flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium', roleColor[u.role] || 'bg-gray-100 text-gray-700')}>
                      <Icon className="h-3 w-3" />{u.role}
                    </span>
                    <span className={cn('px-2 py-1 rounded-full text-xs', u.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700')}>
                      {u.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
