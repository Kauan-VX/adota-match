import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { StatCard } from '@/components/ui/stat-card';
import { Shield, Users, Building2, PawPrint, TrendingUp, CheckCircle, AlertCircle } from 'lucide-react';
import { mockPets, mockInstitutions } from '@/lib/mock/seed';
import { Link } from 'react-router-dom';

export default function AdminDashboard() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container-custom py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="h-10 w-10 rounded-lg bg-primary flex items-center justify-center">
                <Shield className="h-6 w-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">Painel Administrativo</h1>
                <p className="text-sm text-muted-foreground">Gestão completa do sistema</p>
              </div>
            </div>
            <Button variant="outline" asChild>
              <Link to="/">Voltar</Link>
            </Button>
          </div>
        </div>
      </header>

      <div className="container-custom py-8">
        {/* Stats Overview */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Total de Usuários"
            value="1,234"
            icon={Users}
            description="Adotantes ativos"
            trend={{ value: '+12%', isPositive: true }}
          />
          <StatCard
            title="Instituições"
            value={mockInstitutions.length}
            icon={Building2}
            description="Cadastradas"
            trend={{ value: '+2', isPositive: true }}
          />
          <StatCard
            title="Pets Disponíveis"
            value={mockPets.length}
            icon={PawPrint}
            description="Para adoção"
          />
          <StatCard
            title="Adoções (Mês)"
            value="156"
            icon={TrendingUp}
            description="Total concluídas"
            trend={{ value: '+18%', isPositive: true }}
          />
        </div>

        <Tabs defaultValue="instituicoes" className="space-y-6">
          <TabsList>
            <TabsTrigger value="instituicoes">Instituições</TabsTrigger>
            <TabsTrigger value="usuarios">Usuários</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="moderacao">Moderação</TabsTrigger>
          </TabsList>

          {/* Instituições Tab */}
          <TabsContent value="instituicoes">
            <Card>
              <CardHeader>
                <CardTitle>Instituições Cadastradas</CardTitle>
                <CardDescription>Aprovar ou suspender organizações</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockInstitutions.map((inst) => (
                    <div
                      key={inst.id}
                      className="flex items-start justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-semibold text-lg">{inst.name}</h3>
                          <Badge variant="default">
                            <CheckCircle className="h-3 w-3 mr-1" />
                            Aprovada
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">{inst.description}</p>
                        <div className="flex flex-wrap gap-2 text-xs">
                          <Badge variant="outline">CNPJ: {inst.cnpj}</Badge>
                          <Badge variant="outline">{inst.city}</Badge>
                          <Badge variant="outline">{inst.email}</Badge>
                        </div>
                      </div>
                      <div className="flex flex-col gap-2">
                        <Button size="sm" variant="outline">Ver Detalhes</Button>
                        <Button size="sm" variant="destructive">Suspender</Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Usuários Tab */}
          <TabsContent value="usuarios">
            <Card>
              <CardHeader>
                <CardTitle>Gestão de Usuários</CardTitle>
                <CardDescription>Administre contas de adotantes</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12 text-muted-foreground">
                  <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Funcionalidade em desenvolvimento</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics">
            <div className="grid gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Métricas de Impacto Social</CardTitle>
                  <CardDescription>Acompanhe o impacto da plataforma</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-3 gap-6">
                    <div className="text-center p-6 bg-muted/50 rounded-lg">
                      <div className="text-4xl font-bold text-primary mb-2">12,543</div>
                      <div className="text-sm text-muted-foreground">Pets Adotados</div>
                      <div className="text-xs text-success mt-1">+2,154 este mês</div>
                    </div>
                    <div className="text-center p-6 bg-muted/50 rounded-lg">
                      <div className="text-4xl font-bold text-primary mb-2">94%</div>
                      <div className="text-sm text-muted-foreground">Taxa de Sucesso</div>
                      <div className="text-xs text-success mt-1">+3% vs. mês anterior</div>
                    </div>
                    <div className="text-center p-6 bg-muted/50 rounded-lg">
                      <div className="text-4xl font-bold text-primary mb-2">87%</div>
                      <div className="text-sm text-muted-foreground">Match Accuracy</div>
                      <div className="text-xs text-success mt-1">IA em evolução</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Relatórios</CardTitle>
                  <CardDescription>Exporte dados e métricas</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex gap-3">
                    <Button variant="outline">Exportar CSV</Button>
                    <Button variant="outline">Gerar Relatório PDF</Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Moderação Tab */}
          <TabsContent value="moderacao">
            <Card>
              <CardHeader>
                <CardTitle>Centro de Moderação</CardTitle>
                <CardDescription>Denúncias e conteúdo reportado</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12 text-muted-foreground">
                  <AlertCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Nenhuma denúncia pendente</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
