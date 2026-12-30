import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Search, MessageCircle, User, Settings, LogOut, Bookmark, FolderOpen, Users } from 'lucide-react';
import { NotificationBell } from '@/components/Notifications/NotificationBell';
import { ThemeSwitcher } from '@/components/ThemeSwitcher';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { useAuth } from '@/components/Auth/AuthProvider';
import { useProfile } from '@/hooks/useProfile';
import { roleLabels, getPrimaryNavigationByRole, matchesNavItem } from '@/components/Sidebar/sidebarConfig';
import { isStudentNavVisible } from '@/config/studentFeatures';
import { MobileSidebarDrawer } from '@/components/Layout/MobileSidebarDrawer';
import eduMark from '@/assets/brandLogo';
import AccountMenu from '@/components/Workspace/AccountMenu';

export const TopNavbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { signOut } = useAuth();
  const { profile } = useProfile();
  const role = (profile?.role as string) || 'student';
  const roleLabel = roleLabels[role] || 'Student';
  const focusedWorkspace = ['student', 'teacher', 'guardian', 'institution'].includes(role);
  const showMessenger = !focusedWorkspace && (isStudentNavVisible('/connect?tab=messenger') || role !== 'student');

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const openCommandPalette = () => {
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', metaKey: true, ctrlKey: true }));
  };

  return (
    <nav className={`sticky top-0 z-40 w-full bg-nav/95 backdrop-blur-xl border-b border-border/60 ${focusedWorkspace && location.pathname === '/dashboard' ? 'hidden lg:block' : ''}`}>
      <div className="flex h-14 items-center px-3 sm:px-4 gap-2">

        {/* Desktop sidebar trigger */}
        {!focusedWorkspace && <SidebarTrigger className="hidden lg:flex shrink-0 -ml-1 text-muted-foreground hover:text-foreground transition-colors" />}
        
        {/* Mobile: Drawer trigger + Logo */}
        <div className={`flex items-center gap-1.5 ${focusedWorkspace ? 'lg:flex-none lg:w-36' : 'lg:hidden'} flex-1 min-w-0`}>
          {!focusedWorkspace && <MobileSidebarDrawer />}
          <img src={eduMark} alt="Synapse" className="w-8 h-8 shrink-0 object-contain" />
          <span className="font-bold text-[15px] text-foreground truncate">Synapse</span>
        </div>

        {/* Desktop: Search center */}
        {focusedWorkspace ? <div className="hidden lg:flex flex-1 min-w-0 justify-center"><div className="flex max-w-full gap-1 overflow-x-auto rounded-full border border-border bg-secondary/60 p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="navigation" aria-label="Workspace tabs">{getPrimaryNavigationByRole(role).map(item => <Button key={item.url} variant="ghost" aria-current={matchesNavItem(location.pathname,item,location.search) ? 'page' : undefined} onClick={() => navigate(item.url)} className={`h-9 shrink-0 rounded-full px-3 2xl:px-5 gap-2 ${matchesNavItem(location.pathname,item,location.search) ? 'bg-brand-gradient' : 'text-muted-foreground'}`}><item.icon className="h-4 w-4" />{item.title}</Button>)}</div></div> : <div className="hidden lg:flex flex-1 justify-center">
          <Button variant="ghost"
            onClick={openCommandPalette}
            className="flex items-center gap-3 h-9 w-full max-w-md px-4 rounded-xl bg-secondary/60 border border-border/50 text-muted-foreground hover:bg-secondary transition-colors text-sm cursor-pointer group"
          >
            <Search className="w-4 h-4 shrink-0 text-muted-foreground/60 group-hover:text-foreground transition-colors" />
            <span className="flex-1 text-left text-muted-foreground/50">Search anything...</span>
            <kbd className="ml-auto px-1.5 py-0.5 rounded-md bg-muted/50 text-[9px] font-mono border border-border/15 text-muted-foreground/40">⌘K</kbd>
          </Button>
        </div>}

        {/* Right actions */}
        <div className="flex items-center gap-0.5">
          <Button aria-label="Search" variant="ghost" size="icon" className="lg:hidden h-10 w-10 text-muted-foreground hover:text-foreground rounded-lg"
            onClick={openCommandPalette}>
            <Search className="h-[18px] w-[18px]" />
          </Button>

          <ThemeSwitcher />

          {showMessenger && (
            <Button variant="ghost" size="icon" className="hidden lg:flex h-8 w-8 text-muted-foreground hover:text-foreground rounded-xl"
              onClick={() => navigate('/connect?tab=messenger')}>
              <MessageCircle className="h-[18px] w-[18px]" />
            </Button>
          )}

          {(!focusedWorkspace || role==='teacher') && <NotificationBell />}

          <AccountMenu />
        </div>
      </div>
    </nav>
  );
};
