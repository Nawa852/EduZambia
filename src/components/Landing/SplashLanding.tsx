import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowRight, Play, LogIn } from 'lucide-react';
import eduMark from '@/assets/brandLogo';

const SplashLanding = () => {
  const navigate = useNavigate();
  const tryDemo = () => navigate('/demo');

  return (
    <div className="relative min-h-dvh flex flex-col items-center bg-background text-foreground px-6 text-center overflow-hidden">
      <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[420px] h-[420px] rounded-full bg-primary/10 blur-3xl" />
      <div className="pointer-events-none absolute top-40 left-1/2 w-[320px] h-[320px] rounded-full bg-accent/10 blur-3xl" />
      <div className="relative flex flex-1 flex-col items-center justify-center max-w-md w-full py-10">
        <div className="mb-8 p-3 rounded-[28px] bg-card border border-border/40 shadow-xl">
          <img
            src={eduMark}
            alt="Synapse"
            className="w-20 h-20 rounded-[20px]"
          />
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-[-0.03em]">Synapse</h1>
        <p className="mt-3 text-lg font-medium">Learn anything. Grow anywhere.</p>
        <p className="mt-2 text-sm text-muted-foreground text-balance">Study sets, lesson plans and school records for Zambian classrooms, in one place.</p>
        <ul aria-label="Who Synapse is for" className="mt-5 flex flex-wrap justify-center gap-2 text-sm">
          {['Learners', 'Teachers', 'Parents', 'Schools'].map(name => <li key={name} className="rounded-full border border-border/60 bg-card px-3 py-1 text-muted-foreground">{name}</li>)}
        </ul>

        <div className="mt-8 w-full flex flex-col gap-3">
          <Button size="lg" className="h-12 text-base rounded-full bg-brand-gradient" asChild>
            <Link to="/signup">
              Get started <ArrowRight className="w-4 h-4 ml-2" />
            </Link>
          </Button>
          <Button size="lg" variant="outline" className="h-12 text-base rounded-full" asChild>
            <Link to="/login"><LogIn className="w-4 h-4 mr-2" /> Sign in</Link>
          </Button>
          <button
            onClick={tryDemo}
            className="mt-1 h-11 rounded-full text-sm text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors inline-flex items-center justify-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Play className="w-3.5 h-3.5" /> Try the demo
          </button>
        </div>
      </div>

      <footer className="relative pb-6 text-xs text-muted-foreground">
        © {new Date().getFullYear()} Synapse · Made in Zambia
      </footer>
    </div>
  );
};

export default SplashLanding;
