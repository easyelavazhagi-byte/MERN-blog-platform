import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PenSquare, XCircle, BookOpenText } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/UserContext';
import HomePosts from '../components/HomePosts';
import Loader from '../components/Loader';

const CATEGORIES = ['All', 'MERN', 'React', 'Node.js', 'MongoDB', 'Security', 'Express', 'UI/UX'];

export default function Home() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const searchQuery = searchParams.get('search') || '';
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function fetchPosts() {
      setLoading(true);
      setError('');
      try {
        const params = new URLSearchParams();
        if (searchQuery) params.set('search', searchQuery);
        if (selectedCategory !== 'All') params.set('category', selectedCategory);
        const queryString = params.toString() ? `?${params.toString()}` : '';
        const res = await api.get(`/api/posts${queryString}`);
        if (active) setPosts(res.data);
      } catch {
        if (active) setError('Could not load blog posts. Ensure the backend server is running.');
      } finally {
        if (active) setLoading(false);
      }
    }
    fetchPosts();
    return () => {
      active = false;
    };
  }, [searchQuery, selectedCategory]);

  const clearSearch = () => {
    setSearchParams({});
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <section className="mb-10 rounded-3xl border border-stone-200 bg-gradient-to-br from-stone-900 via-stone-900 to-indigo-950 p-8 text-white shadow-sm sm:p-12">
        <div className="max-w-2xl">
          <span className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium tracking-wide text-indigo-200 uppercase">
            <BookOpenText className="h-3.5 w-3.5" />
            MERN Engineering Journal
          </span>
          <h1 className="font-editorial text-3xl leading-tight font-bold sm:text-5xl">
            Ideas, tutorials, and conversations for builders.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-stone-300">
            Publish deep-dive technical stories, upload cover artwork, and spark discussions with an interactive comment community.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              to={user ? '/write' : '/register'}
              className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-stone-900 transition hover:bg-stone-100"
            >
              <PenSquare className="h-4 w-4" />
              {user ? 'Write a Story' : 'Start Writing'}
            </Link>
            {!user && (
              <Link
                to="/login"
                className="rounded-full border border-white/25 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-white/10"
              >
                Sign in
              </Link>
            )}
          </div>
        </div>
      </section>

      <section className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                selectedCategory === category
                  ? 'bg-stone-900 text-white shadow-xs'
                  : 'border border-stone-200 bg-white text-stone-600 hover:border-stone-300 hover:text-stone-900'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {searchQuery && (
          <div className="flex items-center gap-2 rounded-full bg-indigo-50 px-3.5 py-1.5 text-xs font-medium text-indigo-700">
            <span>
              Results for: <strong>&ldquo;{searchQuery}&rdquo;</strong>
            </span>
            <button
              type="button"
              onClick={clearSearch}
              className="hover:text-indigo-900"
              aria-label="Clear search"
            >
              <XCircle className="h-4 w-4" />
            </button>
          </div>
        )}
      </section>

      {loading ? (
        <Loader label="Fetching stories..." />
      ) : error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-700">
          {error}
        </div>
      ) : posts.length === 0 ? (
        <div className="rounded-2xl border border-stone-200 bg-white p-12 text-center">
          <h3 className="font-editorial text-xl font-bold text-stone-800">
            No matching posts found
          </h3>
          <p className="mt-2 text-sm text-stone-500">
            Try clearing your filters or write the first article on this topic.
          </p>
          <div className="mt-5 flex justify-center gap-3">
            {(searchQuery || selectedCategory !== 'All') && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All');
                  clearSearch();
                }}
                className="rounded-full border border-stone-300 px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100"
              >
                Reset filters
              </button>
            )}
            <Link
              to={user ? '/write' : '/login'}
              className="rounded-full bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-800"
            >
              Write a post
            </Link>
          </div>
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
