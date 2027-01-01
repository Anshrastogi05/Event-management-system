import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext.jsx';

export default function Profile() {
  const { token, login } = useAuth();
  const [user, setUser] = useState(null);
  const [form, setForm] = useState({ name: '', phone: '', location: '' });
  const [avatar, setAvatar] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await axios.get('/api/auth/me', token ? { headers: { Authorization: `Bearer ${token}` } } : {});
        if (!active) return;
        const profile = res.data.user || null;
        setUser(profile);
        if (profile) {
          setForm({
            name: profile.name || '',
            phone: profile.phone || '',
            location: profile.location || '',
          });
        }
      } catch (err) {
        if (active) setError(err.response?.data?.message || 'Unable to load profile');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [token]);

  useEffect(() => {
    if (!avatar) {
      setAvatarPreview('');
      return undefined;
    }
    const preview = URL.createObjectURL(avatar);
    setAvatarPreview(preview);
    return () => URL.revokeObjectURL(preview);
  }, [avatar]);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function saveProfile(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const body = new FormData();
      body.append('name', form.name);
      body.append('phone', form.phone);
      body.append('location', form.location);
      if (avatar) body.append('avatar', avatar);

      const response = await axios.put('/api/auth/me', body, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const updatedUser = response.data.user;
      setUser(updatedUser);
      setForm({
        name: updatedUser.name || '',
        phone: updatedUser.phone || '',
        location: updatedUser.location || '',
      });
      setAvatar(null);
      login({ token, user: updatedUser });
      setMessage('Profile updated successfully.');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update profile.');
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div>Loading profile...</div>;
  if (error && !user) return <div className="text-red-600">{error}</div>;
  if (!user) return <div>No profile found.</div>;

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold mb-4">My Profile</h1>
      <form onSubmit={saveProfile} className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-4">
          <div className="h-24 w-24 overflow-hidden rounded-full bg-slate-200">
            {avatarPreview || user.avatarUrl ? (
              <img src={avatarPreview || user.avatarUrl} alt="Profile" className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-2xl font-bold text-slate-700">{(user.name||'')[0]||'U'}</div>
            )}
          </div>
          <div className="space-y-2">
            <div className="text-lg font-semibold">{user.name}</div>
            <label className="block text-sm">
              <span className="sr-only">Choose profile photo</span>
              <input
                type="file"
                accept="image/*"
                onChange={(event) => setAvatar(event.target.files?.[0] || null)}
                className="block w-full text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-2 dark:text-slate-300 dark:file:bg-slate-800"
              />
            </label>
            <div className="text-xs text-slate-500">Image files up to 5 MB.</div>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-medium">
            Name
            <input className="input mt-1 w-full" name="name" value={form.name} onChange={updateField} maxLength={80} required />
          </label>
          <label className="block text-sm font-medium">
            Email
            <input className="input mt-1 w-full" value={user.email} readOnly />
          </label>
          <label className="block text-sm font-medium">
            Phone
            <input className="input mt-1 w-full" name="phone" type="tel" value={form.phone} onChange={updateField} maxLength={30} />
          </label>
          <label className="block text-sm font-medium">
            Location
            <input className="input mt-1 w-full" name="location" value={form.location} onChange={updateField} maxLength={120} />
          </label>
        </div>
        <div className="space-y-1 text-xs text-slate-400">
          <div>Role: {user.role}</div>
          <div>Joined: {user.createdAt ? new Date(user.createdAt).toLocaleString() : 'Unknown'}</div>
          <div>Wallet balance: ₹{Number(user.walletBalance || 0).toFixed(2)}</div>
        </div>
        {message && <div role="status" className="text-sm text-emerald-600">{message}</div>}
        {error && <div role="alert" className="text-sm text-red-600">{error}</div>}
        <button className="btn" type="submit" disabled={saving}>
          {saving ? 'Saving...' : 'Save profile'}
        </button>
      </form>
    </div>
  );
}
