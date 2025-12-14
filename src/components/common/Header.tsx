import { useState } from "react";
import type { FC } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Menu, X, LogOut, User, Monitor } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/FirebaseAuthContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import ThemeSwitcher from "./ThemeSwitcher";

const Header: FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, signOut } = useAuth();

  // Primary navigation items (center)
  const primaryNav = [
    { name: 'Movies', path: '/movies/create' },
    { name: 'Music', path: '/music' },
    { name: 'Games', path: '/games' },
  ];

  // Secondary navigation items (dropdown after login)
  const secondaryNav = [
    { name: 'OTT Watch Party', path: '/ott-watch-party' },
    { name: 'Blog', path: '/blog' },
    { name: 'Community', path: '/community' },
  ];

  const handleLogout = async () => {
    try {
      await signOut();
      navigate('/');
    } catch (error: unknown) {
      console.error("Logout error:", error);
    }
  };

  return (
    <header className="border-b border-border/40 sticky top-0 z-50 backdrop-blur-md bg-background/90">
      <nav className="max-w-7xl mx-auto px-6 xl:px-8">
        <div className="flex justify-between items-center h-14">
          {/* Left: Logo */}
          <div className="flex items-center">
            <Link to="/" className="flex-shrink-0 flex items-center group">
              <span className="text-2xl font-bold logo-text tracking-wide">
                Flickzy
              </span>
            </Link>
          </div>

          {/* Center: Primary Navigation */}
          <div className="hidden md:flex items-center gap-2">
            {primaryNav.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link key={item.path} to={item.path}>
                  <Button
                    variant="ghost"
                    className={`font-medium transition-all duration-200 rounded-full px-6 ${
                      isActive
                        ? "bg-primary/10 text-primary hover:bg-primary/15"
                        : "text-foreground/70 hover:text-foreground hover:bg-muted/50"
                    }`}
                  >
                    {item.name}
                  </Button>
                </Link>
              );
            })}
          </div>

          {/* Right: Login/Profile */}
          <div className="hidden md:flex items-center gap-3">
            <ThemeSwitcher />
            
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="rounded-full gap-2">
                    <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center">
                      <User className="h-4 w-4 text-primary" />
                    </div>
                    <span className="text-sm">{user.email?.split('@')[0]}</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  {secondaryNav.map((item) => (
                    <DropdownMenuItem key={item.path} asChild>
                      <Link to={item.path} className="cursor-pointer">
                        {item.name}
                      </Link>
                    </DropdownMenuItem>
                  ))}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="cursor-pointer text-destructive">
                    <LogOut className="h-4 w-4 mr-2" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Link to="/login">
                <Button size="sm" className="rounded-full">
                  Login
                </Button>
              </Link>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center gap-2">
            <ThemeSwitcher />
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </Button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden pb-4 space-y-2">
            {primaryNav.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsMenuOpen(false)}
                >
                  <Button
                    variant="ghost"
                    className={`w-full justify-start font-medium rounded-full ${
                      isActive
                        ? "bg-primary/10 text-primary"
                        : "text-foreground/70 hover:text-foreground"
                    }`}
                  >
                    {item.name}
                  </Button>
                </Link>
              );
            })}
            
            {user && (
              <>
                <div className="pt-2 pb-1">
                  <div className="text-xs font-medium text-muted-foreground px-4 py-1">
                    More
                  </div>
                </div>
                {secondaryNav.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <Button
                      variant="ghost"
                      className="w-full justify-start text-foreground/70 hover:text-foreground rounded-full"
                    >
                      {item.name}
                    </Button>
                  </Link>
                ))}
              </>
            )}
            
            {user ? (
              <>
                <div className="pt-2">
                  <div className="px-4 py-2 text-sm text-muted-foreground flex items-center gap-2">
                    <User className="h-4 w-4" /> {user.email?.split('@')[0]}
                  </div>
                </div>
                <Button 
                  variant="outline" 
                  className="w-full justify-start rounded-full text-destructive" 
                  onClick={() => {
                    handleLogout();
                    setIsMenuOpen(false);
                  }}
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  Logout
                </Button>
              </>
            ) : (
              <Link to="/login" onClick={() => setIsMenuOpen(false)}>
                <Button className="w-full rounded-full">
                  Login
                </Button>
              </Link>
            )}
          </div>
        )}
      </nav>
    </header>
  );
};

export default Header;
