import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="bg-muted/50 border-t border-border py-12">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div>
            <h3 className="font-bold text-xl mb-4 text-primary">HEELVO</h3>
            <p className="text-sm text-muted-foreground">
              Your trusted wellness platform connecting you with the best health and wellness stores.
            </p>
          </div>
          
          <div>
            <h4 className="font-semibold mb-4">Platform</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/stores" className="text-muted-foreground hover:text-primary">Stores</Link></li>
              <li><Link to="/offers" className="text-muted-foreground hover:text-primary">Offers</Link></li>
              <li><Link to="/coupons" className="text-muted-foreground hover:text-primary">Coupons</Link></li>
              <li><Link to="/events" className="text-muted-foreground hover:text-primary">Events</Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-semibold mb-4">Resources</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/blog" className="text-muted-foreground hover:text-primary">Blog</Link></li>
              <li><Link to="/news" className="text-muted-foreground hover:text-primary">News</Link></li>
              <li><Link to="/premium" className="text-muted-foreground hover:text-primary">Premium</Link></li>
              <li><Link to="/join" className="text-muted-foreground hover:text-primary">Join Us</Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-semibold mb-4">Company</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="text-muted-foreground hover:text-primary">About</a></li>
              <li><a href="#" className="text-muted-foreground hover:text-primary">Contact</a></li>
              <li><a href="#" className="text-muted-foreground hover:text-primary">Privacy</a></li>
              <li><a href="#" className="text-muted-foreground hover:text-primary">Terms</a></li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-border pt-8 text-center text-sm text-muted-foreground">
          <p>© 2024 Heelvo. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
