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

export const TopNavbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { signOut } = useAuth();
  const { profile } = useProfile();
  const role = (profile?.role as string) || 'student';
  const roleLabel = roleLabels[role] || 'Student';
  const focusedWorkspace = ['student', 'teacher'].includes(role);
  const showMessenger = !focusedWorkspace && (isStudentNavVisible('/connect?tab=messenger') || role !== 'student');

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const openCommandPalette = () => {
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', metaKey: true, ctrlKey: true }));
  };

  return (
    <nav className="sticky top-0 z-40 w-full bg-nav/95 backdrop-blur-xl border-b border-border/60">
      <div className="flex h-14 items-center px-3 sm:px-4 gap-2">

        {/* Desktop sidebar trigger */}
        {!focusedWorkspace && <SidebarTrigger className="hidden lg:flex shrink-0 -ml-1 text-muted-foreground hover:text-foreground transition-colors" />}
        
        {/* Mobile: Drawer trigger + Logo */}
        <div className={`flex items-center gap-1.5 ${focusedWorkspace ? 'lg:flex-none lg:w-48' : 'lg:hidden'} flex-1 min-w-0`}>
          {!focusedWorkspace && <MobileSidebarDrawer />}
          <img src={eduMark} alt="Synapse" className="w-7 h-7 shrink-0 rounded-lg shadow-sm" />
          <span className="font-bold text-[15px] text-foreground truncate">Synapse</span>
        </div>

        {/* Desktop: Search center */}
        {focusedWorkspace ? <div className="hidden lg:flex flex-1 justify-center"><div className="flex gap-1 rounded-full border border-border bg-secondary/60 p-1" role="navigation" aria-label="Workspace tabs">{getPrimaryNavigationByRole(role).map(item => <Button key={item.url} variant="ghost" aria-current={matchesNavItem(location.pathname,item,location.search) ? 'page' : undefined} onClick={() => navigate(item.url)} className={`h-9 rounded-full px-5 gap-2 ${matchesNavItem(location.pathname,item,location.search) ? 'bg-accent text-foreground' : 'text-muted-foreground'}`}><span aria-hidden="true">{item.emoji}</span>{item.title}</Button>)}</div></div> : <div className="hidden lg:flex flex-1 justify-center">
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

          {/* Profile */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button aria-label="Account menu" variant="ghost" className="h-10 w-10 rounded-full p-0 ml-0.5 hover:ring-2 hover:ring-primary/15 transition-all">
                <Avatar className="h-7 w-7">
                  <AvatarImage src={profile?.avatar_url} />
                  <AvatarFallback className="bg-primary/10 text-primary text-[11px] font-bold">
                    {profile?.full_name?.charAt(0)?.toUpperCase() || 'U'}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56 rounded-2xl shadow-high border-border/30" align="end" sideOffset={8}>
              <div className="px-3 py-3">
                <p className="font-bold text-sm truncate">{profile?.full_name || 'User'}</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">{roleLabel}</p>
              </div>
              <DropdownMenuSeparator className="bg-border/30" />
              {focusedWorkspace && <>
                <DropdownMenuItem onClick={() => navigate('/resources')} className="cursor-pointer gap-2.5 py-2.5 rounded-xl mx-1"><FolderOpen className="h-4 w-4" /> Resources</DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate('/community')} className="cursor-pointer gap-2.5 py-2.5 rounded-xl mx-1"><Users className="h-4 w-4" /> Community</DropdownMenuItem>
                <DropdownMenuSeparator />
              </>}
              <DropdownMenuItem onClick={() => navigate('/profile')} className="cursor-pointer gap-2.5 py-2.5 rounded-xl mx-1">
                <User className="h-4 w-4" /> Profile
              </DropdownMenuItem>
              {!focusedWorkspace && <DropdownMenuItem onClick={() => navigate('/prepare?tab=bookmarks')} className="cursor-pointer gap-2.5 py-2.5 rounded-xl mx-1">
                <Bookmark className="h-4 w-4" /> Bookmarks
              </DropdownMenuItem>}
              <DropdownMenuItem onClick={() => navigate('/profile?tab=settings')} className="cursor-pointer gap-2.5 py-2.5 rounded-xl mx-1">
                <Settings className="h-4 w-4" /> Settings
              </DropdownMenuItem>
              <DropdownMenuSeparator className="bg-border/30" />
              <DropdownMenuItem onClick={handleSignOut} className="cursor-pointer text-destructive gap-2.5 py-2.5 rounded-xl mx-1">
                <LogOut className="h-4 w-4" /> Sign Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </nav>
  );
};
