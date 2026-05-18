// admin/src/pages/Users.jsx
// Full admin user management: add user, change password, update role, deactivate
import { useState, useEffect } from 'react';
import { getDocuments, updateDocument, deleteDocument } from '../firebase/firestore';
import { createAdminUser, sendAdminPasswordReset, changeOwnPassword } from '../firebase/auth';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { FiPlus, FiEdit2, FiTrash2, FiX, FiUser, FiMail, FiLock, FiShield, FiRefreshCw } from 'react-icons/fi';

const ROLES = ['superadmin', 'admin', 'editor'];
const roleColors = { superadmin: 'bg-red-100 text-red-700', admin: 'bg-blue-100 text-blue-700', editor: 'bg-green-100 text-green-700' };

export default function Users() {
  const { admin: currentAdmin } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [saving, setSaving] = useState(false);
  const [addForm, setAddForm] = useState({ name: '', email: '', password: '', role: 'admin' });
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [editForm, setEditForm] = useState({ name: '', role: 'admin', active: true });

  const fetchUsers = async () => {
    try {
      const data = await getDocuments('admins', { sortBy: 'createdAt', sortOrder: 'asc' });
      setUsers(data);
    } catch { toast.error('Failed to load users'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchUsers(); }, []);

  // ─── Add new admin ────────────────────────────────────────────────────────────
  const handleAddUser = async (e) => {
    e.preventDefault();
    if (addForm.password.length < 6) return toast.error('Password must be at least 6 characters');
    setSaving(true);
    try {
      await createAdminUser({ email: addForm.email, password: addForm.password, name: addForm.name, role: addForm.role });
      toast.success(`${addForm.name} added as ${addForm.role}`);
      setIsAddModalOpen(false);
      setAddForm({ name: '', email: '', password: '', role: 'admin' });
      fetchUsers();
    } catch (err) {
      const msg = err.code === 'auth/email-already-in-use' ? 'This email is already registered' : err.message;
      toast.error(msg);
    } finally { setSaving(false); }
  };

  // ─── Change own password ──────────────────────────────────────────────────────
  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) return toast.error('New passwords do not match');
    if (passwordForm.newPassword.length < 6) return toast.error('Password must be at least 6 characters');
    setSaving(true);
    try {
      await changeOwnPassword(passwordForm.currentPassword, passwordForm.newPassword);
      toast.success('Password changed successfully!');
      setIsPasswordModalOpen(false);
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      const msg = err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential'
        ? 'Current password is incorrect' : err.message;
      toast.error(msg);
    } finally { setSaving(false); }
  };

  // ─── Send password reset email ────────────────────────────────────────────────
  const handleSendReset = async (user) => {
    try {
      await sendAdminPasswordReset(user.email);
      toast.success(`Password reset email sent to ${user.email}`);
    } catch (err) { toast.error('Failed to send reset email: ' + err.message); }
  };

  // ─── Edit user role / name ────────────────────────────────────────────────────
  const handleEditUser = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateDocument('admins', editingUser.id, { name: editForm.name, role: editForm.role, active: editForm.active });
      toast.success('User updated!');
      setIsEditModalOpen(false);
      fetchUsers();
    } catch (err) { toast.error(err.message); }
    finally { setSaving(false); }
  };

  // ─── Toggle active ────────────────────────────────────────────────────────────
  const toggleActive = async (user) => {
    if (user.id === currentAdmin.id) return toast.error("You can't deactivate yourself");
    try {
      await updateDocument('admins', user.id, { active: !user.active });
      setUsers(prev => prev.map(u => u.id === user.id ? { ...u, active: !u.active } : u));
      toast.success(user.active ? 'User deactivated' : 'User activated');
    } catch { toast.error('Failed to update user'); }
  };

  const setAdd = (field) => (e) => setAddForm(f => ({ ...f, [field]: e.target.value }));
  const setPwd = (field) => (e) => setPasswordForm(f => ({ ...f, [field]: e.target.value }));
  const setEdit = (field) => (e) => setEditForm(f => ({ ...f, [field]: e.target.value }));

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Admin Users</h1>
          <p className="text-sm text-gray-500">Manage admin accounts and permissions</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setIsPasswordModalOpen(true)} className="btn-secondary">
            <FiLock size={14}/> Change My Password
          </button>
          {currentAdmin?.role === 'superadmin' && (
            <button onClick={() => setIsAddModalOpen(true)} className="btn-primary">
              <FiPlus /> Add Admin
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="card h-20 animate-pulse bg-gray-200 rounded-xl" />)}</div>
      ) : (
        <div className="card overflow-hidden !p-0">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left p-4 text-sm font-medium text-gray-500">Admin</th>
                <th className="text-left p-4 text-sm font-medium text-gray-500">Role</th>
                <th className="text-left p-4 text-sm font-medium text-gray-500">Status</th>
                <th className="text-left p-4 text-sm font-medium text-gray-500">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {users.map(user => (
                <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-gray-200 flex items-center justify-center text-sm font-bold text-gray-600">
                        {user.name?.[0]?.toUpperCase() || <FiUser size={14}/>}
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">{user.name}</div>
                        <div className="text-xs text-gray-500">{user.email}</div>
                      </div>
                      {user.id === currentAdmin?.id && <span className="text-xs bg-gold/10 text-gold px-1.5 py-0.5 rounded">You</span>}
                    </div>
                  </td>
                  <td className="p-4">
                    <span className={`text-xs px-2 py-1 rounded-full font-medium capitalize ${roleColors[user.role] || 'bg-gray-100 text-gray-600'}`}>
                      <FiShield className="inline mr-1" size={10}/>{user.role}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${user.active !== false ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                      {user.active !== false ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-1">
                      {currentAdmin?.role === 'superadmin' && (
                        <button onClick={() => { setEditingUser(user); setEditForm({ name: user.name, role: user.role, active: user.active !== false }); setIsEditModalOpen(true); }}
                          className="text-blue-600 p-1.5 hover:bg-blue-50 rounded" title="Edit role">
                          <FiEdit2 size={14}/>
                        </button>
                      )}
                      <button onClick={() => handleSendReset(user)} className="text-orange-600 p-1.5 hover:bg-orange-50 rounded" title="Send password reset email">
                        <FiRefreshCw size={14}/>
                      </button>
                      {currentAdmin?.role === 'superadmin' && user.id !== currentAdmin?.id && (
                        <button onClick={() => toggleActive(user)}
                          className={`text-xs px-2 py-1 rounded ${user.active !== false ? 'text-red-600 hover:bg-red-50' : 'text-green-600 hover:bg-green-50'}`}>
                          {user.active !== false ? 'Deactivate' : 'Activate'}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add Admin Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full">
            <div className="flex justify-between items-center p-6 border-b">
              <h2 className="text-xl font-bold">Add New Admin</h2>
              <button onClick={() => setIsAddModalOpen(false)} className="text-gray-400 hover:text-gray-600"><FiX size={24}/></button>
            </div>
            <form onSubmit={handleAddUser} className="p-6 space-y-4">
              <div><label className="label flex items-center gap-1"><FiUser size={12}/> Full Name</label>
                <input type="text" className="input-field" required value={addForm.name} onChange={setAdd('name')} /></div>
              <div><label className="label flex items-center gap-1"><FiMail size={12}/> Email</label>
                <input type="email" className="input-field" required value={addForm.email} onChange={setAdd('email')} /></div>
              <div><label className="label flex items-center gap-1"><FiLock size={12}/> Password (min 6 chars)</label>
                <input type="password" className="input-field" required minLength={6} value={addForm.password} onChange={setAdd('password')} /></div>
              <div><label className="label flex items-center gap-1"><FiShield size={12}/> Role</label>
                <select className="input-field" value={addForm.role} onChange={setAdd('role')}>
                  {ROLES.map(r => <option key={r} value={r} className="capitalize">{r}</option>)}
                </select>
              </div>
              <div className="text-xs text-gray-500 bg-blue-50 p-3 rounded-lg">
                <strong>Role permissions:</strong><br/>
                <strong>superadmin</strong> — Full access + manage users<br/>
                <strong>admin</strong> — Full content management<br/>
                <strong>editor</strong> — Create & edit only
              </div>
              <div className="pt-4 flex justify-end gap-3 border-t">
                <button type="button" onClick={() => setIsAddModalOpen(false)} className="btn-secondary">Cancel</button>
                <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Creating...' : 'Create Admin'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Change Password Modal */}
      {isPasswordModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full">
            <div className="flex justify-between items-center p-6 border-b">
              <h2 className="text-xl font-bold">Change My Password</h2>
              <button onClick={() => setIsPasswordModalOpen(false)} className="text-gray-400 hover:text-gray-600"><FiX size={24}/></button>
            </div>
            <form onSubmit={handleChangePassword} className="p-6 space-y-4">
              <div><label className="label">Current Password</label>
                <input type="password" className="input-field" required value={passwordForm.currentPassword} onChange={setPwd('currentPassword')} /></div>
              <div><label className="label">New Password (min 6 chars)</label>
                <input type="password" className="input-field" required minLength={6} value={passwordForm.newPassword} onChange={setPwd('newPassword')} /></div>
              <div><label className="label">Confirm New Password</label>
                <input type="password" className="input-field" required value={passwordForm.confirmPassword} onChange={setPwd('confirmPassword')} /></div>
              <div className="pt-4 flex justify-end gap-3 border-t">
                <button type="button" onClick={() => setIsPasswordModalOpen(false)} className="btn-secondary">Cancel</button>
                <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Changing...' : 'Change Password'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {isEditModalOpen && editingUser && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full">
            <div className="flex justify-between items-center p-6 border-b">
              <h2 className="text-xl font-bold">Edit Admin: {editingUser.email}</h2>
              <button onClick={() => setIsEditModalOpen(false)} className="text-gray-400 hover:text-gray-600"><FiX size={24}/></button>
            </div>
            <form onSubmit={handleEditUser} className="p-6 space-y-4">
              <div><label className="label">Name</label><input type="text" className="input-field" value={editForm.name} onChange={setEdit('name')} /></div>
              <div><label className="label flex items-center gap-1"><FiShield size={12}/> Role</label>
                <select className="input-field" value={editForm.role} onChange={setEdit('role')}>
                  {ROLES.map(r => <option key={r} value={r} className="capitalize">{r}</option>)}
                </select>
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="user-active" checked={editForm.active} onChange={e => setEditForm(f => ({...f, active: e.target.checked}))} className="w-4 h-4" />
                <label htmlFor="user-active" className="text-sm font-medium text-gray-700">Account Active</label>
              </div>
              <div className="bg-amber-50 text-amber-700 text-xs p-3 rounded-lg">
                To reset this user's password, use the 🔄 button on the users list to send a password reset email.
              </div>
              <div className="pt-4 flex justify-end gap-3 border-t">
                <button type="button" onClick={() => setIsEditModalOpen(false)} className="btn-secondary">Cancel</button>
                <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving...' : 'Save Changes'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
