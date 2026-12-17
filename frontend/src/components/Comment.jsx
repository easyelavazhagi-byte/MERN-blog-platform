import { useState } from 'react';
import { Pencil, Trash2, Check, X } from 'lucide-react';
import { useAuth } from '../context/UserContext';
import { api, formatDate } from '../api/client';

export default function Comment({
  commentData,
  postAuthorId,
  onUpdated,
  onDeleted,
}) {
  const { user } = useAuth();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(commentData.comment);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const isCommentOwner = user && user._id === commentData.userId;
  const isPostOwner = user && user._id === postAuthorId;

  const handleSave = async (e) => {
    e.preventDefault();
    if (!draft.trim()) return;
    setSaving(true);
    setError('');
    try {
      const res = await api.put(`/api/comments/${commentData._id}`, {
        comment: draft.trim(),
      });
      setEditing(false);
      onUpdated(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update comment.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setSaving(true);
    try {
      await api.delete(`/api/comments/${commentData._id}`);
      onDeleted(commentData._id);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete comment.');
      setSaving(false);
    }
  };

  return (
    <div className="rounded-xl border border-stone-200 bg-white p-4 transition hover:border-stone-300">
      <div className="mb-2 flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700 uppercase">
            {commentData.author?.[0] || 'U'}
          </span>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-stone-900">
                @{commentData.author}
              </span>
              {commentData.userId === postAuthorId && (
                <span className="rounded-full bg-stone-900 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-white uppercase">
                  Author
                </span>
              )}
            </div>
            <p className="text-xs text-stone-400">
              {formatDate(commentData.createdAt)}
            </p>
          </div>
        </div>

        {(isCommentOwner || isPostOwner) && !editing && (
          <div className="flex items-center gap-1">
            {isCommentOwner && (
              <button
                type="button"
                onClick={() => {
                  setDraft(commentData.comment);
                  setEditing(true);
                }}
                title="Edit comment"
                className="rounded-lg p-1.5 text-stone-400 transition hover:bg-stone-100 hover:text-stone-700"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              type="button"
              disabled={saving}
              onClick={handleDelete}
              title="Delete comment"
              className="rounded-lg p-1.5 text-stone-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>

      {editing ? (
        <form onSubmit={handleSave} className="mt-2 space-y-2">
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={2}
            className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-800 focus:border-indigo-500 focus:outline-none"
          />
          <div className="flex items-center gap-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1 rounded-lg bg-stone-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-stone-800 disabled:opacity-50"
            >
              <Check className="h-3.5 w-3.5" />
              Save
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="inline-flex items-center gap-1 rounded-lg border border-stone-200 px-3 py-1.5 text-xs font-medium text-stone-600 hover:bg-stone-100"
            >
              <X className="h-3.5 w-3.5" />
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <p className="text-sm leading-relaxed whitespace-pre-line text-stone-700">
          {commentData.comment}
        </p>
      )}

      {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
    </div>
  );
}
