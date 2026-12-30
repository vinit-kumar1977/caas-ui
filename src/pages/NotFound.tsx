import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { HOME } from "@/routes/webRoutes";

const NotFound = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const previousTitle = document.title;
    document.title = "Page Not Found";

    return () => {
      document.title = previousTitle;
    };
  }, []);

  return (
    <main className="min-h-screen flex items-center justify-center bg-background px-6">
      <section className="max-w-lg text-center" aria-labelledby="not-found-title">
        <p className="text-7xl font-bold text-primary" aria-hidden="true">
          404
        </p>
        <h1 id="not-found-title" className="mt-4 text-3xl font-semibold tracking-tight">
          Page not found
        </h1>
        <p className="mt-3 text-muted-foreground">
          The page you requested does not exist or may have moved.
        </p>
        <Button className="mt-6" onClick={() => navigate(HOME)}>
          Go to home
        </Button>
      </section>
    </main>
  );
};

export default NotFound;