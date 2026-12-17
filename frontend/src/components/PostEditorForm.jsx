import { useState } from 'react';
import { ImagePlus, Plus, X, Sparkles } from 'lucide-react';
import { api, resolveImageUrl } from '../api/client';

const SUGGESTED_TAGS = ['MERN', 'React', 'Node.js', 'MongoDB', 'Express', 'Security', 'UI/UX'];
const PRESET_COVERS = [
  { label: 'MERN Architecture', file: 'cover-mern.svg' },
  { label: 'Security & JWT', file: 'cover-auth.svg' },
  { label: 'Frontend Craft', file: 'cover-react.svg' },
  { label: 'Database Design', file: 'cover-mongo.svg' },
];

export default function PostEditorForm({
  heading,
  subheading,
  submitLabel,
  initialValues = {},
  onSubmit,
}) {
  const [title, setTitle] = useState(initialValues.title || '');
  const [desc, setDesc] = useState(initialValues.desc || '');
  const [catInput, setCatInput] = useState('');
  const [categories, setCategories] = useState(initialValues.categories || []);
  const [file, setFile] = useState(null);
  const [photo, setPhoto] = useState(initialValues.photo || 'cover-mern.svg');
  const [previewUrl, setPreviewUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const addCategory = (rawTag) => {
    const tag = rawTag.trim();
    if (!tag) return;
    if (!categories.some((c) => c.toLowerCase() === tag.toLowerCase())) {
      setCategories((prev) => [...prev, tag]);
    }
    setCatInput('');
  };

  const removeCategory = (index) => {
    setCategories((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleFileChange = (e) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    setFile(selected);
    setPreviewUrl(URL.createObjectURL(selected));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !desc.trim()) {
      setError('Please enter both a title and article content.');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      let finalPhoto = photo;

      if (file) {
        const formData = new FormData();
        const filename = `${Date.now()}-${file.name.replace(/\s+/g, '-')}`;
        formData.append('img', filename);
        formData.append('file', file);
        const uploadRes = await api.post('/api/upload', formData);
        finalPhoto = uploadRes.data.filename;
      }

      await onSubmit({
        title: title.trim(),
        desc: desc.trim(),
        photo: finalPhoto,
        categories,
      });
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to save post. Please try again.'
      );
      setSubmitting(false);
    }
  };

  const activePreview = previewUrl || resolveImageUrl(photo);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <h1 className="font-editorial text-3xl font-bold text-stone-900">
          {heading}
        </h1>
        <p className="mt-1 text-sm text-stone-500">{subheading}</p>
      </div>

      <form
        onSubmit={handleFormSubmit}
        className="space-y-6 rounded-2xl border border-stone-200 bg-white p-6 shadow-xs sm:p-8"
      >
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div>
          <label className="mb-1.5 block text-sm font-medium text-stone-700">
            Article Title
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Building Scalable REST APIs with Express & MongoDB"
            className="font-editorial w-full rounded-xl border border-stone-200 px-4 py-3 text-xl font-bold text-stone-900 placeholder-stone-400 focus:border-indigo-500 focus:outline-none"
            required
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-stone-700">
            Cover Image
          </label>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-5">
            <div className="overflow-hidden rounded-xl border border-stone-200 bg-stone-100 sm:col-span-2">
              <img
                src={activePreview}
                alt="Cover preview"
                className="h-36 w-full object-cover"
              />
            </div>

            <div className="flex flex-col justify-between gap-3 sm:col-span-3">
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-stone-300 bg-stone-50 px-4 py-3 text-sm font-medium text-stone-700 transition hover:border-indigo-400 hover:bg-indigo-50/40">
                <ImagePlus className="h-4 w-4 text-indigo-600" />
                <span>{file ? file.name : 'Upload custom cover image'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>

              <div>
                <p className="mb-1.5 flex items-center gap-1 text-xs font-medium text-stone-500">
                  <Sparkles className="h-3.5 w-3.5" />
                  Or pick an editorial cover:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {PRESET_COVERS.map((preset) => (
                    <button
                      key={preset.file}
                      type="button"
                      onClick={() => {
                        setFile(null);
                        setPreviewUrl('');
                        setPhoto(preset.file);
                      }}
                      className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                        !file && photo === preset.file
                          ? 'border-stone-900 bg-stone-900 text-white'
                          : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-100'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-stone-700">
            Categories & Tags
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={catInput}
              onChange={(e) => setCatInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addCategory(catInput);
                }
              }}
              placeholder="Add a topic tag (e.g. React, MongoDB)..."
              className="flex-1 rounded-xl border border-stone-200 px-3.5 py-2 text-sm text-stone-800 focus:border-indigo-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => addCategory(catInput)}
              className="inline-flex items-center gap-1 rounded-xl bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-800"
            >
              <Plus className="h-4 w-4" />
              Add
            </button>
          </div>

          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-xs text-stone-400">Suggestions:</span>
            {SUGGESTED_TAGS.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => addCategory(tag)}
                className="rounded-full border border-stone-200 px-2.5 py-0.5 text-xs text-stone-600 transition hover:border-indigo-300 hover:text-indigo-700"
              >
                + {tag}
              </button>
            ))}
          </div>

          {categories.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {categories.map((cat, idx) => (
                <span
                  key={`${cat}-${idx}`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700"
                >
                  {cat}
                  <button
                    type="button"
                    onClick={() => removeCategory(idx)}
                    className="rounded-full p-0.5 hover:bg-indigo-200/70"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-stone-700">
            Story Content
          </label>
          <textarea
            rows={12}
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            placeholder="Write your post here... Separate paragraphs with blank lines for clean editorial formatting."
            className="w-full rounded-xl border border-stone-200 p-4 text-sm leading-relaxed text-stone-800 placeholder-stone-400 focus:border-indigo-500 focus:outline-none"
            required
          />
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-stone-100 pt-5">
          <button
            type="submit"
            disabled={submitting}
            className="rounded-xl bg-stone-900 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-stone-800 disabled:opacity-50"
          >
            {submitting ? 'Publishing...' : submitLabel}
          </button>
        </div>
      </form>
    </div>
  );
}
