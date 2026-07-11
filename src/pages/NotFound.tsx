
import { useLocation } from "react-router-dom";
import { useEffect } from "react";
import MetaHelmet from "@/components/MetaHelmet";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname
    );
  }, [location.pathname]);

  return (
    <>
      <MetaHelmet 
        title="Page Not Found | Islamic AI Sermons"
        description="Oops! The page you're looking for doesn't exist. Return to our homepage to discover AI-generated Islamic sermons."
        path={location.pathname}
      />
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-secondary/50 to-background px-4">
        <div className="text-center">
          <h1 className="text-6xl font-bold mb-4 tracking-tight text-primary">404</h1>
          <p className="text-xl text-muted-foreground mb-6">Oops! The page you're looking for doesn't exist.</p>
          <a
            href="/"
            className="inline-flex items-center rounded-md bg-primary px-6 py-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            Return to Home
          </a>
        </div>
      </div>
    </>
  );
};

export default NotFound;
