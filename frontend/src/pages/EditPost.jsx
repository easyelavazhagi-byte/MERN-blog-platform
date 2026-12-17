import { useEffect, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/UserContext';
import PostEditorForm from '../components/PostEditorForm';
import Loader from '../components/Loader';

export default function EditPost() {
  const { id } = useParams();
  const { user, authLoading } = useAuth();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadPost() {
      try {
        const res = await api.get(`/api/posts/${id}`);
        if (active) setPost(res.data);
      } catch {
        if (active) setError('Could not load post for editing.');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadPost();
    return () => {
      active = false;
    };
  }, [id]);

  if (authLoading || loading) return <Loader label="Loading post editor..." />;
  if (!user) return <Navigate to="/login" replace />;

  if (error || !post) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center text-sm text-red-600">
        {error || 'Post not found.'}
      </div>
    );
  }

  if (post.userId !== user._id) {
    return <Navigate to={`/posts/post/${id}`} replace />;
  }

  const handleUpdate = async (payload) => {
    await api.put(`/api/posts/${id}`, payload);
    navigate(`/posts/post/${id}`);
  };

  return (
    <PostEditorForm
      heading="Edit story"
      subheading="Refine your article content, cover artwork, or topic tags."
      submitLabel="Save Changes"
      initialValues={post}
      onSubmit={handleUpdate}
    />
  );
}
