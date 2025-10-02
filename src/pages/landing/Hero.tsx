import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, Sparkles, TrendingUp, LogOut } from 'lucide-react';
import { FadeIn } from '@/components/animations/FadeIn';
import { useAuth } from '@/hooks/use-auth';
import heroImage from '@/assets/hero-pet.jpg';
import { toast } from 'sonner';

export function Hero() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut();
    toast.success('Logout realizado com sucesso!');
    navigate('/');
  };

  return (
    <section className="relative min-h-[90vh] flex items-center overflow-hidden bg-gradient-to-br from-primary/5 via-background to-secondary/10">
      {/* Decorative elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-secondary/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-pulse delay-700" />
      </div>

      <div className="container-custom relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left content */}
          <div className="space-y-8">
            <FadeIn delay={0.1}>
              <div className="flex flex-wrap gap-3 mb-6">
                <Badge variant="secondary" className="px-4 py-2 text-sm">
                  <Sparkles className="h-4 w-4 mr-2" />
                  IA Aplicada
                </Badge>
                <Badge variant="outline" className="px-4 py-2 text-sm border-primary/50">
                  <TrendingUp className="h-4 w-4 mr-2" />
                  Compatibilidade Inteligente
                </Badge>
              </div>
            </FadeIn>

            <FadeIn delay={0.2}>
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold leading-tight">
                Conectando
                <span className="block text-primary">Corações</span>
                <span className="block">e Patinhas</span>
              </h1>
            </FadeIn>

            <FadeIn delay={0.3}>
              <p className="text-xl text-muted-foreground max-w-lg">
                Encontre o pet perfeito para você através de inteligência artificial.
                Match por compatibilidade real, não apenas por aparência.
              </p>
            </FadeIn>

            <FadeIn delay={0.4}>
              <div className="flex flex-col sm:flex-row gap-4">
                {user ? (
                  <>
                    <Button
                      asChild
                      size="lg"
                      className="text-lg px-8 shadow-primary hover-lift"
                    >
                      <Link to="/dashboard">
                        <Heart className="mr-2 h-5 w-5" />
                        Ir para Dashboard
                      </Link>
                    </Button>
                    <Button
                      size="lg"
                      variant="outline"
                      className="text-lg px-8 hover-lift"
                      onClick={handleLogout}
                    >
                      <LogOut className="mr-2 h-5 w-5" />
                      Sair
                    </Button>
                  </>
                ) : (
                  <>
                    <Button
                      asChild
                      size="lg"
                      className="text-lg px-8 shadow-primary hover-lift"
                    >
                      <Link to="/auth/adopter-signup">
                        <Heart className="mr-2 h-5 w-5" />
                        Sou Adotante
                      </Link>
                    </Button>
                    <Button
                      asChild
                      size="lg"
                      variant="outline"
                      className="text-lg px-8 hover-lift"
                    >
                      <Link to="/auth/institution-signup">
                        Sou Instituição
                      </Link>
                    </Button>
                  </>
                )}
              </div>
            </FadeIn>

            {/* Stats */}
            <FadeIn delay={0.5}>
              <div className="grid grid-cols-3 gap-6 pt-8 border-t">
                <div>
                  <div className="text-3xl font-bold text-primary">12.5k+</div>
                  <div className="text-sm text-muted-foreground">Pets Adotados</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-primary">850+</div>
                  <div className="text-sm text-muted-foreground">Instituições</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-primary">94%</div>
                  <div className="text-sm text-muted-foreground">Satisfação</div>
                </div>
              </div>
            </FadeIn>
          </div>

          {/* Right content - Image */}
          <FadeIn delay={0.6} direction="right">
            <div className="relative">
              <div className="relative rounded-3xl overflow-hidden shadow-2xl animate-float">
                <img
                  src={heroImage}
                  alt="Família feliz com cachorro adotado"
                  className="w-full h-[600px] object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-primary/40 via-transparent to-transparent" />
              </div>
              
              {/* Floating card */}
              <div className="absolute -bottom-6 -left-6 bg-card p-6 rounded-2xl shadow-xl border max-w-xs">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-full bg-success flex items-center justify-center">
                    <Heart className="h-6 w-6 text-success-foreground" />
                  </div>
                  <div>
                    <div className="font-semibold">Match Perfeito!</div>
                    <div className="text-sm text-muted-foreground">92% de compatibilidade</div>
                  </div>
                </div>
              </div>
            </div>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}
