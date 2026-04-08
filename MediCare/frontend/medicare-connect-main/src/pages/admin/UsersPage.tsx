import { useState, useEffect } from 'react';
import { Users, Search, Shield, Stethoscope, UserCog, User, ToggleLeft, ToggleRight, Trash2, Edit, X, CheckCircle } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { cn } from '@/lib/utils';
import axios from 'axios';

const API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

const roleIcon: Record<string, React.ElementType> = { admin: Shield, doctor: Stethoscope, receptionist: UserCog, patient: User };
const roleColor: Record<string, string> = {
  admin: 'bg-purple-100 text-purple-700', doctor: 'bg-teal-100 text-teal-700',
  receptionist: 'bg-orange-100 text-orange-700', patient: 'bg-blue-100 text-blue-700',
};

export default function UsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [editUser, setEditUser] = useState<any>(null);
  const [editForm, setEditForm] = useState({ first_name: '', last_name: '', email: '', phone: '' });
  const [msg, setMsg] = useState('');
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null);
  const token = localStorage.getItem('access_token');
  const headers = { Authorization: `Bearer ${token}` };

  const fetchUsers = () => {
    const params: any = {};
    if (roleFilter) params.role = roleFilter;
    if (search) params.search = search;
    axios.get(`${API}/auth/users/`, { headers, params }).then(r => setUsers(r.data)).catch(() => {});
  };

  useEffect(() => { fetchUsers(); }, [roleFilter, search]);

  const toggleActive = async (id: number) => {
    await axios.post(`${API}/auth/users/${id}/toggle-active/`, {}, { headers });
    fetchUsers();
  };

  const handleEdit = (u: any) => {
    setEditUser(u);
    setEditForm({ first_name: u.first_name, last_name: u.last_name, email: u.email, phone: u.phone || '' });
  };

  const saveEdit = async () => {
    await axios.patch(`${API}/auth/users/${editUser.id}/`, editForm, { headers });
    setEditUser(null); setMsg('User updated.'); fetchUsers();
    setTimeout(() => setMsg(''), 3000);
  };

  const deleteUser = async (id: number) => {
    await axios.delete(`${API}/auth/users/${id}/`, { headers });
    setConfirmDelete(null); setMsg('User deleted.'); fetchUsers();
    setTimeout(() => setMsg(''), 3000);
  };

  const roleCounts: Record<string, number> = {};
  users.forEach(u => { roleCounts[u.role] = (roleCounts[u.role] || 0) + 1; });

  return (
    <DashboardLayout title="User Management" subtitle="">
      {msg && <div className="p-3 bg-green-50 border border-green-200 text-green-700 rounded-xl text-sm mb-4 flex items-center gap-2"><CheckCircle className="h-4 w-4" />{msg}</div>}

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        {['admin', 'doctor', 'receptionist', 'patient'].map(role => {
          const Icon = roleIcon[role];
          return (
            <button key={role} onClick={() => setRoleFilter(roleFilter === role ? '' : role)}
              className={cn('medicare-card p-4 flex items-center gap-3 text-left transition-all', roleFilter === role && 'ring-2 ring-blue-500')}>
              <div className={cn('p-2 rounded-lg', roleColor[role])}><Icon className="h-5 w-5" /></div>
              <div><p className="text-xs text-muted-foreground capitalize">{role}s</p><p className="text-xl font-bold">{roleCounts[role] || 0}</p></div>
            </button>
          );
        })}
        <div className="medicare-card p-4 flex items-center gap-3">
          <div className="p-2 rounded-lg bg-gray-100"><Users className="h-5 w-5 text-gray-700" /></div>
          <div><p className="text-xs text-muted-foreground">Total</p><p className="text-xl font-bold">{users.length}</p></div>
        </div>
      </div>

      {/* Search */}
      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <input placeholder="Search by name or email..." value={search} onChange={e => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
      </div>

      {/* Edit Modal */}
      {editUser && (
        <div className="fixed inset-0 bg-black/30 z-50 flex items-center justify-center" onClick={() => setEditUser(null)}>
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 w-full max-w-md shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold">Edit User</h3>
              <button onClick={() => setEditUser(null)}><X className="h-5 w-5" /></button>
            </div>
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <input value={editForm.first_name} onChange={e => setEditForm(f => ({ ...f, first_name: e.target.value }))}
                  placeholder="First Name" className="px-3 py-2 border rounded-lg text-sm" />
                <input value={editForm.last_name} onChange={e => setEditForm(f => ({ ...f, last_name: e.target.value }))}
                  placeholder="Last Name" className="px-3 py-2 border rounded-lg text-sm" />
              </div>
              <input value={editForm.email} onChange={e => setEditForm(f => ({ ...f, email: e.target.value }))}
                placeholder="Email" className="w-full px-3 py-2 border rounded-lg text-sm" />
              <input value={editForm.phone} onChange={e => setEditForm(f => ({ ...f, phone: e.target.value }))}
                placeholder="Phone" className="w-full px-3 py-2 border rounded-lg text-sm" />
              <button onClick={saveEdit} className="w-full py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700">Save</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {confirmDelete && (
        <div className="fixed inset-0 bg-black/30 z-50 flex items-center justify-center" onClick={() => setConfirmDelete(null)}>
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 w-full max-w-sm shadow-2xl text-center" onClick={e => e.stopPropagation()}>
            <Trash2 className="h-10 w-10 text-red-500 mx-auto mb-3" />
            <h3 className="font-semibold mb-2">Delete User?</h3>
            <p className="text-sm text-muted-foreground mb-4">This action cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={() => setConfirmDelete(null)} className="flex-1 py-2 border rounded-lg text-sm">Cancel</button>
              <button onClick={() => deleteUser(confirmDelete)} className="flex-1 py-2 bg-red-600 text-white rounded-lg text-sm font-semibold hover:bg-red-700">Delete</button>
            </div>
          </div>
        </div>
      )}

      {/* Users List */}
      <div className="medicare-card">
        <div className="p-4 border-b border-border"><h3 className="font-semibold text-sm">Users ({users.length})</h3></div>
        {users.length === 0 ? (
          <div className="p-12 text-center text-muted-foreground"><Users className="h-10 w-10 mx-auto mb-2 opacity-30" /><p>No users found.</p></div>
        ) : (
          <div className="divide-y divide-border">
            {users.map(u => {
              const Icon = roleIcon[u.role] || User;
              return (
                <div key={u.id} className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <span className="text-primary font-semibold text-sm">{u.first_name?.[0]}{u.last_name?.[0]}</span>
                    </div>
                    <div>
                      <p className="font-medium text-sm">{u.first_name} {u.last_name}</p>
                      <p className="text-xs text-muted-foreground">{u.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={cn('px-2 py-1 rounded-full text-[10px] font-medium capitalize', roleColor[u.role])}>{u.role}</span>
                    <button onClick={() => toggleActive(u.id)} title={u.is_active ? 'Deactivate' : 'Activate'}
                      className={cn('p-1.5 rounded-lg transition-colors', u.is_active ? 'text-green-600 hover:bg-green-50' : 'text-red-400 hover:bg-red-50')}>
                      {u.is_active ? <ToggleRight className="h-5 w-5" /> : <ToggleLeft className="h-5 w-5" />}
                    </button>
                    <button onClick={() => handleEdit(u)} className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg">
                      <Edit className="h-4 w-4" />
                    </button>
                    <button onClick={() => setConfirmDelete(u.id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg">
                      <Trash2 className="h-4 w-4" />
                    </button>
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
