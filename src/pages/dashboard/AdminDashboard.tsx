import { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { StatCard } from '@/components/ui/stat-card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Shield, Users, Building2, PawPrint, TrendingUp, CheckCircle, 
  AlertCircle, Search, ArrowUpDown, Trash2, Eye, Calendar,
  Phone, Mail, FileText, MapPin, Award, TrendingDown
} from 'lucide-react';
import { mockPets, mockInstitutions, mockUsers, mockInstitutionStats } from '@/lib/mock/seed';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

type SortField = 'name' | 'email' | 'createdAt' | 'applicationsInProgress' | 'adoptedPets' | 'totalPets' | 'petsInValidation' | 'completedAdoptions';
type SortOrder = 'asc' | 'desc';

export default function AdminDashboard() {
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [selectedInstitution, setSelectedInstitution] = useState<any>(null);
  const [userSearch, setUserSearch] = useState('');
  const [institutionSearch, setInstitutionSearch] = useState('');
  const [userSort, setUserSort] = useState<{ field: SortField; order: SortOrder }>({ 
    field: 'createdAt', 
    order: 'desc' 
  });
  const [institutionSort, setInstitutionSort] = useState<{ field: SortField; order: SortOrder }>({ 
    field: 'createdAt', 
    order: 'desc' 
  });

  // Analytics mock data
  const adoptionTrendData = [
    { month: 'Jan', adocoes: 45, aplicacoes: 120 },
    { month: 'Fev', adocoes: 52, aplicacoes: 145 },
    { month: 'Mar', adocoes: 61, aplicacoes: 168 },
    { month: 'Abr', adocoes: 58, aplicacoes: 152 },
    { month: 'Mai', adocoes: 67, aplicacoes: 178 },
    { month: 'Jun', adocoes: 73, aplicacoes: 195 },
  ];

  const petSizeDistribution = [
    { name: 'Pequeno', value: 35 },
    { name: 'Médio', value: 45 },
    { name: 'Grande', value: 20 },
  ];

  const institutionPerformance = mockInstitutions.map((inst, idx) => ({
    name: inst.name.split(' ')[0],
    adocoes: mockInstitutionStats[idx]?.completedAdoptions || 0,
    pets: mockInstitutionStats[idx]?.totalPets || 0,
  }));

  const COLORS = ['hsl(var(--primary))', 'hsl(var(--secondary))', 'hsl(var(--accent))'];

  const handleSort = (field: SortField, type: 'user' | 'institution') => {
    if (type === 'user') {
      setUserSort(prev => ({
        field,
        order: prev.field === field && prev.order === 'asc' ? 'desc' : 'asc'
      }));
    } else {
      setInstitutionSort(prev => ({
        field,
        order: prev.field === field && prev.order === 'asc' ? 'desc' : 'asc'
      }));
    }
  };

  const filteredUsers = useMemo(() => {
    let filtered = mockUsers.filter(user =>
      user.name.toLowerCase().includes(userSearch.toLowerCase()) ||
      user.email.toLowerCase().includes(userSearch.toLowerCase())
    );

    filtered.sort((a, b) => {
      const aVal = a[userSort.field as keyof typeof a];
      const bVal = b[userSort.field as keyof typeof b];
      
      if (typeof aVal === 'string' && typeof bVal === 'string') {
        return userSort.order === 'asc' 
          ? aVal.localeCompare(bVal)
          : bVal.localeCompare(aVal);
      }
      
      return userSort.order === 'asc' 
        ? (aVal as number) - (bVal as number)
        : (bVal as number) - (aVal as number);
    });

    return filtered;
  }, [userSearch, userSort]);

  const institutionsWithStats = useMemo(() => {
    return mockInstitutions.map(inst => ({
      ...inst,
      ...(mockInstitutionStats.find(s => s.institutionId === inst.id) || {
        totalPets: 0,
        petsInValidation: 0,
        completedAdoptions: 0,
      })
    }));
  }, []);

  const filteredInstitutions = useMemo(() => {
    let filtered = institutionsWithStats.filter(inst =>
      inst.name.toLowerCase().includes(institutionSearch.toLowerCase()) ||
      inst.email.toLowerCase().includes(institutionSearch.toLowerCase()) ||
      inst.cnpj.includes(institutionSearch)
    );

    filtered.sort((a, b) => {
      const aVal = a[institutionSort.field as keyof typeof a];
      const bVal = b[institutionSort.field as keyof typeof b];
      
      if (typeof aVal === 'string' && typeof bVal === 'string') {
        return institutionSort.order === 'asc' 
          ? aVal.localeCompare(bVal)
          : bVal.localeCompare(aVal);
      }
      
      return institutionSort.order === 'asc' 
        ? (aVal as number) - (bVal as number)
        : (bVal as number) - (aVal as number);
    });

    return filtered;
  }, [institutionSearch, institutionSort, institutionsWithStats]);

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
            value={mockUsers.length}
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
            value="73"
            icon={TrendingUp}
            description="Total concluídas"
            trend={{ value: '+18%', isPositive: true }}
          />
        </div>

        <Tabs defaultValue="usuarios" className="space-y-6">
          <TabsList>
            <TabsTrigger value="usuarios">Usuários</TabsTrigger>
            <TabsTrigger value="instituicoes">Instituições</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="moderacao">Moderação</TabsTrigger>
          </TabsList>

          {/* Usuários Tab */}
          <TabsContent value="usuarios">
            <Card>
              <CardHeader>
                <CardTitle>Gestão de Usuários</CardTitle>
                <CardDescription>Administre contas de adotantes</CardDescription>
                <div className="flex items-center gap-4 mt-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Buscar por nome ou email..."
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[600px]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Foto</TableHead>
                        <TableHead>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => handleSort('name', 'user')}
                            className="flex items-center gap-2"
                          >
                            Nome <ArrowUpDown className="h-4 w-4" />
                          </Button>
                        </TableHead>
                        <TableHead>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => handleSort('email', 'user')}
                            className="flex items-center gap-2"
                          >
                            Email <ArrowUpDown className="h-4 w-4" />
                          </Button>
                        </TableHead>
                        <TableHead>Telefone</TableHead>
                        <TableHead>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => handleSort('createdAt', 'user')}
                            className="flex items-center gap-2"
                          >
                            Cadastro <ArrowUpDown className="h-4 w-4" />
                          </Button>
                        </TableHead>
                        <TableHead>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => handleSort('applicationsInProgress', 'user')}
                            className="flex items-center gap-2"
                          >
                            Em Análise <ArrowUpDown className="h-4 w-4" />
                          </Button>
                        </TableHead>
                        <TableHead>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => handleSort('adoptedPets', 'user')}
                            className="flex items-center gap-2"
                          >
                            Adotados <ArrowUpDown className="h-4 w-4" />
                          </Button>
                        </TableHead>
                        <TableHead>Ações</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredUsers.map((user) => (
                        <TableRow key={user.id}>
                          <TableCell>
                            <Avatar>
                              <AvatarImage src={user.avatar} />
                              <AvatarFallback>
                                {user.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                          </TableCell>
                          <TableCell className="font-medium">{user.name}</TableCell>
                          <TableCell className="text-muted-foreground">{user.email}</TableCell>
                          <TableCell>{user.phone}</TableCell>
                          <TableCell>
                            {format(new Date(user.createdAt), "dd/MM/yyyy", { locale: ptBR })}
                          </TableCell>
                          <TableCell>
                            <Badge variant={user.applicationsInProgress > 0 ? 'default' : 'secondary'}>
                              {user.applicationsInProgress}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant={user.adoptedPets > 0 ? 'default' : 'outline'}>
                              {user.adoptedPets}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => setSelectedUser(user)}
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                              <Button size="sm" variant="destructive">
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Instituições Tab */}
          <TabsContent value="instituicoes">
            <Card>
              <CardHeader>
                <CardTitle>Instituições Cadastradas</CardTitle>
                <CardDescription>Gerencie organizações parceiras</CardDescription>
                <div className="flex items-center gap-4 mt-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Buscar por nome, email ou CNPJ..."
                      value={institutionSearch}
                      onChange={(e) => setInstitutionSearch(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[600px]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Foto</TableHead>
                        <TableHead>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => handleSort('name', 'institution')}
                            className="flex items-center gap-2"
                          >
                            Nome <ArrowUpDown className="h-4 w-4" />
                          </Button>
                        </TableHead>
                        <TableHead>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => handleSort('email', 'institution')}
                            className="flex items-center gap-2"
                          >
                            Email <ArrowUpDown className="h-4 w-4" />
                          </Button>
                        </TableHead>
                        <TableHead>Telefone</TableHead>
                        <TableHead>CNPJ</TableHead>
                        <TableHead>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => handleSort('totalPets', 'institution')}
                            className="flex items-center gap-2"
                          >
                            Total Pets <ArrowUpDown className="h-4 w-4" />
                          </Button>
                        </TableHead>
                        <TableHead>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => handleSort('petsInValidation', 'institution')}
                            className="flex items-center gap-2"
                          >
                            Em Validação <ArrowUpDown className="h-4 w-4" />
                          </Button>
                        </TableHead>
                        <TableHead>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => handleSort('completedAdoptions', 'institution')}
                            className="flex items-center gap-2"
                          >
                            Concluídos <ArrowUpDown className="h-4 w-4" />
                          </Button>
                        </TableHead>
                        <TableHead>Ações</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredInstitutions.map((inst) => (
                        <TableRow key={inst.id}>
                          <TableCell>
                            <Avatar>
                              <AvatarImage src={inst.avatar} />
                              <AvatarFallback>
                                {inst.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                          </TableCell>
                          <TableCell className="font-medium">{inst.name}</TableCell>
                          <TableCell className="text-muted-foreground">{inst.email}</TableCell>
                          <TableCell>{inst.phone}</TableCell>
                          <TableCell>
                            <span className="font-mono text-xs">{inst.cnpj}</span>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">{inst.totalPets}</Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant={inst.petsInValidation > 0 ? 'default' : 'secondary'}>
                              {inst.petsInValidation}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant="default">{inst.completedAdoptions}</Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => setSelectedInstitution(inst)}
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                              <Button size="sm" variant="destructive">
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics">
            <div className="grid gap-6">
              {/* Key Metrics */}
              <div className="grid md:grid-cols-3 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-4xl font-bold text-primary">12,543</CardTitle>
                    <CardDescription className="flex items-center gap-2">
                      <Award className="h-4 w-4" />
                      Total de Pets Adotados
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-2 text-sm">
                      <TrendingUp className="h-4 w-4 text-green-500" />
                      <span className="text-green-500 font-medium">+2,154</span>
                      <span className="text-muted-foreground">este mês</span>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-4xl font-bold text-primary">94%</CardTitle>
                    <CardDescription className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4" />
                      Taxa de Sucesso
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-2 text-sm">
                      <TrendingUp className="h-4 w-4 text-green-500" />
                      <span className="text-green-500 font-medium">+3%</span>
                      <span className="text-muted-foreground">vs. mês anterior</span>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-4xl font-bold text-primary">87%</CardTitle>
                    <CardDescription className="flex items-center gap-2">
                      <TrendingUp className="h-4 w-4" />
                      Match Accuracy
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-muted-foreground">IA em evolução contínua</span>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Adoption Trend Chart */}
              <Card>
                <CardHeader>
                  <CardTitle>Tendência de Adoções</CardTitle>
                  <CardDescription>Comparativo de aplicações e adoções concluídas</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={adoptionTrendData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Line 
                        type="monotone" 
                        dataKey="adocoes" 
                        stroke="hsl(var(--primary))" 
                        strokeWidth={2}
                        name="Adoções"
                      />
                      <Line 
                        type="monotone" 
                        dataKey="aplicacoes" 
                        stroke="hsl(var(--secondary))" 
                        strokeWidth={2}
                        name="Aplicações"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <div className="grid md:grid-cols-2 gap-6">
                {/* Pet Size Distribution */}
                <Card>
                  <CardHeader>
                    <CardTitle>Distribuição por Porte</CardTitle>
                    <CardDescription>Pets disponíveis por tamanho</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={250}>
                      <PieChart>
                        <Pie
                          data={petSizeDistribution}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {petSizeDistribution.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                {/* Institution Performance */}
                <Card>
                  <CardHeader>
                    <CardTitle>Performance das Instituições</CardTitle>
                    <CardDescription>Adoções concluídas por instituição</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={250}>
                      <BarChart data={institutionPerformance}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="adocoes" fill="hsl(var(--primary))" name="Adoções" />
                        <Bar dataKey="pets" fill="hsl(var(--secondary))" name="Pets Cadastrados" />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>

              {/* Export Options */}
              <Card>
                <CardHeader>
                  <CardTitle>Relatórios e Exportação</CardTitle>
                  <CardDescription>Exporte dados para análise externa</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-3">
                    <Button variant="outline">
                      <FileText className="h-4 w-4 mr-2" />
                      Exportar CSV
                    </Button>
                    <Button variant="outline">
                      <FileText className="h-4 w-4 mr-2" />
                      Gerar Relatório PDF
                    </Button>
                    <Button variant="outline">
                      <Calendar className="h-4 w-4 mr-2" />
                      Relatório Mensal
                    </Button>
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

      {/* User Detail Modal */}
      <Dialog open={!!selectedUser} onOpenChange={() => setSelectedUser(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Detalhes do Usuário</DialogTitle>
            <DialogDescription>Informações completas do adotante</DialogDescription>
          </DialogHeader>
          {selectedUser && (
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <Avatar className="h-20 w-20">
                  <AvatarImage src={selectedUser.avatar} />
                  <AvatarFallback className="text-2xl">
                    {selectedUser.name.split(' ').map((n: string) => n[0]).join('').toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <h3 className="text-2xl font-bold">{selectedUser.name}</h3>
                  <div className="flex gap-2 mt-2">
                    <Badge>ID: {selectedUser.id}</Badge>
                    <Badge variant="outline">
                      Cadastrado em {format(new Date(selectedUser.createdAt), "dd/MM/yyyy", { locale: ptBR })}
                    </Badge>
                  </div>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">Email:</span>
                    <span className="text-muted-foreground">{selectedUser.email}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">Telefone:</span>
                    <span className="text-muted-foreground">{selectedUser.phone}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <PawPrint className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">Processos em Análise:</span>
                    <Badge>{selectedUser.applicationsInProgress}</Badge>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <CheckCircle className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">Pets Adotados:</span>
                    <Badge variant="default">{selectedUser.adoptedPets}</Badge>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t">
                <h4 className="font-semibold mb-2">Ações</h4>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">Enviar Mensagem</Button>
                  <Button variant="outline" size="sm">Ver Histórico</Button>
                  <Button variant="destructive" size="sm">Suspender Conta</Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Institution Detail Modal */}
      <Dialog open={!!selectedInstitution} onOpenChange={() => setSelectedInstitution(null)}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Detalhes da Instituição</DialogTitle>
            <DialogDescription>Informações completas da organização</DialogDescription>
          </DialogHeader>
          {selectedInstitution && (
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <Avatar className="h-20 w-20">
                  <AvatarImage src={selectedInstitution.avatar} />
                  <AvatarFallback className="text-2xl">
                    {selectedInstitution.name.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <h3 className="text-2xl font-bold">{selectedInstitution.name}</h3>
                  <div className="flex gap-2 mt-2 flex-wrap">
                    <Badge>
                      <CheckCircle className="h-3 w-3 mr-1" />
                      Aprovada
                    </Badge>
                    <Badge variant="outline">
                      Cadastrada em {format(new Date(selectedInstitution.createdAt), "dd/MM/yyyy", { locale: ptBR })}
                    </Badge>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold mb-2">Informações de Contato</h4>
                  <div className="grid md:grid-cols-2 gap-3">
                    <div className="flex items-center gap-2 text-sm">
                      <Mail className="h-4 w-4 text-muted-foreground" />
                      <span>{selectedInstitution.email}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      <span>{selectedInstitution.phone}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <FileText className="h-4 w-4 text-muted-foreground" />
                      <span className="font-mono text-xs">{selectedInstitution.cnpj}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      <span>{selectedInstitution.city}</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Endereço</h4>
                  <p className="text-sm text-muted-foreground">{selectedInstitution.address}</p>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Descrição</h4>
                  <p className="text-sm text-muted-foreground">{selectedInstitution.description}</p>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Políticas de Adoção</h4>
                  <p className="text-sm text-muted-foreground">{selectedInstitution.policies}</p>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Estatísticas</h4>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="p-4 bg-muted/50 rounded-lg text-center">
                      <div className="text-2xl font-bold text-primary">{selectedInstitution.totalPets}</div>
                      <div className="text-xs text-muted-foreground">Pets Cadastrados</div>
                    </div>
                    <div className="p-4 bg-muted/50 rounded-lg text-center">
                      <div className="text-2xl font-bold text-primary">{selectedInstitution.petsInValidation}</div>
                      <div className="text-xs text-muted-foreground">Em Validação</div>
                    </div>
                    <div className="p-4 bg-muted/50 rounded-lg text-center">
                      <div className="text-2xl font-bold text-primary">{selectedInstitution.completedAdoptions}</div>
                      <div className="text-xs text-muted-foreground">Adoções Concluídas</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t">
                <h4 className="font-semibold mb-2">Ações</h4>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">Enviar Mensagem</Button>
                  <Button variant="outline" size="sm">Ver Pets</Button>
                  <Button variant="destructive" size="sm">Suspender</Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}