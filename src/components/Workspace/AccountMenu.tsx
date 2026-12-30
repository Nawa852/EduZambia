import { useNavigate } from 'react-router-dom';
import { User, Settings, LogOut, Bookmark, FolderOpen, Users, Moon, Sun, BarChart3 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useAuth } from '@/components/Auth/AuthProvider';
import { useProfile } from '@/hooks/useProfile';
import { useTheme } from '@/contexts/ThemeContext';
import { roleLabels } from '@/components/Sidebar/sidebarConfig';
import { cn } from '@/lib/utils';

export default function AccountMenu({ large = false, className }: { large?: boolean; className?: string }) {
  const navigate = useNavigate();
  const { signOut } = useAuth();
  const { profile } = useProfile();
  const { theme, setTheme } = useTheme();
  const role = (profile?.role as string) || 'student';
  const focused = ['student', 'teacher', 'guardian', 'institution'].includes(role);
  const item = 'cursor-pointer gap-2.5 py-2.5 rounded-xl mx-1';
  return <DropdownMenu>
    <DropdownMenuTrigger asChild>
      <Button aria-label="Account menu" variant="ghost" className={cn('rounded-full p-0 shrink-0', large ? 'h-12 w-12 ring-2 ring-foreground/90 ring-offset-2 ring-offset-background' : 'h-10 w-10', className)}>
        <Avatar className={large ? 'h-12 w-12' : 'h-7 w-7'}>
          <AvatarImage src={profile?.avatar_url} />
          <AvatarFallback className="bg-primary/15 text-primary font-bold">{profile?.full_name?.charAt(0)?.toUpperCase() || 'U'}</AvatarFallback>
        </Avatar>
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent className="creation-workspace w-56 rounded-2xl shadow-high" align="end" sideOffset={8}>
      <div className="px-3 py-3"><p className="font-bold text-sm truncate">{profile?.full_name || 'User'}</p><p className="text-[11px] text-muted-foreground mt-0.5">{roleLabels[role] || 'Student'}</p></div>
      <DropdownMenuSeparator />
      {focused && <>
        <DropdownMenuItem onClick={() => navigate('/academic-results')} className={item}><BarChart3 className="h-4 w-4" /> School results & certificates</DropdownMenuItem>
        <DropdownMenuItem onClick={() => navigate('/ecz?tab=papers')} className={item}><FolderOpen className="h-4 w-4" /> ECZ past-paper archive</DropdownMenuItem>
        <DropdownMenuItem onClick={() => navigate('/resources')} className={item}><FolderOpen className="h-4 w-4" /> Resources</DropdownMenuItem>
        <DropdownMenuItem onClick={() => navigate('/community')} className={item}><Users className="h-4 w-4" /> Community</DropdownMenuItem>
        <DropdownMenuSeparator />
      </>}
      <DropdownMenuItem onClick={() => navigate('/profile')} className={item}><User className="h-4 w-4" /> Profile</DropdownMenuItem>
      {!focused && <DropdownMenuItem onClick={() => navigate('/prepare?tab=bookmarks')} className={item}><Bookmark className="h-4 w-4" /> Bookmarks</DropdownMenuItem>}
      <DropdownMenuItem onClick={() => navigate('/profile?tab=settings')} className={item}><Settings className="h-4 w-4" /> Settings</DropdownMenuItem>
      <DropdownMenuItem onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className={item}>{theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />} {theme === 'dark' ? 'Light mode' : 'Dark mode'}</DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem onClick={async () => { await signOut(); navigate('/'); }} className={cn(item, 'text-destructive')}><LogOut className="h-4 w-4" /> Sign Out</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>;
}
