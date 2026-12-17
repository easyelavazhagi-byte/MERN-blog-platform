import { Link } from 'react-router-dom';
import { MessageSquare, Clock, ArrowUpRight } from 'lucide-react';
import { estimateReadTime, formatDate, resolveImageUrl } from '../api/client';

export default function HomePosts({ post }) {
  const excerpt =
    post.desc.length > 180 ? `${post.desc.slice(0, 180).trim()}...` : post.desc;

  return (
    <article className="group overflow-hidden rounded-2xl border border-stone-200/90 bg-white shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-stone-300 hover:shadow-md">
      <Link
        to={`/posts/post/${post._id}`}
        className="grid grid-cols-1 md:grid-cols-12"
      >
        <div className="relative aspect-[16/10] overflow-hidden bg-stone-100 md:col-span-5 md:aspect-auto md:min-h-[230px]">
          <img
            src={resolveImageUrl(post.photo)}
            alt={post.title}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = '/images/cover-mern.svg';
            }}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
          />
        </div>

        <div className="flex flex-col justify-between p-6 md:col-span-7">
          <div>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              {post.categories?.slice(0, 3).map((cat, idx) => (
                <span
                  key={`${cat}-${idx}`}
                  className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700"
                >
                  {cat}
                </span>
              ))}
            </div>

            <h2 className="font-editorial mb-2.5 text-xl leading-snug font-bold text-stone-900 transition-colors group-hover:text-indigo-700 sm:text-2xl">
              {post.title}
            </h2>

            <p className="mb-4 text-sm leading-relaxed text-stone-600">
              {excerpt}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 pt-4 text-xs text-stone-500">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-stone-900 text-xs font-semibold text-white uppercase">
                {post.username?.[0] || 'A'}
              </span>
              <div>
                <span className="font-semibold text-stone-800">
                  @{post.username}
                </span>
                <span className="mx-1.5 text-stone-300">•</span>
                <span>{formatDate(post.createdAt)}</span>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {estimateReadTime(post.desc)}
              </span>
              <span className="inline-flex items-center gap-1 font-medium text-stone-700">
                <MessageSquare className="h-3.5 w-3.5" />
                {post.commentCount ?? 0}
              </span>
              <span className="hidden items-center gap-0.5 font-medium text-indigo-600 sm:inline-flex">
                Read <ArrowUpRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </div>
        </div>
      </Link>
    </article>
  );
}
