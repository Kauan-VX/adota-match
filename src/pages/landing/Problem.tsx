import { Card, CardContent } from '@/components/ui/card';
import { AlertCircle, X, TrendingDown } from 'lucide-react';
import { FadeIn } from '@/components/animations/FadeIn';

const problems = [
  {
    icon: AlertCircle,
    title: '30 Milhões de Pets Abandonados',
    description: 'No Brasil, milhões de animais vivem nas ruas sem lar ou cuidados adequados.',
  },
  {
    icon: X,
    title: '70% de Incompatibilidade',
    description: 'A maioria das adoções falha por falta de compatibilidade entre pet e adotante.',
  },
  {
    icon: TrendingDown,
    title: 'Falta de Conexão Real',
    description: 'Sistemas tradicionais não consideram perfil, rotina e necessidades reais.',
  },
];

export function Problem() {
  return (
    <section className="section-padding bg-muted/30">
      <div className="container-custom">
        <FadeIn>
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              O Problema que <span className="text-primary">Queremos Resolver</span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Milhares de pets abandonados e adoções que não dão certo. É hora de mudar isso.
            </p>
          </div>
        </FadeIn>

        <div className="grid md:grid-cols-3 gap-8">
          {problems.map((problem, index) => (
            <FadeIn key={problem.title} delay={0.1 * (index + 1)}>
              <Card className="hover-lift h-full border-destructive/20">
                <CardContent className="pt-6">
                  <div className="mb-4">
                    <div className="inline-flex p-4 rounded-xl bg-destructive/10">
                      <problem.icon className="h-8 w-8 text-destructive" />
                    </div>
                  </div>
                  <h3 className="text-xl font-semibold mb-3">{problem.title}</h3>
                  <p className="text-muted-foreground">{problem.description}</p>
                </CardContent>
              </Card>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
