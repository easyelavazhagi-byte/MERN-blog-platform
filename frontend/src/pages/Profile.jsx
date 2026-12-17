import { useEffect, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { Save, Trash2, CheckCircle2 } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/UserContext';
import HomePosts from '../components/HomePosts';
import Loader from '../components/Loader';

export default function Profile() {
  const { id } = useParams();
  const { user, setUser, authLoading } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [bio, setBio] = useState('');
  const [password, setPassword] = useState('');
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadProfile() {
      setLoading(true);
      try {
        const [userRes, postsRes] = await Promise.all([
          api.get(`/api/users/${id}`),
          api.get(`/api/posts/user/${id}`),
        ]);
        if (active) {
          setUsername(userRes.data.username || '');
          setEmail(userRes.data.email || '');
          setBio(userRes.data.bio || '');
          setPosts(postsRes.data || []);
        }
      } catch {
        if (active) setError('Could not load profile details.');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadProfile();
    return () => {
      active = false;
    };
  }, [id]);

  if (authLoading || loading) return <Loader label="Loading profile..." />;
  if (!user) return <Navigate to="/login" replace />;

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatus('');
    setError('');

    try {
      const payload = { username, email, bio };
      if (password.trim()) payload.password = password.trim();
      const res = await api.put(`/api/users/${id}`, payload);
      setUser(res.data);
      setPassword('');
      setStatus('Profile updated successfully.');

      const postsRes = await api.get(`/api/posts/user/${id}`);
      setPosts(postsRes.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (
      !window.confirm(
        'Permanently delete your account, posts, and comments? This cannot be undone.'
      )
    ) {
      return;
    }
    try {
      await api.delete(`/api/users/${id}`);
      setUser(null);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete account.');
    }
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <section className="lg:col-span-5">
          <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
            <div className="mb-6 flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-600 text-lg font-bold text-white uppercase">
                {username?.[0] || 'U'}
              </span>
              <div>
                <h1 className="font-editorial text-2xl font-bold text-stone-900">
                  Account Settings
                </h1>
                <p className="text-xs text-stone-500">
                  {posts.length} published {posts.length === 1 ? 'story' : 'stories'}
                </p>
              </div>
            </div>

            {status && (
              <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                {status}
              </div>
            )}
            {error && (
              <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleUpdate} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-stone-600">
                  Username
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full rounded-xl border border-stone-200 px-3.5 py-2 text-sm text-stone-900 focus:border-indigo-500 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-stone-600">
                  Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-stone-200 px-3.5 py-2 text-sm text-stone-900 focus:border-indigo-500 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-stone-600">
                  Bio
                </label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full rounded-xl border border-stone-200 px-3.5 py-2 text-sm text-stone-900 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-stone-600">
                  New Password <span className="text-stone-400">(leave blank to keep)</span>
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-stone-200 px-3.5 py-2 text-sm text-stone-900 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-800 disabled:opacity-50"
                >
                  <Save className="h-4 w-4" />
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>

                <button
                  type="button"
                  onClick={handleDeleteAccount}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 px-3.5 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                  Delete Account
                </button>
              </div>
            </form>
          </div>
        </section>

        <section className="lg:col-span-7">
          <h2 className="font-editorial mb-4 text-2xl font-bold text-stone-900">
            Your Articles
          </h2>
          {posts.length === 0 ? (
            <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center text-sm text-stone-500">
              No articles published yet.
            </div>
          ) : (
            <div className="space-y-5">
              {posts.map((post) => (
                <HomePosts key={post._id} post={post} />
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
