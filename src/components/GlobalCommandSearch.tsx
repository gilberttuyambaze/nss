import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Calendar,
  Compass,
  GraduationCap,
  LayoutDashboard,
  LogIn,
  MapPin,
  Newspaper,
  Phone,
  Search,
  Sparkles,
  Users,
} from 'lucide-react';
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from '@/components/ui/command';

type GlobalCommandSearchProps = {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};

export function GlobalCommandSearch({ open: controlledOpen, onOpenChange: controlledOnOpenChange }: GlobalCommandSearchProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const navigate = useNavigate();

  const isControlled = controlledOpen !== undefined;
  const isOpen = isControlled ? controlledOpen : internalOpen;
  const setIsOpen = isControlled ? controlledOnOpenChange! : setInternalOpen;

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setIsOpen(!isOpen);
      }
    };

    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, [isOpen, setIsOpen]);

  const handleSelect = (callback: () => void) => {
    setIsOpen(false);
    callback();
  };

  return (
    <CommandDialog open={isOpen} onOpenChange={setIsOpen}>
      <CommandInput placeholder="Search Nyagatare Secondary School (Academics, Admissions, Events, Portal)..." />
      <CommandList className="max-h-[350px]">
        <CommandEmpty>No results found for your query.</CommandEmpty>

        <CommandGroup heading="Quick Admissions & Portal">
          <CommandItem
            onSelect={() => handleSelect(() => navigate('/enroll'))}
            className="flex items-center gap-2 cursor-pointer"
          >
            <Sparkles className="h-4 w-4 text-amber-500" />
            <span>Apply for Admission (Online Form)</span>
          </CommandItem>
          <CommandItem
            onSelect={() => handleSelect(() => navigate('/applicant-portal'))}
            className="flex items-center gap-2 cursor-pointer"
          >
            <GraduationCap className="h-4 w-4 text-blue-500" />
            <span>Applicant Status Portal</span>
          </CommandItem>
          <CommandItem
            onSelect={() => handleSelect(() => navigate('/login'))}
            className="flex items-center gap-2 cursor-pointer"
          >
            <LogIn className="h-4 w-4 text-emerald-500" />
            <span>NSS Digital System Login</span>
          </CommandItem>
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="Academics & STEM">
          <CommandItem
            onSelect={() => handleSelect(() => {
              navigate('/');
              window.setTimeout(() => {
                document.getElementById('academics')?.scrollIntoView({ behavior: 'smooth' });
              }, 100);
            })}
            className="flex items-center gap-2 cursor-pointer"
          >
            <BookOpen className="h-4 w-4 text-blue-600" />
            <span>Science & Mathematics Program</span>
          </CommandItem>
          <CommandItem
            onSelect={() => handleSelect(() => {
              navigate('/');
              window.setTimeout(() => {
                document.getElementById('stem-innovation')?.scrollIntoView({ behavior: 'smooth' });
              }, 100);
            })}
            className="flex items-center gap-2 cursor-pointer"
          >
            <Sparkles className="h-4 w-4 text-cyan-500" />
            <span>STEM Labs & Robotics Showcase</span>
          </CommandItem>
          <CommandItem
            onSelect={() => handleSelect(() => {
              navigate('/');
              window.setTimeout(() => {
                document.getElementById('campus-map')?.scrollIntoView({ behavior: 'smooth' });
              }, 100);
            })}
            className="flex items-center gap-2 cursor-pointer"
          >
            <MapPin className="h-4 w-4 text-rose-500" />
            <span>Interactive Campus Map & Facilities</span>
          </CommandItem>
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="School News & Community">
          <CommandItem
            onSelect={() => handleSelect(() => navigate('/events'))}
            className="flex items-center gap-2 cursor-pointer"
          >
            <Calendar className="h-4 w-4 text-amber-500" />
            <span>Upcoming School Events</span>
          </CommandItem>
          <CommandItem
            onSelect={() => handleSelect(() => navigate('/blog'))}
            className="flex items-center gap-2 cursor-pointer"
          >
            <Newspaper className="h-4 w-4 text-indigo-500" />
            <span>News, Stories & Announcements</span>
          </CommandItem>
          <CommandItem
            onSelect={() => handleSelect(() => navigate('/board-members'))}
            className="flex items-center gap-2 cursor-pointer"
          >
            <Users className="h-4 w-4 text-slate-600" />
            <span>School Board & Governance</span>
          </CommandItem>
          <CommandItem
            onSelect={() => handleSelect(() => {
              navigate('/');
              window.setTimeout(() => {
                document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
              }, 100);
            })}
            className="flex items-center gap-2 cursor-pointer"
          >
            <Phone className="h-4 w-4 text-emerald-600" />
            <span>Contact & Location Details</span>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}

export default GlobalCommandSearch;

