import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { StatCard } from '@/components/ui/stat-card';
import { CompatibilityBadge } from '@/components/ui/compatibility-badge';
import { Building2, PawPrint, Users, TrendingUp, Plus, CheckCircle, XCircle } from 'lucide-react';
import { mockPets, mockApplications, mockInstitutions } from '@/lib/mock/seed';
import { Link } from 'react-router-dom';

export default function InstitutionDashboard() {
  const institution = mockInstitutions[0];
  const institutionPets = mockPets.filter(p => p.institutionId === institution.id);
  const applications = mockApplications;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container-custom py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="h-10 w-10 rounded-lg bg-primary flex items-center justify-center">
                <Building2 className="h-6 w-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">Painel da Instituição</h1>
                <p className="text-sm text-muted-foreground">{institution.name}</p>
              </div>
            </div>
            <Button variant="outline" asChild>
              <Link to="/">Voltar</Link>
            </Button>
          </div>
        </div>
      </header>

      <div className="container-custom py-8">
        {/* Stats */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Pets Cadastrados"
            value={institutionPets.length}
            icon={PawPrint}
            description="Total de animais"
          />
          <StatCard
            title="Candidaturas"
            value={applications.length}
            icon={Users}
            description="Aguardando análise"
            trend={{ value: '+3', isPositive: true }}
          />
          <StatCard
            title="Aprovados"
            value="1"
            icon={CheckCircle}
            description="Este mês"
          />
          <StatCard
            title="Taxa de Sucesso"
            value="85%"
            icon={TrendingUp}
            description="Adoções bem-sucedidas"
            trend={{ value: '+5%', isPositive: true }}
          />
        </div>

        <Tabs defaultValue="candidaturas" className="space-y-6">
          <TabsList>
            <TabsTrigger value="candidaturas">Candidaturas</TabsTrigger>
            <TabsTrigger value="pets">Meus Pets</TabsTrigger>
            <TabsTrigger value="perfil">Perfil</TabsTrigger>
          </TabsList>

          {/* Candidaturas Tab */}
          <TabsContent value="candidaturas">
            <Card>
              <CardHeader>
                <CardTitle>Candidaturas Recebidas</CardTitle>
                <CardDescription>Analise e responda às solicitações de adoção</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {applications.map((app) => (
                    <div
                      key={app.id}
                      className="flex items-start gap-4 p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <Avatar className="h-16 w-16">
                        <AvatarImage src="" />
                        <AvatarFallback className="bg-primary text-primary-foreground text-lg">
                          {app.adopter.name[0]}
                        </AvatarFallback>
                      </Avatar>

                      <div className="flex-1 space-y-2">
                        <div className="flex items-start justify-between">
                          <div>
                            <h3 className="font-semibold text-lg">{app.adopter.name}</h3>
                            <p className="text-sm text-muted-foreground">
                              Interesse em: <span className="font-medium">{app.pet.name}</span>
                            </p>
                          </div>
                          <CompatibilityBadge score={app.compatibility} showLabel />
                        </div>

                        <p className="text-sm">{app.message}</p>

                        <div className="flex flex-wrap gap-2 text-xs">
                          <Badge variant="outline">{app.adopter.homeType}</Badge>
                          <Badge variant="outline">{app.adopter.spaceM2}m²</Badge>
                          <Badge variant="outline">{app.adopter.hoursAwayPerDay}h/dia fora</Badge>
                          <Badge variant="outline">R$ {app.adopter.budget}/mês</Badge>
                        </div>

                        <div className="flex gap-2 pt-2">
                          <Button size="sm" className="gap-2">
                            <CheckCircle className="h-4 w-4" />
                            Aprovar
                          </Button>
                          <Button size="sm" variant="outline" className="gap-2">
                            Solicitar Mais Info
                          </Button>
                          <Button size="sm" variant="destructive" className="gap-2">
                            <XCircle className="h-4 w-4" />
                            Recusar
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Pets Tab */}
          <TabsContent value="pets">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Meus Pets</CardTitle>
                    <CardDescription>Gerencie os animais disponíveis para adoção</CardDescription>
                  </div>
                  <Button className="gap-2">
                    <Plus className="h-4 w-4" />
                    Adicionar Pet
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {institutionPets.map((pet) => (
                    <Card key={pet.id} className="hover-lift">
                      <div className="relative h-48">
                        <img
                          src={pet.photos[0]}
                          alt={pet.name}
                          className="w-full h-full object-cover rounded-t-lg"
                        />
                      </div>
                      <CardContent className="pt-4">
                        <h3 className="font-semibold text-lg mb-1">{pet.name}</h3>
                        <p className="text-sm text-muted-foreground mb-3">
                          {pet.age} {pet.age === 1 ? 'ano' : 'anos'} • {pet.breed || 'SRD'}
                        </p>
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline" className="flex-1">
                            Editar
                          </Button>
                          <Button size="sm" variant="outline" className="flex-1">
                            Candidatos
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Perfil Tab */}
          <TabsContent value="perfil">
            <Card>
              <CardHeader>
                <CardTitle>Informações da Instituição</CardTitle>
                <CardDescription>Dados cadastrais e políticas</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Nome</label>
                    <p className="text-muted-foreground">{institution.name}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium">CNPJ</label>
                    <p className="text-muted-foreground">{institution.cnpj}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Email</label>
                    <p className="text-muted-foreground">{institution.email}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Telefone</label>
                    <p className="text-muted-foreground">{institution.phone}</p>
                  </div>
                  <div className="md:col-span-2">
                    <label className="text-sm font-medium">Endereço</label>
                    <p className="text-muted-foreground">{institution.address} - {institution.city}</p>
                  </div>
                  <div className="md:col-span-2">
                    <label className="text-sm font-medium">Descrição</label>
                    <p className="text-muted-foreground">{institution.description}</p>
                  </div>
                  <div className="md:col-span-2">
                    <label className="text-sm font-medium">Políticas de Adoção</label>
                    <p className="text-muted-foreground">{institution.policies}</p>
                  </div>
                </div>
                <Button variant="outline">Editar Informações</Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
