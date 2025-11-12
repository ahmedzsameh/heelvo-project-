import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { 
  Home, 
  Store, 
  Gift, 
  Ticket, 
  Calendar, 
  FileText, 
  Newspaper,
  User
} from "lucide-react";

const Header = () => {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link to="/" className="flex items-center space-x-2">
          <div className="text-2xl font-bold">
            <span className="text-primary">HEELVO</span>
          </div>
          <span className="text-sm text-muted-foreground hidden sm:block">Wellness Platform</span>
        </Link>
        
        <nav className="hidden md:flex items-center space-x-1">
          <Link to="/">
            <Button variant="ghost" size="sm" className="gap-2">
              <Home className="h-4 w-4" />
              Home
            </Button>
          </Link>
          <Link to="/stores">
            <Button variant="ghost" size="sm" className="gap-2">
              <Store className="h-4 w-4" />
              Stores
            </Button>
          </Link>
          <Link to="/offers">
            <Button variant="ghost" size="sm" className="gap-2">
              <Gift className="h-4 w-4" />
              Offers
            </Button>
          </Link>
          <Link to="/coupons">
            <Button variant="ghost" size="sm" className="gap-2">
              <Ticket className="h-4 w-4" />
              Coupons
            </Button>
          </Link>
          <Link to="/events">
            <Button variant="ghost" size="sm" className="gap-2">
              <Calendar className="h-4 w-4" />
              Events
            </Button>
          </Link>
          <Link to="/blog">
            <Button variant="ghost" size="sm" className="gap-2">
              <FileText className="h-4 w-4" />
              Blog
            </Button>
          </Link>
          <Link to="/news">
            <Button variant="ghost" size="sm" className="gap-2">
              <Newspaper className="h-4 w-4" />
              News
            </Button>
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="gap-2">
            <User className="h-4 w-4" />
            <span className="hidden sm:inline">Login</span>
          </Button>
        </div>
      </div>
    </header>
  );
};

export default Header;
