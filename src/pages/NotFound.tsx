import { useLocation, Link } from "react-router-dom";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Home, Search, ArrowLeft } from "lucide-react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-primary/5 via-background to-secondary/10 p-4">
      <Card className="max-w-md w-full">
        <CardContent className="pt-6 text-center">
          {/* 404 Illustration */}
          <div className="mb-6 inline-flex items-center justify-center w-24 h-24 rounded-full bg-muted">
            <Search className="h-12 w-12 text-muted-foreground" />
          </div>

          {/* Error Message */}
          <h1 className="text-6xl font-bold text-primary mb-4">404</h1>
          <h2 className="text-2xl font-semibold mb-2">Página Não Encontrada</h2>
          <p className="text-muted-foreground mb-8">
            Ops! A página que você está procurando não existe ou foi movida.
          </p>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button asChild size="lg" className="gap-2">
              <Link to="/">
                <Home className="h-4 w-4" />
                Ir para Início
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="gap-2">
              <a onClick={() => window.history.back()}>
                <ArrowLeft className="h-4 w-4" />
                Voltar
              </a>
            </Button>
          </div>

          {/* Path Info */}
          <div className="mt-8 p-4 bg-muted/50 rounded-lg">
            <p className="text-xs text-muted-foreground font-mono break-all">
              {location.pathname}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default NotFound;
