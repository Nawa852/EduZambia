import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useProfile } from '@/hooks/useProfile';
import { cn } from '@/lib/utils';
import { useScrollDirection } from '@/hooks/useScrollDirection';
import { getPrimaryNavigationByRole, matchesNavItem } from '@/components/Sidebar/sidebarConfig';
import { CurriculumSwitcher, getCurrentCurriculum } from '@/components/Curriculum/CurriculumSwitcher';
import { Button } from '@/components/ui/button';

export const MobileBottomNav = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { profile } = useProfile();
  const role = (profile?.role as string) || 'student';
  const floating = ['student', 'teacher', 'guardian', 'institution'].includes(role);
  const items = getPrimaryNavigationByRole(role).slice(0, 5);
  const [curriculumOpen, setCurriculumOpen] = useState(false);
  const { hidden } = useScrollDirection();
  const current = getCurrentCurriculum();

  return (
    <>
      <nav aria-label="Main navigation" className={cn(
        'fixed z-40 lg:hidden transition-transform duration-300 ease-out',
        floating ? 'inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom,0px))] rounded-[2rem] border border-border/70 bg-nav/90 backdrop-blur-xl shadow-high' : 'bottom-0 left-0 right-0 border-t border-border/60 bg-nav/95 backdrop-blur-xl',
        hidden && !floating ? 'translate-y-[calc(100%+env(safe-area-inset-bottom,0px))]' : 'translate-y-0',
      )}>
        <div className={cn('flex items-stretch justify-around max-w-lg mx-auto', floating ? 'h-[76px] p-2 gap-1' : 'h-[58px] px-1.5 pb-[env(safe-area-inset-bottom,2px)]')}>
          {items.map((item) => {
            const isActive = matchesNavItem(location.pathname, item, location.search);
            const isCurriculum = item.url === '/ecz';
            return (
              <Button variant="ghost" key={item.url} aria-current={isActive ? 'page' : undefined} aria-label={item.title}
                onClick={() => (isCurriculum ? setCurriculumOpen(true) : navigate(item.url))}
                className={cn(
                  'h-full min-w-0 flex-1 flex-col items-center justify-center gap-1 px-1 touch-manipulation hover:bg-transparent',
                  floating ? 'rounded-[1.5rem]' : 'rounded-lg my-1 h-[50px]',
                  isActive ? (floating ? 'bg-brand-gradient text-primary-foreground hover:text-primary-foreground' : 'text-primary bg-primary/10') : 'text-muted-foreground',
                )}>
                <item.icon className="h-[22px] w-[22px]" strokeWidth={isActive ? 2.2 : 1.75} />
                <span className={cn('text-xs leading-none', isActive ? 'font-semibold' : 'font-medium')}>{isCurriculum ? current.code : (item.shortTitle ?? item.title)}</span>
              </Button>
            );
          })}
        </div>
      </nav>
      <CurriculumSwitcher open={curriculumOpen} onOpenChange={setCurriculumOpen} />
    </>
  );
};
