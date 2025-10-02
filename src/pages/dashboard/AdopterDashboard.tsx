import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import { CompatibilityBadge } from '@/components/ui/compatibility-badge';
import { EmptyState } from '@/components/ui/empty-state';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Slider } from '@/components/ui/slider';
import { Heart, MapPin, Calendar, Clock, TrendingUp, PawPrint, Filter } from 'lucide-react';
import { mockPets, mockApplications, mockAdopterProfile } from '@/lib/mock/seed';
import { calculateCompatibility } from '@/lib/utils/compatibility';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';

export default function AdopterDashboard() {
  const [favorites, setFavorites] = useState<string[]>([]);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [filters, setFilters] = useState({
    city: '',
    breed: '',
    minAge: 0,
    maxAge: 20,
    size: [] as string[],
    energy: [] as string[],
  });

  const matches = mockPets
    .filter((pet) => {
      if (filters.city && !pet.city.toLowerCase().includes(filters.city.toLowerCase())) return false;
      if (filters.breed && pet.breed && !pet.breed.toLowerCase().includes(filters.breed.toLowerCase())) return false;
      if (pet.age < filters.minAge || pet.age > filters.maxAge) return false;
      if (filters.size.length > 0 && !filters.size.includes(pet.size)) return false;
      if (filters.energy.length > 0 && !filters.energy.includes(pet.energy)) return false;
      return true;
    })
    .map((pet) => ({
      pet,
      ...calculateCompatibility(pet, mockAdopterProfile),
    }))
    .sort((a, b) => b.score - a.score);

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

                <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
                  <DialogTrigger asChild>
                    <Button className="w-full" variant="outline">
                      Editar Perfil
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>Editar Perfil</DialogTitle>
                      <DialogDescription>
                        Atualize suas informações e preferências para melhorar seus matches
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-6 py-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="name">Nome</Label>
                          <Input id="name" defaultValue={mockAdopterProfile.name} />
                        </div>
                        <div>
                          <Label htmlFor="email">Email</Label>
                          <Input id="email" type="email" defaultValue={mockAdopterProfile.email} />
                        </div>
                        <div>
                          <Label htmlFor="phone">Telefone</Label>
                          <Input id="phone" defaultValue={mockAdopterProfile.phone} />
                        </div>
                        <div>
                          <Label htmlFor="location">Localização</Label>
                          <Input id="location" defaultValue={mockAdopterProfile.location} />
                        </div>
                      </div>

                      <Separator />

                      <div className="space-y-4">
                        <h4 className="font-semibold">Moradia</h4>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="homeType">Tipo de Moradia</Label>
                            <Select defaultValue={mockAdopterProfile.homeType}>
                              <SelectTrigger id="homeType">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="apartamento">Apartamento</SelectItem>
                                <SelectItem value="casa">Casa</SelectItem>
                                <SelectItem value="sitio">Sítio</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <Label htmlFor="spaceM2">Espaço (m²)</Label>
                            <Input id="spaceM2" type="number" defaultValue={mockAdopterProfile.spaceM2} />
                          </div>
                        </div>
                      </div>

                      <div>
                        <Label htmlFor="hoursAwayPerDay">Horas fora de casa por dia</Label>
                        <Input id="hoursAwayPerDay" type="number" min="0" max="24" defaultValue={mockAdopterProfile.hoursAwayPerDay} />
                      </div>

                      <div>
                        <Label htmlFor="budget">Orçamento mensal (R$)</Label>
                        <Input id="budget" type="number" defaultValue={mockAdopterProfile.budget} />
                      </div>

                      <div className="flex gap-6">
                        <div className="flex items-center space-x-2">
                          <Checkbox id="hasKids" defaultChecked={mockAdopterProfile.hasKids} />
                          <Label htmlFor="hasKids">Tem crianças</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Checkbox id="hasElderly" defaultChecked={mockAdopterProfile.hasElderly} />
                          <Label htmlFor="hasElderly">Tem idosos</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Checkbox id="allergies" defaultChecked={mockAdopterProfile.allergies} />
                          <Label htmlFor="allergies">Alergias</Label>
                        </div>
                      </div>

                      <Button 
                        className="w-full" 
                        onClick={() => {
                          toast.success('Perfil atualizado com sucesso!');
                          setEditDialogOpen(false);
                        }}
                      >
                        Salvar Alterações
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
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
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle>Pets Compatíveis</CardTitle>
                    <CardDescription>
                      Pets que combinam com seu perfil ordenados por compatibilidade
                    </CardDescription>
                  </div>
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm" className="gap-2">
                        <Filter className="h-4 w-4" />
                        Filtros
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-md">
                      <DialogHeader>
                        <DialogTitle>Filtrar Pets</DialogTitle>
                        <DialogDescription>
                          Refine sua busca por características específicas
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-6 py-4">
                        <div>
                          <Label htmlFor="filter-city">Cidade</Label>
                          <Input
                            id="filter-city"
                            placeholder="Ex: São Paulo"
                            value={filters.city}
                            onChange={(e) => setFilters({ ...filters, city: e.target.value })}
                          />
                        </div>

                        <div>
                          <Label htmlFor="filter-breed">Raça</Label>
                          <Input
                            id="filter-breed"
                            placeholder="Ex: Labrador"
                            value={filters.breed}
                            onChange={(e) => setFilters({ ...filters, breed: e.target.value })}
                          />
                        </div>

                        <div>
                          <Label>Idade (anos): {filters.minAge} - {filters.maxAge}</Label>
                          <div className="pt-2 space-y-2">
                            <div className="flex gap-4">
                              <Input
                                type="number"
                                min="0"
                                max="20"
                                value={filters.minAge}
                                onChange={(e) => setFilters({ ...filters, minAge: Number(e.target.value) })}
                                className="w-20"
                              />
                              <span className="text-muted-foreground">até</span>
                              <Input
                                type="number"
                                min="0"
                                max="20"
                                value={filters.maxAge}
                                onChange={(e) => setFilters({ ...filters, maxAge: Number(e.target.value) })}
                                className="w-20"
                              />
                            </div>
                          </div>
                        </div>

                        <div>
                          <Label className="mb-3 block">Porte</Label>
                          <div className="space-y-2">
                            {['pequeno', 'medio', 'grande'].map((size) => (
                              <div key={size} className="flex items-center space-x-2">
                                <Checkbox
                                  id={`size-${size}`}
                                  checked={filters.size.includes(size)}
                                  onCheckedChange={(checked) => {
                                    if (checked) {
                                      setFilters({ ...filters, size: [...filters.size, size] });
                                    } else {
                                      setFilters({ ...filters, size: filters.size.filter(s => s !== size) });
                                    }
                                  }}
                                />
                                <Label htmlFor={`size-${size}`} className="capitalize cursor-pointer">
                                  {size}
                                </Label>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div>
                          <Label className="mb-3 block">Energia</Label>
                          <div className="space-y-2">
                            {['baixa', 'media', 'alta'].map((energy) => (
                              <div key={energy} className="flex items-center space-x-2">
                                <Checkbox
                                  id={`energy-${energy}`}
                                  checked={filters.energy.includes(energy)}
                                  onCheckedChange={(checked) => {
                                    if (checked) {
                                      setFilters({ ...filters, energy: [...filters.energy, energy] });
                                    } else {
                                      setFilters({ ...filters, energy: filters.energy.filter(e => e !== energy) });
                                    }
                                  }}
                                />
                                <Label htmlFor={`energy-${energy}`} className="capitalize cursor-pointer">
                                  {energy}
                                </Label>
                              </div>
                            ))}
                          </div>
                        </div>

                        <Button
                          variant="outline"
                          className="w-full"
                          onClick={() => setFilters({
                            city: '',
                            breed: '',
                            minAge: 0,
                            maxAge: 20,
                            size: [],
                            energy: [],
                          })}
                        >
                          Limpar Filtros
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                {matches.length === 0 ? (
                  <EmptyState
                    icon={PawPrint}
                    title="Nenhum pet encontrado"
                    description="Tente ajustar os filtros para ver mais resultados"
                  />
                ) : (
                  <div className="grid sm:grid-cols-2 gap-4">
                  {matches.slice(0, 6).map(({ pet, score, factors }) => (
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

                        <Button 
                          className="w-full" 
                          size="sm"
                          onClick={() => toast.success(`Candidatura enviada para ${pet.name}!`)}
                        >
                          Candidatar-se
                        </Button>
                      </CardContent>
                    </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </main>
        </div>
      </div>
    </div>
  );
}
