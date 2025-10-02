import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { StatCard } from '@/components/ui/stat-card';
import { CompatibilityBadge } from '@/components/ui/compatibility-badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { MaskedInput } from '@/components/ui/masked-input';
import { ImageUpload } from '@/components/ui/image-upload';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { Building2, PawPrint, Users, TrendingUp, Plus, CheckCircle, XCircle, Info, Edit, Heart, MapPin, Calendar, Syringe, Home, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/use-auth';
import { useInstitutionData } from '@/hooks/use-institution-data';
import { usePets } from '@/hooks/use-pets';
import { useApplications } from '@/hooks/use-applications';
import { supabase } from '@/integrations/supabase/client';

export default function InstitutionDashboard() {
  const { user } = useAuth();
  const { institution, loading: institutionLoading } = useInstitutionData();
  const { pets, loading: petsLoading } = usePets(institution?.id);
  const { applications, loading: appsLoading } = useApplications('institution');
  
  const [addPetDialogOpen, setAddPetDialogOpen] = useState(false);
  const [editPetDialogOpen, setEditPetDialogOpen] = useState(false);
  const [editProfileDialogOpen, setEditProfileDialogOpen] = useState(false);
  const [candidatesDialogOpen, setCandidatesDialogOpen] = useState(false);
  const [selectedPet, setSelectedPet] = useState<any>(null);
  const [selectedApp, setSelectedApp] = useState<string | null>(null);
  const [actionType, setActionType] = useState<'approve' | 'reject' | 'info' | null>(null);
  
  const [newPetImages, setNewPetImages] = useState<string[]>([]);
  const [institutionAvatar, setInstitutionAvatar] = useState<string[]>([]);

  // Show loading state
  if (institutionLoading || petsLoading || appsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Redirect if no institution profile
  if (!institution) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Acesso Negado</CardTitle>
            <CardDescription>
              Você precisa ser uma instituição cadastrada para acessar esta página.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <Link to="/">Voltar ao Início</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const pendingApps = applications.filter((app: any) => app.status === 'pending');
  const approvedApps = applications.filter((app: any) => app.status === 'approved');

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container-custom py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Avatar className="h-12 w-12">
                <AvatarImage src={institution.avatar} />
                <AvatarFallback className="bg-primary text-primary-foreground">
                  <Building2 className="h-6 w-6" />
                </AvatarFallback>
              </Avatar>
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
            value={pets.length}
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
                        <AvatarImage src={app.adopter.avatar} />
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
                          {app.adopter.hasKids && <Badge variant="outline">Tem crianças</Badge>}
                          {app.adopter.hasOtherPets && <Badge variant="outline">Tem outros pets</Badge>}
                        </div>

                        <div className="flex gap-2 pt-2">
                          <Button 
                            size="sm" 
                            className="gap-2"
                            onClick={() => {
                              setSelectedApp(app.id);
                              setActionType('approve');
                            }}
                          >
                            <CheckCircle className="h-4 w-4" />
                            Aprovar
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline" 
                            className="gap-2"
                            onClick={() => {
                              setSelectedApp(app.id);
                              setActionType('info');
                            }}
                          >
                            <Info className="h-4 w-4" />
                            Solicitar Mais Info
                          </Button>
                          <Button 
                            size="sm" 
                            variant="destructive" 
                            className="gap-2"
                            onClick={() => {
                              setSelectedApp(app.id);
                              setActionType('reject');
                            }}
                          >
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
                  <Dialog open={addPetDialogOpen} onOpenChange={setAddPetDialogOpen}>
                    <DialogTrigger asChild>
                      <Button className="gap-2">
                        <Plus className="h-4 w-4" />
                        Adicionar Pet
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle>Adicionar Novo Pet</DialogTitle>
                        <DialogDescription>
                          Preencha as informações do pet para disponibilizá-lo para adoção
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-6 py-4">
                        <div>
                          <Label className="mb-3 block">Fotos do Pet *</Label>
                          <ImageUpload 
                            images={newPetImages} 
                            onChange={setNewPetImages}
                            maxImages={5}
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="pet-name">Nome *</Label>
                            <Input id="pet-name" placeholder="Ex: Rex" />
                          </div>
                          <div>
                            <Label htmlFor="pet-age">Idade (anos) *</Label>
                            <Input id="pet-age" type="number" min="0" placeholder="Ex: 2" />
                          </div>
                          <div>
                            <Label htmlFor="pet-breed">Raça</Label>
                            <Input id="pet-breed" placeholder="Ex: Labrador (opcional)" />
                          </div>
                          <div>
                            <Label htmlFor="pet-city">Cidade *</Label>
                            <Input id="pet-city" placeholder="Ex: São Paulo" />
                          </div>
                          <div>
                            <Label htmlFor="pet-size">Porte *</Label>
                            <Select>
                              <SelectTrigger id="pet-size">
                                <SelectValue placeholder="Selecione" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="pequeno">Pequeno</SelectItem>
                                <SelectItem value="medio">Médio</SelectItem>
                                <SelectItem value="grande">Grande</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <Label htmlFor="pet-energy">Energia *</Label>
                            <Select>
                              <SelectTrigger id="pet-energy">
                                <SelectValue placeholder="Selecione" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="baixa">Baixa</SelectItem>
                                <SelectItem value="media">Média</SelectItem>
                                <SelectItem value="alta">Alta</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <Label htmlFor="pet-temperament">Temperamento *</Label>
                            <Select>
                              <SelectTrigger id="pet-temperament">
                                <SelectValue placeholder="Selecione" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="docil">Dócil</SelectItem>
                                <SelectItem value="timido">Tímido</SelectItem>
                                <SelectItem value="alerta">Alerta</SelectItem>
                                <SelectItem value="dominante">Dominante</SelectItem>
                                <SelectItem value="submisso">Submisso</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <Label htmlFor="pet-special-needs">Necessidades Especiais</Label>
                            <Select>
                              <SelectTrigger id="pet-special-needs">
                                <SelectValue placeholder="Selecione" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="nenhuma">Nenhuma</SelectItem>
                                <SelectItem value="medicacao">Medicação</SelectItem>
                                <SelectItem value="dieta-especial">Dieta Especial</SelectItem>
                                <SelectItem value="mobilidade-reduzida">Mobilidade Reduzida</SelectItem>
                                <SelectItem value="cuidados-especiais">Cuidados Especiais</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                        <div>
                          <Label className="mb-2 block">Personalidade *</Label>
                          <div className="grid grid-cols-2 gap-2">
                            {['calmo', 'brincalhao', 'independente', 'afetuoso', 'protetor', 'sociavel'].map((p) => (
                              <div key={p} className="flex items-center space-x-2">
                                <Checkbox id={`personality-${p}`} />
                                <Label htmlFor={`personality-${p}`} className="capitalize cursor-pointer">
                                  {p}
                                </Label>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="flex items-center space-x-2">
                            <Checkbox id="castrated" defaultChecked />
                            <Label htmlFor="castrated">Castrado</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Checkbox id="vaccinated" defaultChecked />
                            <Label htmlFor="vaccinated">Vacinado</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Checkbox id="goodWithKids" defaultChecked />
                            <Label htmlFor="goodWithKids">Bom com crianças</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Checkbox id="goodWithOtherPets" defaultChecked />
                            <Label htmlFor="goodWithOtherPets">Bom com outros pets</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Checkbox id="adaptableToApartment" defaultChecked />
                            <Label htmlFor="adaptableToApartment">Se adapta a apartamento</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Checkbox id="requiresExperience" />
                            <Label htmlFor="requiresExperience">Requer experiência</Label>
                          </div>
                        </div>

                        <div>
                          <Label htmlFor="pet-description">Descrição *</Label>
                          <Textarea 
                            id="pet-description" 
                            placeholder="Conte a história do pet, seu comportamento, necessidades especiais..."
                            rows={4}
                          />
                        </div>

                        <Button 
                          className="w-full"
                          onClick={() => {
                            toast.success('Pet adicionado com sucesso!');
                            setAddPetDialogOpen(false);
                            setNewPetImages([]);
                          }}
                        >
                          Adicionar Pet
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {pets.map((pet: any) => (
                    <Card key={pet.id} className="hover-lift overflow-hidden">
                      <Carousel className="w-full">
                        <CarouselContent>
                          {pet.photos.map((photo, index) => (
                            <CarouselItem key={index}>
                              <div className="relative h-56">
                                <img
                                  src={photo}
                                  alt={`${pet.name} - foto ${index + 1}`}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                            </CarouselItem>
                          ))}
                        </CarouselContent>
                        {pet.photos.length > 1 && (
                          <>
                            <CarouselPrevious className="left-2" />
                            <CarouselNext className="right-2" />
                          </>
                        )}
                      </Carousel>
                      <CardContent className="pt-4 space-y-3">
                        <div>
                          <h3 className="font-semibold text-lg">{pet.name}</h3>
                          <p className="text-sm text-muted-foreground">
                            {pet.age} {pet.age === 1 ? 'ano' : 'anos'} • {pet.breed || 'SRD'}
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                          <Badge variant="outline" className="text-xs capitalize">{pet.size}</Badge>
                          <Badge variant="outline" className="text-xs capitalize">{pet.energy} energia</Badge>
                          <Badge variant="outline" className="text-xs capitalize">{pet.temperament}</Badge>
                        </div>

                        <div className="flex items-center gap-3 text-xs text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {pet.city}
                          </div>
                          {pet.castrated && (
                            <div className="flex items-center gap-1">
                              <Syringe className="h-3 w-3" />
                              Castrado
                            </div>
                          )}
                        </div>

                        <div className="flex items-center gap-2 pt-1">
                          {pet.goodWithKids && <Heart className="h-4 w-4 text-pink-500" />}
                          {pet.goodWithOtherPets && <PawPrint className="h-4 w-4 text-blue-500" />}
                          {pet.adaptableToApartment && <Home className="h-4 w-4 text-green-500" />}
                        </div>

                        <div className="flex gap-2 pt-2">
                          <Button 
                            size="sm" 
                            variant="outline" 
                            className="flex-1 gap-1"
                            onClick={() => {
                              setSelectedPet(pet);
                              setEditPetDialogOpen(true);
                            }}
                          >
                            <Edit className="h-3 w-3" />
                            Editar
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline" 
                            className="flex-1 gap-1"
                            onClick={() => {
                              setSelectedPet(pet);
                              setCandidatesDialogOpen(true);
                            }}
                          >
                            <Users className="h-3 w-3" />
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
              <CardContent className="space-y-6">
                <div className="flex items-center gap-4">
                  <Avatar className="h-20 w-20">
                    <AvatarImage src={institution.avatar} />
                    <AvatarFallback className="text-2xl bg-primary text-primary-foreground">
                      <Building2 className="h-10 w-10" />
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="font-semibold text-lg">{institution.name}</h3>
                    <p className="text-sm text-muted-foreground">{institution.city}</p>
                  </div>
                </div>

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
                
                <Button 
                  variant="outline" 
                  className="gap-2"
                  onClick={() => setEditProfileDialogOpen(true)}
                >
                  <Edit className="h-4 w-4" />
                  Editar Informações
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Edit Profile Dialog */}
        <Dialog open={editProfileDialogOpen} onOpenChange={setEditProfileDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Editar Perfil da Instituição</DialogTitle>
              <DialogDescription>
                Atualize as informações e políticas da sua instituição
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-6 py-4">
              <div>
                <Label className="mb-3 block">Foto de Perfil</Label>
                <ImageUpload 
                  images={institutionAvatar} 
                  onChange={setInstitutionAvatar}
                  maxImages={1}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="edit-name">Nome</Label>
                  <Input id="edit-name" defaultValue={institution.name} />
                </div>
                <div>
                  <Label htmlFor="edit-cnpj">CNPJ</Label>
                  <MaskedInput 
                    id="edit-cnpj" 
                    mask="cnpj"
                    defaultValue={institution.cnpj}
                  />
                </div>
                <div>
                  <Label htmlFor="edit-email">Email</Label>
                  <Input id="edit-email" type="email" defaultValue={institution.email} />
                </div>
                <div>
                  <Label htmlFor="edit-phone">Telefone</Label>
                  <MaskedInput 
                    id="edit-phone" 
                    mask="phone"
                    defaultValue={institution.phone}
                  />
                </div>
                <div>
                  <Label htmlFor="edit-city">Cidade</Label>
                  <Input id="edit-city" defaultValue={institution.city} />
                </div>
                <div>
                  <Label htmlFor="edit-address">Endereço</Label>
                  <Input id="edit-address" defaultValue={institution.address} />
                </div>
              </div>

              <div>
                <Label htmlFor="edit-description">Descrição</Label>
                <Textarea 
                  id="edit-description" 
                  defaultValue={institution.description}
                  rows={3}
                />
              </div>

              <div>
                <Label htmlFor="edit-policies">Políticas de Adoção</Label>
                <Textarea 
                  id="edit-policies" 
                  defaultValue={institution.policies}
                  rows={3}
                />
              </div>

              <Button 
                className="w-full"
                onClick={() => {
                  toast.success('Perfil atualizado com sucesso!');
                  setEditProfileDialogOpen(false);
                }}
              >
                Salvar Alterações
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Edit Pet Dialog */}
        <Dialog open={editPetDialogOpen} onOpenChange={setEditPetDialogOpen}>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Editar Pet</DialogTitle>
              <DialogDescription>
                Atualize as informações do pet
              </DialogDescription>
            </DialogHeader>
            {selectedPet && (
              <div className="space-y-6 py-4">
                <div>
                  <Label className="mb-3 block">Fotos do Pet</Label>
                  <ImageUpload 
                    images={selectedPet.photos} 
                    onChange={(images) => {}}
                    maxImages={5}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Nome</Label>
                    <Input defaultValue={selectedPet.name} />
                  </div>
                  <div>
                    <Label>Idade (anos)</Label>
                    <Input type="number" defaultValue={selectedPet.age} />
                  </div>
                  <div>
                    <Label>Raça</Label>
                    <Input defaultValue={selectedPet.breed} />
                  </div>
                  <div>
                    <Label>Cidade</Label>
                    <Input defaultValue={selectedPet.city} />
                  </div>
                </div>

                <div>
                  <Label>Descrição</Label>
                  <Textarea defaultValue={selectedPet.description} rows={4} />
                </div>

                <Button 
                  className="w-full"
                  onClick={() => {
                    toast.success('Pet atualizado com sucesso!');
                    setEditPetDialogOpen(false);
                  }}
                >
                  Salvar Alterações
                </Button>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Candidates Dialog */}
        <Dialog open={candidatesDialogOpen} onOpenChange={setCandidatesDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Candidatos para {selectedPet?.name}</DialogTitle>
              <DialogDescription>
                Lista de adotantes interessados neste pet
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              {applications
                .filter(app => app.petId === selectedPet?.id)
                .map((app) => (
                  <div key={app.id} className="p-4 border rounded-lg space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Avatar>
                          <AvatarImage src={app.adopter.avatar} />
                          <AvatarFallback>{app.adopter.name[0]}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-semibold">{app.adopter.name}</p>
                          <p className="text-xs text-muted-foreground">{app.adopter.location}</p>
                        </div>
                      </div>
                      <CompatibilityBadge score={app.compatibility} />
                    </div>
                    <p className="text-sm">{app.message}</p>
                    <div className="flex gap-2">
                      <Button size="sm" className="gap-1">
                        <CheckCircle className="h-3 w-3" />
                        Aprovar
                      </Button>
                      <Button size="sm" variant="outline" className="gap-1">
                        <Info className="h-3 w-3" />
                        Mais Info
                      </Button>
                      <Button size="sm" variant="destructive" className="gap-1">
                        <XCircle className="h-3 w-3" />
                        Recusar
                      </Button>
                    </div>
                  </div>
                ))
              }
              {applications.filter(app => app.petId === selectedPet?.id).length === 0 && (
                <p className="text-center text-muted-foreground py-8">
                  Nenhum candidato ainda
                </p>
              )}
            </div>
          </DialogContent>
        </Dialog>

        {/* Action Dialogs */}
        <AlertDialog open={actionType === 'approve'} onOpenChange={() => setActionType(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Aprovar Candidatura</AlertDialogTitle>
              <AlertDialogDescription>
                Você está prestes a aprovar esta candidatura. O adotante será notificado e poderá prosseguir com o processo de adoção.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction onClick={() => {
                toast.success('Candidatura aprovada com sucesso!');
                setSelectedApp(null);
              }}>
                Aprovar
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <AlertDialog open={actionType === 'reject'} onOpenChange={() => setActionType(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Recusar Candidatura</AlertDialogTitle>
              <AlertDialogDescription>
                Tem certeza que deseja recusar esta candidatura? O adotante será notificado.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction 
                onClick={() => {
                  toast.error('Candidatura recusada');
                  setSelectedApp(null);
                }}
                className="bg-destructive text-destructive-foreground"
              >
                Recusar
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <Dialog open={actionType === 'info'} onOpenChange={() => setActionType(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Solicitar Mais Informações</DialogTitle>
              <DialogDescription>
                Envie uma mensagem ao adotante solicitando informações adicionais
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div>
                <Label htmlFor="info-message">Mensagem</Label>
                <Textarea 
                  id="info-message" 
                  placeholder="Digite sua solicitação..."
                  rows={4}
                />
              </div>
              <Button 
                className="w-full"
                onClick={() => {
                  toast.success('Solicitação enviada! O adotante será notificado.');
                  setActionType(null);
                  setSelectedApp(null);
                }}
              >
                Enviar Solicitação
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
