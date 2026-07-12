import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X, Bookmark } from 'lucide-react';
import ThemeToggle from '@/components/ThemeToggle';
import { Button } from '@/components/ui/button';

const navLinks = [
  { label: 'Home', target: 'top' },
  { label: 'Features', target: 'features' },
  { label: 'Categories', target: 'categories' },
  { label: 'How it Works', target: 'how-it-works' },
];

const Header: React.FC = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleScroll = (target: string) => {
    if (target === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    document.getElementById(target)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const scrollTo = (target: string) => {
    setMenuOpen(false);
    if (window.location.pathname !== '/') {
      navigate('/');
      setTimeout(() => handleScroll(target), 80);
      return;
    }
    handleScroll(target);
  };

  return (
    <header className="sticky top-0 z-20 glass px-4 py-4 animate-fade-in">
      <div className="container mx-auto flex items-center justify-between">
        <Link
          to="/"
          className="text-2xl font-semibold tracking-tight text-primary transition-transform duration-300 hover:scale-[1.02] flex items-center"
        >
          <span className="mr-2">✨</span>
          <span>Islamic Sermons</span>
        </Link>

        <nav className="hidden md:flex items-center space-x-6">
          {navLinks.map((link) => (
            <button
              key={link.target}
              onClick={() => scrollTo(link.target)}
              className="text-sm font-medium text-primary/80 transition-colors hover:text-primary"
            >
              {link.label}
            </button>
          ))}
          {/* Route link to the listener's saved sermons collection. */}
          <Link
            to="/favorites"
            className="flex items-center text-sm font-medium text-primary/80 transition-colors hover:text-primary"
          >
            <Bookmark className="h-4 w-4 mr-1" />
            Saved
          </Link>
          <ThemeToggle />
        </nav>

        <div className="flex items-center gap-1 md:hidden">
          <ThemeToggle />
          <Button
            variant="ghost"
            size="icon"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMenuOpen((v) => !v)}
            className="text-primary"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {menuOpen && (
        <nav className="md:hidden mt-4 flex flex-col space-y-1 animate-fade-in">
          {navLinks.map((link) => (
            <button
              key={link.target}
              onClick={() => scrollTo(link.target)}
              className="text-left px-2 py-2 rounded-md text-sm font-medium text-primary/80 hover:bg-primary/5 hover:text-primary transition-colors"
            >
              {link.label}
            </button>
          ))}
          <Link
            to="/favorites"
            onClick={() => setMenuOpen(false)}
            className="flex items-center px-2 py-2 rounded-md text-sm font-medium text-primary/80 hover:bg-primary/5 hover:text-primary transition-colors"
          >
            <Bookmark className="h-4 w-4 mr-2" />
            Saved
          </Link>
        </nav>
      )}
    </header>
  );
};

export default Header;
