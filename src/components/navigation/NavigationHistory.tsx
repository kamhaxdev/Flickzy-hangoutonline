import { useNavigate, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function NavigationHistory() {
  const navigate = useNavigate();
  const location = useLocation();
  const [canGoBack, setCanGoBack] = useState(false);
  const [canGoForward, setCanGoForward] = useState(false);

  useEffect(() => {
    // Check if we can go back/forward
    setCanGoBack(window.history.length > 1);
    // Note: There's no direct way to check if we can go forward in browser history
    // We'll enable it optimistically
    setCanGoForward(false);
  }, [location]);

  const handleBack = () => {
    if (canGoBack) {
      navigate(-1);
    }
  };

  const handleForward = () => {
    navigate(1);
  };

  // Don't show on homepage
  if (location.pathname === '/') {
    return null;
  }

  return (
    <div className="fixed top-20 left-6 z-40 flex items-center gap-2">
      <Button
        variant="ghost"
        size="icon"
        onClick={handleBack}
        disabled={!canGoBack}
        className="h-9 w-9 rounded-full bg-background/80 backdrop-blur-sm border border-border/40 hover:bg-background hover:border-border/60 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
        aria-label="Go back"
      >
        <ChevronLeft className="h-5 w-5" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        onClick={handleForward}
        className="h-9 w-9 rounded-full bg-background/80 backdrop-blur-sm border border-border/40 hover:bg-background hover:border-border/60 transition-all"
        aria-label="Go forward"
      >
        <ChevronRight className="h-5 w-5" />
      </Button>
    </div>
  );
}
