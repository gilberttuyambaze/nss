import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  BookOpen,
  Compass,
  Bookmark,
  Sparkles,
  ArrowLeft,
  Layers,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface LibraryHeaderProps {
  onOpenAiAssistant?: () => void;
  onOpenSearch?: () => void;
}

export const LibraryHeader: React.FC<LibraryHeaderProps> = ({
  onOpenAiAssistant,
}) => {
  const location = useLocation();

  const navItems = [
    { label: 'Library Hub', path: '/library', icon: Compass },
    { label: 'Books & Past Papers', path: '/library/books', icon: BookOpen },
    { label: 'Curriculum Tree', path: '/library/curriculum', icon: Layers },
    { label: 'My Reading & Notes', path: '/library/my-reading', icon: Bookmark },
  ];

  const isActive = (path: string) => {
    if (path === '/library') {
      return location.pathname === '/library';
    }
    return location.pathname.startsWith(path);
  };

  return (
    <div className="w-full bg-white border-b border-slate-200 sticky top-[64px] sm:top-[70px] z-30 shadow-2xs backdrop-blur-md bg-white/95">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-2 overflow-x-auto scrollbar-none">
        
        {/* Left Side: Back to School Portal + Section Title */}
        <div className="flex items-center gap-3 shrink-0">
          <Link
            to="/"
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors px-2.5 py-1.5 rounded-lg hover:bg-slate-100"
            title="Back to NSS Homepage"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">NSS Main</span>
          </Link>

          <div className="h-4 w-px bg-slate-200 hidden sm:block" />

          <Link to="/library" className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#009d83] text-white shadow-xs">
              <BookOpen className="h-4 w-4" />
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs sm:text-sm font-black text-slate-900 tracking-tight">
                DIGITAL LIBRARY
              </span>
              <Link to="/library/books">
                <Badge variant="outline" className="bg-[#009d83]/10 hover:bg-[#009d83] text-[#009d83] hover:text-white border-[#009d83]/30 text-[10px] hidden md:inline-flex py-0 transition-colors cursor-pointer">
                  All Books
                </Badge>
              </Link>
            </div>
          </Link>
        </div>

        {/* Center: Main Navigation Tabs */}
        <nav className="flex items-center gap-1 shrink-0">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                  active
                    ? 'bg-[#009d83] text-white shadow-xs font-bold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <Icon className={`h-3.5 w-3.5 ${active ? 'text-white' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right: AI Study Assistant Action Button */}
        <div className="flex items-center gap-1.5 shrink-0">
          {onOpenAiAssistant && (
            <Button
              size="sm"
              onClick={onOpenAiAssistant}
              className="bg-[#009d83] hover:bg-[#008972] text-white text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-1.5 shadow-sm hover:shadow-md transition-all shrink-0"
            >
              <Sparkles className="h-3.5 w-3.5 text-white" />
              <span>AI Study Tutor</span>
            </Button>
          )}
        </div>

      </div>
    </div>
  );
};

export default LibraryHeader;
