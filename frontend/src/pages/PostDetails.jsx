import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Clock,
  MessageSquare,
  Pencil,
  Send,
  Trash2,
} from 'lucide-react';
import { api, estimateReadTime, formatDate, resolveImageUrl } from '../api/client';
import { useAuth } from '../context/UserContext';
import Comment from '../components/Comment';
import Loader from '../components/Loader';

export default function PostDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');
  const [loading, setLoading] = useState(true);
  const [postingComment, setPostingComment] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadArticle() {
      setLoading(true);
      setError('');
      try {
        const [postRes, commentsRes] = await Promise.all([
          api.get(`/api/posts/${id}`),
          api.get(`/api/comments/post/${id}`),
        ]);
        if (active) {
          setPost(postRes.data);
          setComments(commentsRes.data);
        }
      } catch {
        if (active) setError('Could not load this blog post.');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadArticle();
    return () => {
      active = false;
    };
  }, [id]);

  const handleDeletePost = async () => {
    if (!window.confirm('Delete this post and all of its comments?')) return;
    setDeleting(true);
    try {
      await api.delete(`/api/posts/${id}`);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete post.');
      setDeleting(false);
    }
  };

  const handleCreateComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    setPostingComment(true);
    setError('');
    try {
      const res = await api.post('/api/comments/create', {
        comment: commentText.trim(),
        postId: id,
      });
      setComments((prev) => [res.data, ...prev]);
      setCommentText('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit comment.');
    } finally {
      setPostingComment(false);
    }
  };

  if (loading) return <Loader label="Loading article..." />;

  if (!post) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h2 className="font-editorial text-2xl font-bold text-stone-900">
          {error || 'Article not found'}
        </h2>
        <Link
          to="/"
          className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-indigo-600 hover:text-indigo-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to all articles
        </Link>
      </div>
    );
  }

  const isAuthor = user && user._id === post.userId;

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <Link
        to="/"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-stone-500 transition hover:text-stone-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to feed
      </Link>

      <article className="overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-xs">
        <div className="aspect-[16/8] w-full overflow-hidden bg-stone-100">
          <img
            src={resolveImageUrl(post.photo)}
            alt={post.title}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = '/images/cover-mern.svg';
            }}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="p-6 sm:p-10">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {post.categories?.map((cat, idx) => (
                <span
                  key={`${cat}-${idx}`}
                  className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700"
                >
                  {cat}
                </span>
              ))}
            </div>

            {isAuthor && (
              <div className="flex items-center gap-2">
                <Link
                  to={`/edit/${post._id}`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 px-3 py-1.5 text-xs font-medium text-stone-700 transition hover:bg-stone-100"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </Link>
                <button
                  type="button"
                  disabled={deleting}
                  onClick={handleDeletePost}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700 transition hover:bg-red-100 disabled:opacity-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  {deleting ? 'Deleting...' : 'Delete'}
                </button>
              </div>
            )}
          </div>

          <h1 className="font-editorial text-3xl leading-tight font-bold text-stone-900 sm:text-4xl">
            {post.title}
          </h1>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-b border-stone-100 pb-6 text-sm text-stone-500">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-stone-900 text-sm font-semibold text-white uppercase">
                {post.username?.[0] || 'A'}
              </span>
              <div>
                <p className="font-semibold text-stone-900">@{post.username}</p>
                <p className="text-xs text-stone-400">
                  Published {formatDate(post.createdAt)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 text-xs">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4" />
                {estimateReadTime(post.desc)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MessageSquare className="h-4 w-4" />
                {comments.length} {comments.length === 1 ? 'comment' : 'comments'}
              </span>
            </div>
          </div>

          <div className="mt-8 space-y-5 text-base leading-relaxed text-stone-700 sm:text-[17px]">
            {post.desc.split(/\n\s*\n/).map((paragraph, index) => (
              <p key={index} className="whitespace-pre-line">
                {paragraph}
              </p>
            ))}
          </div>
        </div>
      </article>

      <section className="mt-10 rounded-3xl border border-stone-200 bg-stone-100/60 p-6 sm:p-8">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="font-editorial flex items-center gap-2 text-2xl font-bold text-stone-900">
            <MessageSquare className="h-5 w-5 text-indigo-600" />
            Discussion ({comments.length})
          </h2>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {user ? (
          <form onSubmit={handleCreateComment} className="mb-6">
            <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs focus-within:border-indigo-500">
              <textarea
                rows={3}
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder={`Share your thoughts as @${user.username}...`}
                className="w-full resize-none px-4 pt-3.5 pb-2 text-sm text-stone-800 placeholder-stone-400 focus:outline-none"
                required
              />
              <div className="flex items-center justify-between border-t border-stone-100 bg-stone-50/70 px-4 py-2.5">
                <span className="text-xs text-stone-400">
                  Be constructive and respectful
                </span>
                <button
                  type="submit"
                  disabled={postingComment || !commentText.trim()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-stone-900 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-stone-800 disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" />
                  {postingComment ? 'Posting...' : 'Post comment'}
                </button>
              </div>
            </div>
          </form>
        ) : (
          <div className="mb-6 flex flex-col items-start justify-between gap-3 rounded-2xl border border-stone-200 bg-white p-5 sm:flex-row sm:items-center">
            <p className="text-sm text-stone-600">
              Sign in to join the conversation and leave a comment.
            </p>
            <Link
              to="/login"
              className="rounded-xl bg-stone-900 px-4 py-2 text-xs font-semibold text-white hover:bg-stone-800"
            >
              Sign in to comment
            </Link>
          </div>
        )}

        {comments.length === 0 ? (
          <p className="py-6 text-center text-sm text-stone-500">
            No comments yet. Start the conversation!
          </p>
        ) : (
          <div className="space-y-3">
            {comments.map((c) => (
              <Comment
                key={c._id}
                commentData={c}
                postAuthorId={post.userId}
                onUpdated={(updated) =>
                  setComments((prev) =>
                    prev.map((item) =>
                      item._id === updated._id ? updated : item
                    )
                  )
                }
                onDeleted={(deletedId) =>
                  setComments((prev) =>
                    prev.filter((item) => item._id !== deletedId)
                  )
                }
              />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
