import { Link, useLocation } from "react-router-dom";
import { ThemeToggle } from "./ThemeToggle";
import { cn } from "@/lib/utils";

interface HeaderProps {
  showNav?: boolean;
  variant?: "default" | "minimal";
}

export function Header({ showNav = true, variant = "default" }: HeaderProps) {
  const location = useLocation();
  const isHomePage = location.pathname === "/";

  return (
    <header className={cn(
      "sticky top-0 z-50 backdrop-blur-xl bg-background/95 border-b border-border transition-colors duration-200",
      variant === "minimal" && "bg-transparent border-transparent"
    )}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link
            to="/"
            className="text-2xl font-bold bg-gradient-primary bg-clip-text text-transparent"
          >
            Ravya
          </Link>

          {/* Navigation - Hidden on home page */}
          {showNav && !isHomePage && (
            <nav className="hidden md:flex items-center gap-8">
              <Link
                to="/teacher-login"
                className="text-sm font-medium text-foreground hover:text-primary transition-colors"
              >
                Login
              </Link>
            </nav>
          )}

          {/* Theme Toggle */}
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
