import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { Heart, ArrowRight } from 'lucide-react';
import { FadeIn } from '@/components/animations/FadeIn';

export function CallToAction() {
  return (
    <section className="section-padding">
      <div className="container-custom">
        <FadeIn>
          <div className="relative rounded-3xl overflow-hidden bg-gradient-primary p-12 md:p-16 lg:p-20">
            {/* Decorative elements */}
            <div className="absolute inset-0 opacity-10">
              <div className="absolute top-10 right-10 w-64 h-64 bg-white rounded-full blur-3xl" />
              <div className="absolute bottom-10 left-10 w-80 h-80 bg-white rounded-full blur-3xl" />
            </div>

            <div className="relative z-10 text-center">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-white/20 mb-6">
                <Heart className="h-10 w-10 text-white" />
              </div>

              <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
                Pronto para Encontrar seu Companheiro?
              </h2>
              
              <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
                Junte-se a milhares de pessoas que já encontraram seu match perfeito.
                Comece sua jornada agora!
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button
                  asChild
                  size="lg"
                  className="text-lg px-8 hover-lift bg-white text-primary hover:bg-white/90"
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
                  className="text-lg px-8 bg-white/10 border-white text-white hover:bg-white hover:text-primary hover-lift"
                >
                  <Link to="/auth/institution-signup">
                    Sou Instituição
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
