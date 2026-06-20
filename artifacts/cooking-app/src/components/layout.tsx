import { type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { ChefHat, BookHeart, Plus } from "lucide-react";

export function Layout({ children }: { children: ReactNode }) {
  const [location] = useLocation();

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between max-w-5xl">
          <Link href="/" className="flex items-center gap-2 transition-opacity hover:opacity-80">
            <div className="bg-primary text-primary-foreground p-1.5 rounded-md">
              <ChefHat className="h-5 w-5" />
            </div>
            <span className="font-bold text-xl tracking-tight text-primary">CookDay</span>
          </Link>
          <nav className="flex items-center gap-4">
            <Link href="/" className={`text-sm font-medium transition-colors hover:text-primary ${location === "/" ? "text-primary" : "text-muted-foreground"}`} data-testid="nav-generate">
              <span className="hidden sm:inline-block">Generate</span>
              <span className="sm:hidden"><Plus className="h-5 w-5" /></span>
            </Link>
            <Link href="/history" className={`text-sm font-medium transition-colors hover:text-primary ${location.startsWith("/history") ? "text-primary" : "text-muted-foreground"}`} data-testid="nav-history">
              <span className="hidden sm:inline-block">History</span>
              <span className="sm:hidden"><BookHeart className="h-5 w-5" /></span>
            </Link>
          </nav>
        </div>
      </header>
      <main className="flex-1 container mx-auto px-4 py-8 max-w-5xl">
        {children}
      </main>
      <footer className="border-t py-6 mt-12 bg-muted/30">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          Built with 💚 for CookDay
        </div>
      </footer>
    </div>
  );
}
