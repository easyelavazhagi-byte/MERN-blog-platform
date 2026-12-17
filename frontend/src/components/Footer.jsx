import { Feather } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-stone-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-stone-500 sm:flex-row sm:px-6">
        <div className="flex items-center gap-2 text-stone-800">
          <Feather className="h-4 w-4" />
          <span className="font-editorial font-bold">Inkwell</span>
          <span className="text-stone-400">•</span>
          <span className="text-stone-500">Full-Stack MERN Blog Platform</span>
        </div>

        <div className="flex items-center gap-5">
          <Link to="/" className="hover:text-stone-900">
            Explore
          </Link>
          <Link to="/write" className="hover:text-stone-900">
            Write
          </Link>
          <span>MongoDB • Express • React • Node.js</span>
        </div>
      </div>
    </footer>
  );
}
