import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import { CompatibilityBadge } from '@/components/ui/compatibility-badge';
import { EmptyState } from '@/components/ui/empty-state';
import { Heart, MapPin, Calendar, Clock, TrendingUp, PawPrint } from 'lucide-react';
import { mockPets, mockApplications, mockAdopterProfile } from '@/lib/mock/seed';
import { calculateCompatibility } from '@/lib/utils/compatibility';
import { Link } from 'react-router-dom';

export default function AdopterDashboard() {
  const [favorites, setFavorites] = useState<string[]>([]);

  const matches = mockPets.map((pet) => ({
    pet,
    ...calculateCompatibility(pet, mockAdopterProfile),
  })).sort((a, b) => b.score - a.score);

  const toggleFavorite = (petId: string) => {
    setFavorites((prev) =>
      prev.includes(petId) ? prev.filter((id) => id !== petId) : [...prev, petId]
    );
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container-custom py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="h-10 w-10 rounded-lg bg-primary flex items-center justify-center">
                <Heart className="h-6 w-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">Adota Match</h1>
                <p className="text-sm text-muted-foreground">Bem-vindo, {mockAdopterProfile.name}</p>
              </div>
            </div>
            <Button variant="outline" asChild>
              <Link to="/">Voltar</Link>
            </Button>
          </div>
        </div>
      </header>

      <div className="container-custom py-8">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Sidebar */}
          <aside className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle>Meu Perfil</CardTitle>
                <CardDescription>Informações e estatísticas</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center gap-4">
                  <Avatar className="h-16 w-16">
                    <AvatarImage src="" />
                    <AvatarFallback className="text-lg bg-primary text-primary-foreground">
                      {mockAdopterProfile.name[0]}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="font-semibold">{mockAdopterProfile.name}</div>
                    <div className="text-sm text-muted-foreground">{mockAdopterProfile.email}</div>
                  </div>
                </div>

                <Separator />

                <div className="space-y-4">
                  <div className="flex items-center gap-3 text-sm">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span>{mockAdopterProfile.location}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span>{mockAdopterProfile.hoursAwayPerDay}h fora de casa/dia</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <TrendingUp className="h-4 w-4 text-muted-foreground" />
                    <span>{mockAdopterProfile.spaceM2}m² disponíveis</span>
                  </div>
                </div>

                <Separator />

                <div>
                  <h4 className="font-semibold mb-3">Preferências</h4>
                  <div className="space-y-2">
                    <div>
                      <div className="text-xs text-muted-foreground mb-1">Porte</div>
                      <div className="flex gap-2 flex-wrap">
                        {mockAdopterProfile.preferences.size.map((size) => (
                          <Badge key={size} variant="secondary" className="capitalize">
                            {size}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground mb-1">Energia</div>
                      <div className="flex gap-2 flex-wrap">
                        {mockAdopterProfile.preferences.energy.map((energy) => (
                          <Badge key={energy} variant="secondary" className="capitalize">
                            {energy}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <Button className="w-full" variant="outline">
                  Editar Perfil
                </Button>
              </CardContent>
            </Card>
          </aside>

          {/* Main content */}
          <main className="lg:col-span-2 space-y-6">
            {/* Applications Status */}
            <Card>
              <CardHeader>
                <CardTitle>Minhas Candidaturas</CardTitle>
                <CardDescription>Acompanhe o status das suas solicitações</CardDescription>
              </CardHeader>
              <CardContent>
                {mockApplications.length > 0 ? (
                  <div className="space-y-4">
                    {mockApplications.map((app) => (
                      <div
                        key={app.id}
                        className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                      >
                        <div className="flex items-center gap-4">
                          <Avatar className="h-12 w-12">
                            <AvatarImage src={app.pet.photos[0]} />
                            <AvatarFallback>
                              <PawPrint className="h-6 w-6" />
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="font-semibold">{app.pet.name}</div>
                            <div className="text-sm text-muted-foreground">
                              {app.pet.institutionName}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <CompatibilityBadge score={app.compatibility} />
                          <Badge
                            variant={
                              app.status === 'aprovado'
                                ? 'default'
                                : app.status === 'recusado'
                                ? 'destructive'
                                : 'secondary'
                            }
                            className="capitalize"
                          >
                            {app.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <EmptyState
                    icon={PawPrint}
                    title="Nenhuma candidatura ainda"
                    description="Comece a se candidatar aos pets compatíveis com você"
                  />
                )}
              </CardContent>
            </Card>

            {/* Matches */}
            <Card>
              <CardHeader>
                <CardTitle>Pets Compatíveis</CardTitle>
                <CardDescription>
                  Pets que combinam com seu perfil ordenados por compatibilidade
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid sm:grid-cols-2 gap-4">
                  {matches.slice(0, 4).map(({ pet, score, factors }) => (
                    <Card key={pet.id} className="hover-lift overflow-hidden">
                      <div className="relative h-48">
                        <img
                          src={pet.photos[0]}
                          alt={pet.name}
                          className="w-full h-full object-cover"
                        />
                        <button
                          onClick={() => toggleFavorite(pet.id)}
                          className="absolute top-3 right-3 p-2 rounded-full bg-white/90 hover:bg-white transition-colors"
                          aria-label="Adicionar aos favoritos"
                        >
                          <Heart
                            className={`h-5 w-5 ${
                              favorites.includes(pet.id)
                                ? 'fill-destructive text-destructive'
                                : 'text-muted-foreground'
                            }`}
                          />
                        </button>
                        <div className="absolute top-3 left-3">
                          <CompatibilityBadge score={score} />
                        </div>
                      </div>
                      <CardContent className="pt-4">
                        <h3 className="font-semibold text-lg mb-1">{pet.name}</h3>
                        <p className="text-sm text-muted-foreground mb-3">
                          {pet.age} {pet.age === 1 ? 'ano' : 'anos'} • {pet.breed || 'SRD'}
                        </p>
                        
                        <div className="space-y-2 mb-4">
                          <div className="flex justify-between text-xs">
                            <span>Espaço</span>
                            <span>{Math.round(factors.space)}%</span>
                          </div>
                          <Progress value={factors.space} className="h-1" />
                          
                          <div className="flex justify-between text-xs">
                            <span>Energia</span>
                            <span>{Math.round(factors.energy)}%</span>
                          </div>
                          <Progress value={factors.energy} className="h-1" />
                        </div>

                        <Button className="w-full" size="sm">
                          Candidatar-se
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </main>
        </div>
      </div>
    </div>
  );
}
