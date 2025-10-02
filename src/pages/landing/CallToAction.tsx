import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { Heart, ArrowRight } from 'lucide-react';
import { FadeIn } from '@/components/animations/FadeIn';

export function CallToAction() {
  return (
    <section className="section-padding bg-gradient-to-br from-primary/5 via-background to-primary/10">
      <div className="container-custom">
        <FadeIn>
          <div className="relative rounded-3xl overflow-hidden shadow-2xl">
            {/* Gradient background with animated overlay */}
            <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary/90 to-secondary" />
            
            {/* Animated gradient overlay */}
            <div className="absolute inset-0 opacity-30">
              <div className="absolute top-0 right-0 w-96 h-96 bg-white rounded-full blur-3xl animate-pulse" />
              <div className="absolute bottom-0 left-0 w-80 h-80 bg-secondary/50 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-white/20 rounded-full blur-2xl" />
            </div>

            {/* Content */}
            <div className="relative z-10 p-12 md:p-16 lg:p-20 text-center">
              {/* Icon with glow effect */}
              <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-white/20 backdrop-blur-sm mb-8 shadow-lg ring-4 ring-white/30">
                <Heart className="h-12 w-12 text-white fill-white/20 animate-pulse" />
              </div>

              {/* Heading with gradient text effect */}
              <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
                Pronto para Encontrar seu
                <span className="block bg-gradient-to-r from-white via-secondary/20 to-white bg-clip-text text-transparent animate-pulse">
                  Companheiro Perfeito?
                </span>
              </h2>
              
              <p className="text-xl md:text-2xl text-white/95 mb-10 max-w-3xl mx-auto font-light leading-relaxed">
                Junte-se a <strong className="font-semibold">12.500+ pessoas</strong> que já encontraram seu match perfeito.
                <span className="block mt-2">Comece sua jornada hoje mesmo! 🐾</span>
              </p>

              {/* Stats */}
              <div className="flex flex-wrap justify-center gap-8 mb-10">
                <div className="text-white/90">
                  <div className="text-3xl font-bold">94%</div>
                  <div className="text-sm opacity-90">Taxa de Sucesso</div>
                </div>
                <div className="text-white/90">
                  <div className="text-3xl font-bold">850+</div>
                  <div className="text-sm opacity-90">Instituições</div>
                </div>
                <div className="text-white/90">
                  <div className="text-3xl font-bold">24h</div>
                  <div className="text-sm opacity-90">Resposta Média</div>
                </div>
              </div>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button
                  asChild
                  size="lg"
                  className="text-lg px-10 py-7 bg-white text-primary hover:bg-white/90 hover:scale-105 transition-all duration-300 shadow-2xl hover:shadow-white/20 font-semibold"
                >
                  <Link to="/auth/adopter-signup">
                    Começar Agora
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
                
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="text-lg px-10 py-7 bg-white/10 backdrop-blur-sm border-2 border-white text-white hover:bg-white hover:text-primary hover:scale-105 transition-all duration-300 shadow-xl font-semibold"
                >
                  <Link to="/auth/institution-signup">
                    Sou Instituição
                  </Link>
                </Button>
              </div>

              {/* Trust badge */}
              <div className="mt-10 inline-flex items-center gap-2 text-white/80 text-sm bg-white/10 backdrop-blur-sm px-6 py-3 rounded-full">
                <svg className="w-5 h-5 text-secondary" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                Cadastro 100% Gratuito e Seguro
              </div>
            </div>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
