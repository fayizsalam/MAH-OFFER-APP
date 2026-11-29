import React, { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import { UserPlus, KeyRound, Trash2, ShieldCheck, Eye } from 'lucide-react';

const UserManagementTab = ({ apiBase, authHeaders, currentUserId }) => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('viewer');
  const [creating, setCreating] = useState(false);

  const [resetTargetId, setResetTargetId] = useState(null);
  const [newPassword, setNewPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await axios.get(`${apiBase}/auth/users`, { headers: authHeaders });
      setUsers(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to load user accounts.');
    } finally {
      setLoading(false);
    }
  }, [apiBase, authHeaders]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setCreating(true);
    try {
      await axios.post(
        `${apiBase}/auth/users`,
        {
          name: name.trim(),
          username: username.trim().toLowerCase(),
          password,
          role,
        },
        { headers: authHeaders }
      );
      setName('');
      setUsername('');
      setPassword('');
      setRole('viewer');
      setNotice('User account created successfully.');
      await fetchUsers();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to create user account.');
    } finally {
      setCreating(false);
    }
  };

  const handleResetPassword = async (e, userId) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setSavingPassword(true);
    try {
      await axios.patch(
        `${apiBase}/auth/users/${userId}/password`,
        { password: newPassword },
        { headers: authHeaders }
      );
      setResetTargetId(null);
      setNewPassword('');
      setNotice('Password updated successfully.');
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to update password.');
    } finally {
      setSavingPassword(false);
    }
  };

  const handleDeleteUser = async (userId) => {
    setError('');
    setNotice('');
    try {
      await axios.delete(`${apiBase}/auth/users/${userId}`, { headers: authHeaders });
      setNotice('User account removed.');
      await fetchUsers();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to delete user account.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <UserPlus className="w-4 h-4 text-emerald-700" />
          <h2 className="text-base font-bold text-slate-900">
            Create Admin or Viewer Account
          </h2>
        </div>

        {error && (
          <div className="mb-4 rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-medium text-rose-700">
            {error}
          </div>
        )}
        {notice && (
          <div className="mb-4 rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs font-medium text-emerald-800">
            {notice}
          </div>
        )}

        <form onSubmit={handleCreateUser} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            placeholder="Full Name"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
          />
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            placeholder="Username (lowercase)"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
            placeholder="Password (min 6 chars)"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
          />
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:border-emerald-600 focus:outline-none"
          >
            <option value="viewer">Viewer (Read-Only)</option>
            <option value="admin">Admin (Full Access)</option>
          </select>
          <button
            type="submit"
            disabled={creating}
            className="px-4 py-2 rounded-lg text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50"
          >
            {creating ? 'Creating...' : 'Add Account'}
          </button>
        </form>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h3 className="text-sm font-bold text-slate-900">Existing Accounts</h3>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Loading accounts...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                  <th className="py-3 px-4">Name</th>
                  <th className="py-3 px-4">Username</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {users.map((u) => {
                  const uId = u._id || u.id;
                  const isSelf = String(uId) === String(currentUserId);
                  return (
                    <tr key={uId} className="hover:bg-slate-50">
                      <td className="py-3 px-4 font-medium text-slate-900">{u.name}</td>
                      <td className="py-3 px-4 text-slate-600">{u.username}</td>
                      <td className="py-3 px-4">
                        {u.role === 'admin' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                            <ShieldCheck className="w-3.5 h-3.5" />
                            Admin
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
                            <Eye className="w-3.5 h-3.5" />
                            Viewer
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right">
                        {resetTargetId === uId ? (
                          <form
                            onSubmit={(e) => handleResetPassword(e, uId)}
                            className="inline-flex items-center gap-1.5"
                          >
                            <input
                              type="password"
                              value={newPassword}
                              onChange={(e) => setNewPassword(e.target.value)}
                              required
                              minLength={6}
                              placeholder="New password"
                              className="w-36 rounded-lg border border-slate-300 px-2.5 py-1 text-xs"
                            />
                            <button
                              type="submit"
                              disabled={savingPassword}
                              className="px-2.5 py-1 rounded-lg text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800"
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setResetTargetId(null);
                                setNewPassword('');
                              }}
                              className="px-2 py-1 rounded-lg text-xs text-slate-600 bg-slate-100"
                            >
                              Cancel
                            </button>
                          </form>
                        ) : (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setResetTargetId(uId);
                                setNewPassword('');
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200"
                            >
                              <KeyRound className="w-3.5 h-3.5" />
                              Reset Password
                            </button>
                            {!isSelf && (
                              <button
                                type="button"
                                onClick={() => handleDeleteUser(uId)}
                                title="Delete Account"
                                className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserManagementTab;