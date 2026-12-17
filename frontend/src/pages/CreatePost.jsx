import { Navigate, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/UserContext';
import PostEditorForm from '../components/PostEditorForm';
import Loader from '../components/Loader';

export default function CreatePost() {
  const { user, authLoading } = useAuth();
  const navigate = useNavigate();

  if (authLoading) return <Loader label="Checking session..." />;
  if (!user) return <Navigate to="/login" replace />;

  const handleCreate = async (payload) => {
    const res = await api.post('/api/posts/create', payload);
    navigate(`/posts/post/${res.data._id}`);
  };

  return (
    <PostEditorForm
      heading="Write a new story"
      subheading="Share a tutorial, engineering deep dive, or perspective with readers."
      submitLabel="Publish Story"
      onSubmit={handleCreate}
    />
  );
}
