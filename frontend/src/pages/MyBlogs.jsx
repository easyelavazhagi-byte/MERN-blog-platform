import { useEffect, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { PenSquare } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/UserContext';
import HomePosts from '../components/HomePosts';
import Loader from '../components/Loader';

export default function MyBlogs() {
  const { id } = useParams();
  const { user, authLoading } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    let active = true;
    async function loadUserPosts() {
      setLoading(true);
      try {
        const res = await api.get(`/api/posts/user/${id}`);
        if (active) setPosts(res.data);
      } catch {
        if (active) setPosts([]);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadUserPosts();
    return () => {
      active = false;
    };
  }, [id]);

  if (authLoading) return <Loader label="Checking session..." />;
  if (!user) return <Navigate to="/login" replace />;

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-editorial text-3xl font-bold text-stone-900">
            My Published Stories
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            Manage articles published under @{user.username}.
          </p>
        </div>
        <Link
          to="/write"
          className="inline-flex items-center gap-2 rounded-full bg-stone-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-stone-800"
        >
          <PenSquare className="h-4 w-4" />
          Write New Story
        </Link>
      </div>

      {loading ? (
        <Loader label="Loading your stories..." />
      ) : posts.length === 0 ? (
        <div className="rounded-2xl border border-stone-200 bg-white p-12 text-center">
          <h2 className="font-editorial text-xl font-bold text-stone-800">
            You haven&apos;t published any stories yet
          </h2>
          <p className="mt-2 text-sm text-stone-500">
            Share your first post to start building your readership.
          </p>
          <Link
            to="/write"
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-stone-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-stone-800"
          >
            <PenSquare className="h-4 w-4" />
            Create your first post
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {posts.map((post) => (
            <HomePosts key={post._id} post={post} />
          ))}
        </div>
      )}
    </main>
  );
}
