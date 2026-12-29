import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Heart, Lock, LogOut, Menu, Sparkles, X } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const SECTION_LINKS = [
  { label: 'Welcome', href: '#welcome' },
  { label: 'On This Day', href: '#on-this-day' },
  { label: 'Our Story', href: '#story' },
  { label: 'Memories', href: '#gallery' },
  { label: 'Special Dates', href: '#milestones' },
  { label: 'Love Letter', href: '#love-letter' },
  { label: 'Our Song', href: '#our-song' },
];

export default function Navbar() {
  const { isAuthenticated, signOut, user } = useAuth();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isStudio = location.pathname.startsWith('/studio');

  return (
    <header className="sticky top-0 z-40 border-b border-rosegold-400/15 bg-obsidian/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="group flex items-center gap-2.5 text-cream-100"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-rosegold-400/30 bg-burgundy-900/70 shadow-glow transition-transform group-hover:scale-105">
            <Heart className="h-4 w-4 fill-blush-300 text-blush-300" />
          </span>
          <div className="leading-tight">
            <span className="block font-serif text-lg font-semibold tracking-wide text-rose-gradient">
              Our Little Universe
            </span>
            <span className="block text-[10px] uppercase tracking-[0.22em] text-rosegold-300/75">
              10 Jan 2027 • 2nd Anniversary
            </span>
          </div>
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-5 lg:flex">
          {!isStudio ? (
            SECTION_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-xs font-medium uppercase tracking-[0.14em] text-cream-200/75 transition-colors hover:text-blush-200"
              >
                {item.label}
              </a>
            ))
          ) : (
            <Link
              to="/"
              className="text-xs font-medium uppercase tracking-[0.14em] text-cream-200/80 transition-colors hover:text-blush-200"
            >
              ← Back to Our Story
            </Link>
          )}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          {isAuthenticated ? (
            <>
              {isStudio ? (
                <Link to="/" className="btn-ghost-romance px-4 py-2 text-xs">
                  View Public Site
                </Link>
              ) : (
                <Link to="/studio" className="btn-romance px-4 py-2 text-xs">
                  <Sparkles className="h-3.5 w-3.5" />
                  Memory Studio
                </Link>
              )}
              <button
                type="button"
                onClick={signOut}
                title={`Signed in as ${user?.email || 'Admin'}`}
                className="btn-ghost-romance px-3.5 py-2 text-xs"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </>
          ) : (
            <Link to="/studio" className="btn-ghost-romance px-4 py-2 text-xs">
              <Lock className="h-3.5 w-3.5 text-rosegold-300" />
              Admin Studio
            </Link>
          )}
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-rosegold-400/25 bg-velvet/80 text-cream-100 lg:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="border-t border-rosegold-400/15 bg-obsidian/95 px-5 py-5 lg:hidden">
          <div className="flex flex-col gap-3">
            {!isStudio ? (
              SECTION_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm text-cream-200 hover:bg-burgundy-900/40"
                >
                  {item.label}
                </a>
              ))
            ) : (
              <Link
                to="/"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm text-cream-200 hover:bg-burgundy-900/40"
              >
                ← Back to Our Story
              </Link>
            )}

            <div className="mt-2 flex flex-col gap-2.5 border-t border-rosegold-400/15 pt-4">
              {isAuthenticated ? (
                <>
                  {isStudio ? (
                    <Link
                      to="/"
                      onClick={() => setMobileOpen(false)}
                      className="btn-ghost-romance w-full justify-center"
                    >
                      View Public Site
                    </Link>
                  ) : (
                    <Link
                      to="/studio"
                      onClick={() => setMobileOpen(false)}
                      className="btn-romance w-full justify-center"
                    >
                      <Sparkles className="h-4 w-4" />
                      Memory Studio
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      signOut();
                    }}
                    className="btn-ghost-romance w-full justify-center"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign Out
                  </button>
                </>
              ) : (
                <Link
                  to="/studio"
                  onClick={() => setMobileOpen(false)}
                  className="btn-ghost-romance w-full justify-center"
                >
                  <Lock className="h-4 w-4 text-rosegold-300" />
                  Admin Studio
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
