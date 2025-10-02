import { Card, CardContent } from '@/components/ui/card';
import { UserCircle, Search, Heart, Sparkles } from 'lucide-react';
import { FadeIn } from '@/components/animations/FadeIn';

const steps = [
  {
    icon: UserCircle,
    number: '01',
    title: 'Complete seu Perfil',
    description: 'Conte sobre sua rotina, casa, família e preferências. Nossa IA aprende sobre você.',
  },
  {
    icon: Search,
    number: '02',
    title: 'IA Analisa Compatibilidade',
    description: 'Algoritmo inteligente compara 50+ fatores entre você e os pets disponíveis.',
  },
  {
    icon: Heart,
    number: '03',
    title: 'Encontre seu Match Perfeito',
    description: 'Veja pets compatíveis com você, com percentual de match e detalhes completos.',
  },
];

export function HowItWorks() {
  return (
    <section className="section-padding relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-br from-primary/5 to-secondary/10 rounded-full blur-3xl -z-10" />

      <div className="container-custom">
        <FadeIn>
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary font-medium mb-4">
              <Sparkles className="h-5 w-5" />
              Como Funciona
            </div>
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Tecnologia de <span className="text-primary">IA</span> para Adoções
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Nosso sistema analisa dezenas de fatores para encontrar o match perfeito
            </p>
          </div>
        </FadeIn>

        <div className="grid md:grid-cols-3 gap-8 relative">
          {/* Connection lines */}
          <div className="hidden md:block absolute top-1/3 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-primary/30 to-transparent" />

          {steps.map((step, index) => (
            <FadeIn key={step.title} delay={0.1 * (index + 1)} direction="up">
              <Card className="hover-lift relative z-10 bg-card/50 backdrop-blur-sm border-2">
                <CardContent className="pt-6 text-center">
                  {/* Number */}
                  <div className="text-6xl font-bold text-primary/20 mb-4">
                    {step.number}
                  </div>

                  {/* Icon */}
                  <div className="mb-6 inline-flex">
                    <div className="p-5 rounded-2xl bg-gradient-primary">
                      <step.icon className="h-10 w-10 text-primary-foreground" />
                    </div>
                  </div>

                  <h3 className="text-2xl font-semibold mb-4">{step.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {step.description}
                  </p>
                </CardContent>
              </Card>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
