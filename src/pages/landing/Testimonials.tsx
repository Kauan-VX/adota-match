import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Star } from 'lucide-react';
import { FadeIn } from '@/components/animations/FadeIn';

const testimonials = [
  {
    name: 'Ana Costa',
    role: 'Adotante',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200',
    rating: 5,
    text: 'Encontrei a Luna através do Adota Match e foi amor à primeira vista! O sistema acertou em cheio na compatibilidade. Ela se adaptou perfeitamente à nossa rotina.',
  },
  {
    name: 'Carlos Mendes',
    role: 'Adotante',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200',
    rating: 5,
    text: 'Como moro em apartamento, tinha receio de adotar. O sistema me ajudou a encontrar um pet perfeito para o meu espaço e estilo de vida. Recomendo!',
  },
  {
    name: 'Mariana Silva',
    role: 'Instituto Patinhas Felizes',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200',
    rating: 5,
    text: 'Como instituição, o Adota Match revolucionou nosso processo. As adoções são mais assertivas e temos menos devoluções. A taxa de sucesso aumentou 90%!',
  },
];

export function Testimonials() {
  return (
    <section className="section-padding bg-muted/30">
      <div className="container-custom">
        <FadeIn>
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Histórias de <span className="text-primary">Sucesso</span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Veja o que quem já usou o Adota Match tem a dizer
            </p>
          </div>
        </FadeIn>

        <div className="grid md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <FadeIn key={testimonial.name} delay={0.1 * (index + 1)}>
              <Card className="hover-lift h-full">
                <CardContent className="pt-6">
                  {/* Stars */}
                  <div className="flex gap-1 mb-4">
                    {Array.from({ length: testimonial.rating }).map((_, i) => (
                      <Star key={i} className="h-5 w-5 fill-warning text-warning" />
                    ))}
                  </div>

                  {/* Testimonial text */}
                  <p className="text-muted-foreground mb-6 leading-relaxed">
                    "{testimonial.text}"
                  </p>

                  {/* Author */}
                  <div className="flex items-center gap-4 pt-4 border-t">
                    <Avatar className="h-12 w-12">
                      <AvatarImage src={testimonial.avatar} alt={testimonial.name} />
                      <AvatarFallback>{testimonial.name[0]}</AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="font-semibold">{testimonial.name}</div>
                      <div className="text-sm text-muted-foreground">{testimonial.role}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
