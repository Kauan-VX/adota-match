import { useState, useMemo } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatCard } from "@/components/ui/stat-card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Shield,
  Users,
  Building2,
  PawPrint,
  TrendingUp,
  CheckCircle,
  AlertCircle,
  Search,
  ArrowUpDown,
  Trash2,
  Eye,
  Calendar,
  Phone,
  Mail,
  FileText,
  MapPin,
  Award,
  TrendingDown,
  MessageSquare,
  Ban,
  List,
} from "lucide-react";
import {
  mockPets,
  mockInstitutions,
  mockUsers,
  mockInstitutionStats,
} from "@/lib/mock/seed";
import { Link } from "react-router-dom";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { SendMessageModal } from "@/components/modals/SendMessageModal";
import { SuspendAccountModal } from "@/components/modals/SuspendAccountModal";
import { ViewPetsModal } from "@/components/modals/ViewPetsModal";
import { useBreeds } from "@/hooks/use-breeds";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

type SortField =
  | "name"
  | "email"
  | "createdAt"
  | "applicationsInProgress"
  | "adoptedPets"
  | "totalPets"
  | "petsInValidation"
  | "completedAdoptions";
type SortOrder = "asc" | "desc";

export default function AdminDashboard() {
  const { toast } = useToast();
  const {
    breeds: allBreeds,
    loading: breedsLoading,
    refetch: refetchBreeds,
  } = useBreeds();

  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [selectedInstitution, setSelectedInstitution] = useState<any>(null);
  const [userSearch, setUserSearch] = useState("");
  const [institutionSearch, setInstitutionSearch] = useState("");
  const [breedSearch, setBreedSearch] = useState("");
  const [breedSpeciesFilter, setBreedSpeciesFilter] = useState<
    "all" | "dog" | "cat"
  >("all");
  const [userSort, setUserSort] = useState<{
    field: SortField;
    order: SortOrder;
  }>({
    field: "createdAt",
    order: "desc",
  });
  const [institutionSort, setInstitutionSort] = useState<{
    field: SortField;
    order: SortOrder;
  }>({
    field: "createdAt",
    order: "desc",
  });

  // Modal states
  const [messageModal, setMessageModal] = useState<{
    open: boolean;
    name: string;
    email: string;
    type: "user" | "institution";
  }>({
    open: false,
    name: "",
    email: "",
    type: "user",
  });
  const [suspendModal, setSuspendModal] = useState<{
    open: boolean;
    name: string;
    type: "user" | "institution";
  }>({
    open: false,
    name: "",
    type: "user",
  });
  const [petsModal, setPetsModal] = useState<{
    open: boolean;
    institutionId: string;
    institutionName: string;
  }>({
    open: false,
    institutionId: "",
    institutionName: "",
  });

  // Breed CRUD states
  const [breedModal, setBreedModal] = useState<{
    open: boolean;
    mode: "create" | "edit";
    breed?: any;
  }>({
    open: false,
    mode: "create",
  });
  const [breedForm, setBreedForm] = useState({
    name: "",
    species: "dog",
    size_category: "medio",
    historical_purpose: "",
    temperament_traits: [] as string[],
    energy_level: "medio",
    exercise_needs: "moderado",
    grooming_needs: "medio",
    training_difficulty: "medio",
    good_with_children: true,
    good_with_other_pets: true,
    apartment_friendly: true,
    barking_level: "medio",
    health_considerations: "",
    lifespan_min: 10,
    lifespan_max: 15,
    weight_min: 5,
    weight_max: 25,
    origin_country: "Brasil",
    recognition_status: "reconhecida",
    recommended_experience: "intermediario",
    care_tips: "",
    fun_facts: "",
    is_active: true,
  });
  const [isGeneratingBreed, setIsGeneratingBreed] = useState(false);

  // Analytics mock data
  const adoptionTrendData = [
    { month: "Jan", adocoes: 45, aplicacoes: 120 },
    { month: "Fev", adocoes: 52, aplicacoes: 145 },
    { month: "Mar", adocoes: 61, aplicacoes: 168 },
    { month: "Abr", adocoes: 58, aplicacoes: 152 },
    { month: "Mai", adocoes: 67, aplicacoes: 178 },
    { month: "Jun", adocoes: 73, aplicacoes: 195 },
  ];

  const petSizeDistribution = [
    { name: "Pequeno", value: 35 },
    { name: "Médio", value: 45 },
    { name: "Grande", value: 20 },
  ];

  const institutionPerformance = mockInstitutions.map((inst, idx) => ({
    name: inst.name.split(" ")[0],
    adocoes: mockInstitutionStats[idx]?.completedAdoptions || 0,
    pets: mockInstitutionStats[idx]?.totalPets || 0,
  }));

  // Enhanced color palette for charts
  const COLORS = [
    "hsl(142 68% 35%)", // primary green
    "hsl(82 78% 50%)", // lime green
    "hsl(199 89% 48%)", // info blue
    "hsl(45 93% 47%)", // warning yellow
    "hsl(343 81% 48%)", // destructive red
  ];

  const handleSort = (field: SortField, type: "user" | "institution") => {
    if (type === "user") {
      setUserSort((prev) => ({
        field,
        order: prev.field === field && prev.order === "asc" ? "desc" : "asc",
      }));
    } else {
      setInstitutionSort((prev) => ({
        field,
        order: prev.field === field && prev.order === "asc" ? "desc" : "asc",
      }));
    }
  };

  const filteredUsers = useMemo(() => {
    let filtered = mockUsers.filter(
      (user) =>
        user.name.toLowerCase().includes(userSearch.toLowerCase()) ||
        user.email.toLowerCase().includes(userSearch.toLowerCase())
    );

    filtered.sort((a, b) => {
      const aVal = a[userSort.field as keyof typeof a];
      const bVal = b[userSort.field as keyof typeof b];

      if (typeof aVal === "string" && typeof bVal === "string") {
        return userSort.order === "asc"
          ? aVal.localeCompare(bVal)
          : bVal.localeCompare(aVal);
      }

      return userSort.order === "asc"
        ? (aVal as number) - (bVal as number)
        : (bVal as number) - (aVal as number);
    });

    return filtered;
  }, [userSearch, userSort]);

  const institutionsWithStats = useMemo(() => {
    return mockInstitutions.map((inst) => ({
      ...inst,
      ...(mockInstitutionStats.find((s) => s.institutionId === inst.id) || {
        totalPets: 0,
        petsInValidation: 0,
        completedAdoptions: 0,
      }),
    }));
  }, []);

  const filteredInstitutions = useMemo(() => {
    let filtered = institutionsWithStats.filter(
      (inst) =>
        inst.name.toLowerCase().includes(institutionSearch.toLowerCase()) ||
        inst.email.toLowerCase().includes(institutionSearch.toLowerCase()) ||
        inst.cnpj.includes(institutionSearch)
    );

    filtered.sort((a, b) => {
      const aVal = a[institutionSort.field as keyof typeof a];
      const bVal = b[institutionSort.field as keyof typeof b];

      if (typeof aVal === "string" && typeof bVal === "string") {
        return institutionSort.order === "asc"
          ? aVal.localeCompare(bVal)
          : bVal.localeCompare(aVal);
      }

      return institutionSort.order === "asc"
        ? (aVal as number) - (bVal as number)
        : (bVal as number) - (aVal as number);
    });

    return filtered;
  }, [institutionSearch, institutionSort, institutionsWithStats]);

  // Filtered breeds
  const filteredBreeds = useMemo(() => {
    let filtered = allBreeds || [];

    // Filter by species
    if (breedSpeciesFilter !== "all") {
      filtered = filtered.filter(
        (breed) => breed.species === breedSpeciesFilter
      );
    }

    // Filter by search
    if (breedSearch) {
      filtered = filtered.filter(
        (breed) =>
          breed.name.toLowerCase().includes(breedSearch.toLowerCase()) ||
          breed.historical_purpose
            ?.toLowerCase()
            .includes(breedSearch.toLowerCase())
      );
    }

    return filtered;
  }, [allBreeds, breedSpeciesFilter, breedSearch]);

  // Breed CRUD handlers
  const handleCreateBreed = () => {
    setBreedForm({
      name: "",
      species: "dog",
      size_category: "medio",
      historical_purpose: "",
      temperament_traits: [],
      energy_level: "medio",
      exercise_needs: "moderado",
      grooming_needs: "medio",
      training_difficulty: "medio",
      good_with_children: true,
      good_with_other_pets: true,
      apartment_friendly: true,
      barking_level: "medio",
      health_considerations: "",
      lifespan_min: 10,
      lifespan_max: 15,
      weight_min: 5,
      weight_max: 25,
      origin_country: "Brasil",
      recognition_status: "reconhecida",
      recommended_experience: "intermediario",
      care_tips: "",
      fun_facts: "",
      is_active: true,
    });
    setBreedModal({ open: true, mode: "create" });
  };

  const handleEditBreed = (breed: any) => {
    setBreedForm({
      name: breed.name || "",
      species: breed.species || "dog",
      size_category: breed.size_category || "medio",
      historical_purpose: breed.historical_purpose || "",
      temperament_traits: breed.temperament_traits || [],
      energy_level: breed.energy_level || "medio",
      exercise_needs: breed.exercise_needs || "moderado",
      grooming_needs: breed.grooming_needs || "medio",
      training_difficulty: breed.training_difficulty || "medio",
      good_with_children: breed.good_with_children ?? true,
      good_with_other_pets: breed.good_with_other_pets ?? true,
      apartment_friendly: breed.apartment_friendly ?? true,
      barking_level: breed.barking_level || "medio",
      health_considerations: breed.health_considerations || "",
      lifespan_min: breed.lifespan_min || 10,
      lifespan_max: breed.lifespan_max || 15,
      weight_min: breed.weight_min || 5,
      weight_max: breed.weight_max || 25,
      origin_country: breed.origin_country || "Brasil",
      recognition_status: breed.recognition_status || "reconhecida",
      recommended_experience: breed.recommended_experience || "intermediario",
      care_tips: breed.care_tips || "",
      fun_facts: breed.fun_facts || "",
      is_active: breed.is_active ?? true,
    });
    setBreedModal({ open: true, mode: "edit", breed });
  };

  const handleSaveBreed = async () => {
    try {
      if (!breedForm.name.trim()) {
        toast({
          title: "Erro",
          description: "Nome da raça é obrigatório",
          variant: "destructive",
        });
        return;
      }

      if (breedModal.mode === "create") {
        // Chamar Edge Function para completar dados via IA
        setIsGeneratingBreed(true);
        toast({
          title: "🤖 IA Trabalhando...",
          description: `Gerando informações científicas para ${breedForm.name}...`,
        });

        const { data: functionData, error: functionError } =
          await supabase.functions.invoke("complete-breed-info", {
            body: {
              breedName: breedForm.name,
              species: breedForm.species,
            },
          });

        setIsGeneratingBreed(false);

        if (functionError) {
          console.error("Erro ao chamar função:", functionError);
          throw new Error("Erro ao gerar informações com IA");
        }

        if (!functionData.success) {
          throw new Error(functionData.error || "Erro ao processar raça");
        }

        // Inserir raça com dados completos gerados pela IA
        const { error } = await supabase
          .from("breeds" as any)
          .insert([functionData.data]);

        if (error) throw error;
        toast({
          title: "✨ Raça criada com IA!",
          description: `${breedForm.name} cadastrada com informações completas geradas por inteligência artificial!`,
        });
      } else {
        // Modo edição - atualizar normalmente
        const { error } = await supabase
          .from("breeds" as any)
          .update(breedForm)
          .eq("id", breedModal.breed?.id);

        if (error) throw error;
        toast({
          title: "Sucesso",
          description: "Raça atualizada com sucesso!",
        });
      }

      setBreedModal({ open: false, mode: "create" });
      refetchBreeds();
    } catch (error: any) {
      console.error("Erro ao salvar raça:", error);
      setIsGeneratingBreed(false);
      toast({
        title: "Erro",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleDeleteBreed = async (breedId: string, breedName: string) => {
    if (!confirm(`Tem certeza que deseja desativar a raça "${breedName}"?`))
      return;

    try {
      const { error } = await supabase
        .from("breeds" as any)
        .update({ is_active: false })
        .eq("id", breedId);

      if (error) throw error;
      toast({
        title: "Sucesso",
        description: `Raça "${breedName}" desativada`,
      });
      refetchBreeds();
    } catch (error: any) {
      console.error("Erro ao desativar raça:", error);
      toast({
        title: "Erro",
        description: error.message,
        variant: "destructive",
      });
    }
  };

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
                <p className="text-sm text-muted-foreground">
                  Gestão completa do sistema
                </p>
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
            trend={{ value: "+12%", isPositive: true }}
          />
          <StatCard
            title="Instituições"
            value={mockInstitutions.length}
            icon={Building2}
            description="Cadastradas"
            trend={{ value: "+2", isPositive: true }}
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
            trend={{ value: "+18%", isPositive: true }}
          />
        </div>

        <Tabs defaultValue="usuarios" className="space-y-6">
          <TabsList>
            <TabsTrigger value="usuarios">Usuários</TabsTrigger>
            <TabsTrigger value="instituicoes">Instituições</TabsTrigger>
            <TabsTrigger value="racas">Raças</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="moderacao">Moderação</TabsTrigger>
          </TabsList>

          {/* Usuários Tab */}
          <TabsContent value="usuarios">
            <Card>
              <CardHeader>
                <CardTitle>Gestão de Usuários</CardTitle>
                <CardDescription>
                  Administre contas de adotantes
                </CardDescription>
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
                            onClick={() => handleSort("name", "user")}
                            className="flex items-center gap-2"
                          >
                            Nome <ArrowUpDown className="h-4 w-4" />
                          </Button>
                        </TableHead>
                        <TableHead>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleSort("email", "user")}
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
                            onClick={() => handleSort("createdAt", "user")}
                            className="flex items-center gap-2"
                          >
                            Cadastro <ArrowUpDown className="h-4 w-4" />
                          </Button>
                        </TableHead>
                        <TableHead>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              handleSort("applicationsInProgress", "user")
                            }
                            className="flex items-center gap-2"
                          >
                            Em Análise <ArrowUpDown className="h-4 w-4" />
                          </Button>
                        </TableHead>
                        <TableHead>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleSort("adoptedPets", "user")}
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
                                {user.name
                                  .split(" ")
                                  .map((n) => n[0])
                                  .join("")
                                  .toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                          </TableCell>
                          <TableCell className="font-medium">
                            {user.name}
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {user.email}
                          </TableCell>
                          <TableCell>{user.phone}</TableCell>
                          <TableCell>
                            {format(new Date(user.createdAt), "dd/MM/yyyy", {
                              locale: ptBR,
                            })}
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant={
                                user.applicationsInProgress > 0
                                  ? "default"
                                  : "secondary"
                              }
                            >
                              {user.applicationsInProgress}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant={
                                user.adoptedPets > 0 ? "default" : "outline"
                              }
                            >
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
                <CardDescription>
                  Gerencie organizações parceiras
                </CardDescription>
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
                            onClick={() => handleSort("name", "institution")}
                            className="flex items-center gap-2"
                          >
                            Nome <ArrowUpDown className="h-4 w-4" />
                          </Button>
                        </TableHead>
                        <TableHead>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleSort("email", "institution")}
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
                            onClick={() =>
                              handleSort("totalPets", "institution")
                            }
                            className="flex items-center gap-2"
                          >
                            Total Pets <ArrowUpDown className="h-4 w-4" />
                          </Button>
                        </TableHead>
                        <TableHead>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              handleSort("petsInValidation", "institution")
                            }
                            className="flex items-center gap-2"
                          >
                            Em Validação <ArrowUpDown className="h-4 w-4" />
                          </Button>
                        </TableHead>
                        <TableHead>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              handleSort("completedAdoptions", "institution")
                            }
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
                                {inst.name
                                  .split(" ")
                                  .map((n) => n[0])
                                  .join("")
                                  .slice(0, 2)
                                  .toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                          </TableCell>
                          <TableCell className="font-medium">
                            {inst.name}
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {inst.email}
                          </TableCell>
                          <TableCell>{inst.phone}</TableCell>
                          <TableCell>
                            <span className="font-mono text-xs">
                              {inst.cnpj}
                            </span>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">{inst.totalPets}</Badge>
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant={
                                inst.petsInValidation > 0
                                  ? "default"
                                  : "secondary"
                              }
                            >
                              {inst.petsInValidation}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant="default">
                              {inst.completedAdoptions}
                            </Badge>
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

          {/* Raças Tab */}
          <TabsContent value="racas">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Gestão de Raças</CardTitle>
                    <CardDescription>
                      Cadastre e gerencie raças para o sistema de match
                    </CardDescription>
                  </div>
                  <Button onClick={handleCreateBreed}>
                    <PawPrint className="h-4 w-4 mr-2" />
                    Nova Raça
                  </Button>
                </div>
                <div className="flex items-center gap-4 mt-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Buscar raças..."
                      value={breedSearch}
                      onChange={(e) => setBreedSearch(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  <Select
                    value={breedSpeciesFilter}
                    onValueChange={(v: any) => setBreedSpeciesFilter(v)}
                  >
                    <SelectTrigger className="w-[180px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todas as Espécies</SelectItem>
                      <SelectItem value="dog">Cães</SelectItem>
                      <SelectItem value="cat">Gatos</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[600px]">
                  {breedsLoading ? (
                    <div className="text-center py-8 text-muted-foreground">
                      Carregando raças...
                    </div>
                  ) : filteredBreeds.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      Nenhuma raça encontrada
                    </div>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Nome</TableHead>
                          <TableHead>Espécie</TableHead>
                          <TableHead>Porte</TableHead>
                          <TableHead>Energia</TableHead>
                          <TableHead>Apartamento</TableHead>
                          <TableHead>Crianças</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead className="text-right">Ações</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredBreeds.map((breed: any) => (
                          <TableRow key={breed.id}>
                            <TableCell className="font-medium">
                              {breed.name}
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline">
                                {breed.species === "dog"
                                  ? "Cão"
                                  : breed.species === "cat"
                                  ? "Gato"
                                  : "Outro"}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <Badge variant="secondary">
                                {breed.size_category === "pequeno"
                                  ? "Pequeno"
                                  : breed.size_category === "medio"
                                  ? "Médio"
                                  : "Grande"}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              {breed.energy_level === "baixo"
                                ? "🟢 Baixa"
                                : breed.energy_level === "medio"
                                ? "🟡 Média"
                                : "🔴 Alta"}
                            </TableCell>
                            <TableCell>
                              {breed.apartment_friendly ? (
                                <Badge className="bg-green-100 text-green-700">
                                  ✓ Sim
                                </Badge>
                              ) : (
                                <Badge variant="destructive">✗ Não</Badge>
                              )}
                            </TableCell>
                            <TableCell>
                              {breed.good_with_children ? (
                                <Badge className="bg-green-100 text-green-700">
                                  ✓ Sim
                                </Badge>
                              ) : (
                                <Badge variant="destructive">✗ Não</Badge>
                              )}
                            </TableCell>
                            <TableCell>
                              <Badge
                                variant={
                                  breed.is_active ? "default" : "secondary"
                                }
                              >
                                {breed.is_active ? "Ativa" : "Inativa"}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex justify-end gap-2">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleEditBreed(breed)}
                                >
                                  <Eye className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() =>
                                    handleDeleteBreed(breed.id, breed.name)
                                  }
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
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
                    <CardTitle className="text-4xl font-bold text-primary">
                      12,543
                    </CardTitle>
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
                    <CardTitle className="text-4xl font-bold text-primary">
                      94%
                    </CardTitle>
                    <CardDescription className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4" />
                      Taxa de Sucesso
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-2 text-sm">
                      <TrendingUp className="h-4 w-4 text-green-500" />
                      <span className="text-green-500 font-medium">+3%</span>
                      <span className="text-muted-foreground">
                        vs. mês anterior
                      </span>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-4xl font-bold text-primary">
                      87%
                    </CardTitle>
                    <CardDescription className="flex items-center gap-2">
                      <TrendingUp className="h-4 w-4" />
                      Match Accuracy
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-muted-foreground">
                        IA em evolução contínua
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Adoption Trend Chart */}
              <Card>
                <CardHeader>
                  <CardTitle>Tendência de Adoções</CardTitle>
                  <CardDescription>
                    Comparativo de aplicações e adoções concluídas
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={350}>
                    <LineChart data={adoptionTrendData}>
                      <defs>
                        <linearGradient
                          id="colorAdocoes"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="5%"
                            stopColor="hsl(142 68% 35%)"
                            stopOpacity={0.8}
                          />
                          <stop
                            offset="95%"
                            stopColor="hsl(142 68% 35%)"
                            stopOpacity={0.1}
                          />
                        </linearGradient>
                        <linearGradient
                          id="colorAplicacoes"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="5%"
                            stopColor="hsl(199 89% 48%)"
                            stopOpacity={0.8}
                          />
                          <stop
                            offset="95%"
                            stopColor="hsl(199 89% 48%)"
                            stopOpacity={0.1}
                          />
                        </linearGradient>
                      </defs>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="hsl(var(--border))"
                        opacity={0.3}
                      />
                      <XAxis
                        dataKey="month"
                        stroke="hsl(var(--muted-foreground))"
                        style={{ fontSize: "12px" }}
                      />
                      <YAxis
                        stroke="hsl(var(--muted-foreground))"
                        style={{ fontSize: "12px" }}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "hsl(var(--card))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "8px",
                        }}
                      />
                      <Legend wrapperStyle={{ paddingTop: "20px" }} />
                      <Line
                        type="monotone"
                        dataKey="adocoes"
                        stroke="hsl(142 68% 35%)"
                        strokeWidth={3}
                        fill="url(#colorAdocoes)"
                        name="Adoções Concluídas"
                        dot={{ fill: "hsl(142 68% 35%)", strokeWidth: 2, r: 5 }}
                        activeDot={{ r: 8 }}
                      />
                      <Line
                        type="monotone"
                        dataKey="aplicacoes"
                        stroke="hsl(199 89% 48%)"
                        strokeWidth={3}
                        fill="url(#colorAplicacoes)"
                        name="Novas Aplicações"
                        dot={{ fill: "hsl(199 89% 48%)", strokeWidth: 2, r: 5 }}
                        activeDot={{ r: 8 }}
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
                    <CardDescription>
                      Pets disponíveis por tamanho
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={petSizeDistribution}
                          cx="50%"
                          cy="50%"
                          labelLine={{
                            stroke: "hsl(var(--muted-foreground))",
                            strokeWidth: 1,
                          }}
                          label={({ name, percent }) =>
                            `${name} ${(percent * 100).toFixed(0)}%`
                          }
                          outerRadius={90}
                          innerRadius={50}
                          paddingAngle={2}
                          dataKey="value"
                        >
                          {petSizeDistribution.map((entry, index) => (
                            <Cell
                              key={`cell-${index}`}
                              fill={COLORS[index % COLORS.length]}
                              stroke="hsl(var(--background))"
                              strokeWidth={2}
                            />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "hsl(var(--card))",
                            border: "1px solid hsl(var(--border))",
                            borderRadius: "8px",
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                {/* Institution Performance */}
                <Card>
                  <CardHeader>
                    <CardTitle>Performance das Instituições</CardTitle>
                    <CardDescription>
                      Adoções concluídas por instituição
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={institutionPerformance}>
                        <defs>
                          <linearGradient
                            id="barAdocoes"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop
                              offset="0%"
                              stopColor="hsl(142 68% 35%)"
                              stopOpacity={0.9}
                            />
                            <stop
                              offset="100%"
                              stopColor="hsl(142 68% 35%)"
                              stopOpacity={0.6}
                            />
                          </linearGradient>
                          <linearGradient
                            id="barPets"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop
                              offset="0%"
                              stopColor="hsl(82 78% 50%)"
                              stopOpacity={0.9}
                            />
                            <stop
                              offset="100%"
                              stopColor="hsl(82 78% 50%)"
                              stopOpacity={0.6}
                            />
                          </linearGradient>
                        </defs>
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke="hsl(var(--border))"
                          opacity={0.3}
                        />
                        <XAxis
                          dataKey="name"
                          stroke="hsl(var(--muted-foreground))"
                          style={{ fontSize: "12px" }}
                        />
                        <YAxis
                          stroke="hsl(var(--muted-foreground))"
                          style={{ fontSize: "12px" }}
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "hsl(var(--card))",
                            border: "1px solid hsl(var(--border))",
                            borderRadius: "8px",
                          }}
                          cursor={{ fill: "hsl(var(--muted))", opacity: 0.3 }}
                        />
                        <Legend wrapperStyle={{ paddingTop: "20px" }} />
                        <Bar
                          dataKey="adocoes"
                          fill="url(#barAdocoes)"
                          name="Adoções Concluídas"
                          radius={[8, 8, 0, 0]}
                        />
                        <Bar
                          dataKey="pets"
                          fill="url(#barPets)"
                          name="Pets Cadastrados"
                          radius={[8, 8, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>

              {/* Export Options */}
              <Card>
                <CardHeader>
                  <CardTitle>Relatórios e Exportação</CardTitle>
                  <CardDescription>
                    Exporte dados para análise externa
                  </CardDescription>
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
                <CardDescription>
                  Denúncias e conteúdo reportado
                </CardDescription>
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
            <DialogDescription>
              Informações completas do adotante
            </DialogDescription>
          </DialogHeader>
          {selectedUser && (
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <Avatar className="h-20 w-20">
                  <AvatarImage src={selectedUser.avatar} />
                  <AvatarFallback className="text-2xl">
                    {selectedUser.name
                      .split(" ")
                      .map((n: string) => n[0])
                      .join("")
                      .toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <h3 className="text-2xl font-bold">{selectedUser.name}</h3>
                  <div className="flex gap-2 mt-2">
                    <Badge>ID: {selectedUser.id}</Badge>
                    <Badge variant="outline">
                      Cadastrado em{" "}
                      {format(new Date(selectedUser.createdAt), "dd/MM/yyyy", {
                        locale: ptBR,
                      })}
                    </Badge>
                  </div>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">Email:</span>
                    <span className="text-muted-foreground">
                      {selectedUser.email}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">Telefone:</span>
                    <span className="text-muted-foreground">
                      {selectedUser.phone}
                    </span>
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

              <div>
                <h4 className="font-semibold mb-2">Endereço</h4>
                <div className="space-y-1 text-sm text-muted-foreground">
                  <p>
                    {selectedUser.street}, {selectedUser.number}{" "}
                    {selectedUser.complement && `- ${selectedUser.complement}`}
                  </p>
                  <p>
                    {selectedUser.neighborhood} - {selectedUser.city}/
                    {selectedUser.state}
                  </p>
                  <p>CEP: {selectedUser.cep}</p>
                </div>
              </div>

              <div className="pt-4 border-t">
                <h4 className="font-semibold mb-2">Ações</h4>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setMessageModal({
                        open: true,
                        name: selectedUser.name,
                        email: selectedUser.email,
                        type: "user",
                      })
                    }
                  >
                    <MessageSquare className="h-4 w-4 mr-2" />
                    Enviar Mensagem
                  </Button>
                  <Button variant="outline" size="sm">
                    <List className="h-4 w-4 mr-2" />
                    Ver Histórico
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() =>
                      setSuspendModal({
                        open: true,
                        name: selectedUser.name,
                        type: "user",
                      })
                    }
                  >
                    <Ban className="h-4 w-4 mr-2" />
                    Suspender Conta
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Institution Detail Modal */}
      <Dialog
        open={!!selectedInstitution}
        onOpenChange={() => setSelectedInstitution(null)}
      >
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Detalhes da Instituição</DialogTitle>
            <DialogDescription>
              Informações completas da organização
            </DialogDescription>
          </DialogHeader>
          {selectedInstitution && (
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <Avatar className="h-20 w-20">
                  <AvatarImage src={selectedInstitution.avatar} />
                  <AvatarFallback className="text-2xl">
                    {selectedInstitution.name
                      .split(" ")
                      .map((n: string) => n[0])
                      .join("")
                      .slice(0, 2)
                      .toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <h3 className="text-2xl font-bold">
                    {selectedInstitution.name}
                  </h3>
                  <div className="flex gap-2 mt-2 flex-wrap">
                    <Badge>
                      <CheckCircle className="h-3 w-3 mr-1" />
                      Aprovada
                    </Badge>
                    <Badge variant="outline">
                      Cadastrada em{" "}
                      {format(
                        new Date(selectedInstitution.createdAt),
                        "dd/MM/yyyy",
                        { locale: ptBR }
                      )}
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
                      <span className="font-mono text-xs">
                        {selectedInstitution.cnpj}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      <span>{selectedInstitution.city}</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Descrição</h4>
                  <p className="text-sm text-muted-foreground">
                    {selectedInstitution.description}
                  </p>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Políticas de Adoção</h4>
                  <p className="text-sm text-muted-foreground">
                    {selectedInstitution.policies}
                  </p>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Estatísticas</h4>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="p-4 bg-muted/50 rounded-lg text-center">
                      <div className="text-2xl font-bold text-primary">
                        {selectedInstitution.totalPets}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Pets Cadastrados
                      </div>
                    </div>
                    <div className="p-4 bg-muted/50 rounded-lg text-center">
                      <div className="text-2xl font-bold text-primary">
                        {selectedInstitution.petsInValidation}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Em Validação
                      </div>
                    </div>
                    <div className="p-4 bg-muted/50 rounded-lg text-center">
                      <div className="text-2xl font-bold text-primary">
                        {selectedInstitution.completedAdoptions}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Adoções Concluídas
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-semibold mb-2">Endereço Completo</h4>
                <div className="space-y-1 text-sm text-muted-foreground">
                  <p>
                    {selectedInstitution.street}, {selectedInstitution.number}{" "}
                    {selectedInstitution.complement &&
                      `- ${selectedInstitution.complement}`}
                  </p>
                  <p>
                    {selectedInstitution.neighborhood} -{" "}
                    {selectedInstitution.city}/{selectedInstitution.state}
                  </p>
                  <p>CEP: {selectedInstitution.cep}</p>
                </div>
              </div>

              <div className="pt-4 border-t">
                <h4 className="font-semibold mb-2">Ações</h4>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setMessageModal({
                        open: true,
                        name: selectedInstitution.name,
                        email: selectedInstitution.email,
                        type: "institution",
                      })
                    }
                  >
                    <MessageSquare className="h-4 w-4 mr-2" />
                    Enviar Mensagem
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setPetsModal({
                        open: true,
                        institutionId: selectedInstitution.id,
                        institutionName: selectedInstitution.name,
                      })
                    }
                  >
                    <PawPrint className="h-4 w-4 mr-2" />
                    Ver Pets
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() =>
                      setSuspendModal({
                        open: true,
                        name: selectedInstitution.name,
                        type: "institution",
                      })
                    }
                  >
                    <Ban className="h-4 w-4 mr-2" />
                    Suspender Conta
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Message Modal */}
      <SendMessageModal
        open={messageModal.open}
        onOpenChange={(open) => setMessageModal({ ...messageModal, open })}
        recipientName={messageModal.name}
        recipientEmail={messageModal.email}
        recipientType={messageModal.type}
      />

      {/* Suspend Account Modal */}
      <SuspendAccountModal
        open={suspendModal.open}
        onOpenChange={(open) => setSuspendModal({ ...suspendModal, open })}
        accountName={suspendModal.name}
        accountType={suspendModal.type}
      />

      {/* View Pets Modal */}
      <ViewPetsModal
        open={petsModal.open}
        onOpenChange={(open) => setPetsModal({ ...petsModal, open })}
        institutionId={petsModal.institutionId}
        institutionName={petsModal.institutionName}
      />

      {/* Breed CRUD Modal */}
      <Dialog
        open={breedModal.open}
        onOpenChange={(open) => setBreedModal({ ...breedModal, open })}
      >
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {breedModal.mode === "create"
                ? "🤖 Nova Raça com IA"
                : `Editar Raça: ${breedModal.breed?.name}`}
            </DialogTitle>
            <DialogDescription>
              {breedModal.mode === "create"
                ? "Informe apenas o nome e espécie. A IA completará automaticamente todas as informações científicas!"
                : "Edite as informações da raça conforme necessário."}
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            {/* Modo CRIAÇÃO - Apenas Nome e Espécie */}
            {breedModal.mode === "create" ? (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="breed-name">Nome da Raça *</Label>
                    <Input
                      id="breed-name"
                      value={breedForm.name}
                      onChange={(e) =>
                        setBreedForm({ ...breedForm, name: e.target.value })
                      }
                      placeholder="Ex: Labrador Retriever, Persa, Vira-lata"
                      disabled={isGeneratingBreed}
                    />
                  </div>
                  <div>
                    <Label htmlFor="breed-species">Espécie *</Label>
                    <Select
                      value={breedForm.species}
                      onValueChange={(v) =>
                        setBreedForm({ ...breedForm, species: v })
                      }
                      disabled={isGeneratingBreed}
                    >
                      <SelectTrigger id="breed-species">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="dog">🐕 Cão</SelectItem>
                        <SelectItem value="cat">🐈 Gato</SelectItem>
                        <SelectItem value="other">🐾 Outro</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="bg-primary/10 border border-primary/20 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <div className="text-2xl">✨</div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-sm mb-1">
                        Informações geradas por IA
                      </h4>
                      <p className="text-xs text-muted-foreground">
                        Ao criar a raça, nossa IA (GPT-4o-mini) irá
                        automaticamente pesquisar e preencher:
                      </p>
                      <ul className="text-xs text-muted-foreground mt-2 space-y-1">
                        <li>
                          • <strong>Características físicas:</strong> porte,
                          peso, expectativa de vida
                        </li>
                        <li>
                          • <strong>Temperamento:</strong> traços
                          comportamentais típicos da raça
                        </li>
                        <li>
                          • <strong>Compatibilidade:</strong> crianças, outros
                          pets, apartamento
                        </li>
                        <li>
                          • <strong>Cuidados:</strong> nível de energia,
                          necessidade de exercícios, tosa
                        </li>
                        <li>
                          • <strong>Origem:</strong> país, propósito histórico,
                          curiosidades
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>

                {isGeneratingBreed && (
                  <div className="bg-muted rounded-lg p-6 text-center">
                    <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-3"></div>
                    <p className="font-semibold">🤖 IA Analisando...</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Gerando informações científicas para {breedForm.name}
                    </p>
                  </div>
                )}
              </>
            ) : (
              /* Modo EDIÇÃO - Todos os Campos */
              <>
                {/* Basic Info */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="breed-name">Nome da Raça *</Label>
                    <Input
                      id="breed-name"
                      value={breedForm.name}
                      onChange={(e) =>
                        setBreedForm({ ...breedForm, name: e.target.value })
                      }
                      placeholder="Ex: Labrador Retriever"
                    />
                  </div>
                  <div>
                    <Label htmlFor="breed-species">Espécie *</Label>
                    <Select
                      value={breedForm.species}
                      onValueChange={(v) =>
                        setBreedForm({ ...breedForm, species: v })
                      }
                    >
                      <SelectTrigger id="breed-species">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="dog">Cão</SelectItem>
                        <SelectItem value="cat">Gato</SelectItem>
                        <SelectItem value="other">Outro</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="breed-size">Porte</Label>
                    <Select
                      value={breedForm.size_category}
                      onValueChange={(v) =>
                        setBreedForm({ ...breedForm, size_category: v })
                      }
                    >
                      <SelectTrigger id="breed-size">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pequeno">Pequeno</SelectItem>
                        <SelectItem value="medio">Médio</SelectItem>
                        <SelectItem value="grande">Grande</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="breed-energy">Nível de Energia</Label>
                    <Select
                      value={breedForm.energy_level}
                      onValueChange={(v) =>
                        setBreedForm({ ...breedForm, energy_level: v })
                      }
                    >
                      <SelectTrigger id="breed-energy">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="baixo">Baixo</SelectItem>
                        <SelectItem value="medio">Médio</SelectItem>
                        <SelectItem value="alto">Alto</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="breed-training">
                      Dificuldade de Treino
                    </Label>
                    <Select
                      value={breedForm.training_difficulty}
                      onValueChange={(v) =>
                        setBreedForm({ ...breedForm, training_difficulty: v })
                      }
                    >
                      <SelectTrigger id="breed-training">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="facil">Fácil</SelectItem>
                        <SelectItem value="medio">Médio</SelectItem>
                        <SelectItem value="dificil">Difícil</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label htmlFor="breed-purpose">Propósito Histórico</Label>
                  <Textarea
                    id="breed-purpose"
                    value={breedForm.historical_purpose}
                    onChange={(e) =>
                      setBreedForm({
                        ...breedForm,
                        historical_purpose: e.target.value,
                      })
                    }
                    placeholder="Ex: Criado para caça de aves aquáticas..."
                    rows={2}
                  />
                </div>

                <div>
                  <Label htmlFor="breed-temperament">
                    Traços de Temperamento (separados por vírgula)
                  </Label>
                  <Input
                    id="breed-temperament"
                    value={breedForm.temperament_traits.join(", ")}
                    onChange={(e) =>
                      setBreedForm({
                        ...breedForm,
                        temperament_traits: e.target.value
                          .split(",")
                          .map((t) => t.trim())
                          .filter(Boolean),
                      })
                    }
                    placeholder="Ex: amigável, leal, inteligente"
                  />
                </div>

                {/* Characteristics */}
                <div className="grid grid-cols-3 gap-4">
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="breed-children"
                      checked={breedForm.good_with_children}
                      onCheckedChange={(checked) =>
                        setBreedForm({
                          ...breedForm,
                          good_with_children: checked,
                        })
                      }
                    />
                    <Label htmlFor="breed-children">Bom com Crianças</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="breed-pets"
                      checked={breedForm.good_with_other_pets}
                      onCheckedChange={(checked) =>
                        setBreedForm({
                          ...breedForm,
                          good_with_other_pets: checked,
                        })
                      }
                    />
                    <Label htmlFor="breed-pets">Bom com Outros Pets</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="breed-apartment"
                      checked={breedForm.apartment_friendly}
                      onCheckedChange={(checked) =>
                        setBreedForm({
                          ...breedForm,
                          apartment_friendly: checked,
                        })
                      }
                    />
                    <Label htmlFor="breed-apartment">
                      Ideal para Apartamento
                    </Label>
                  </div>
                </div>

                {/* Physical Stats */}
                <div className="grid grid-cols-4 gap-4">
                  <div>
                    <Label htmlFor="breed-weight-min">Peso Min (kg)</Label>
                    <Input
                      id="breed-weight-min"
                      type="number"
                      value={breedForm.weight_min}
                      onChange={(e) =>
                        setBreedForm({
                          ...breedForm,
                          weight_min: parseFloat(e.target.value),
                        })
                      }
                    />
                  </div>
                  <div>
                    <Label htmlFor="breed-weight-max">Peso Max (kg)</Label>
                    <Input
                      id="breed-weight-max"
                      type="number"
                      value={breedForm.weight_max}
                      onChange={(e) =>
                        setBreedForm({
                          ...breedForm,
                          weight_max: parseFloat(e.target.value),
                        })
                      }
                    />
                  </div>
                  <div>
                    <Label htmlFor="breed-life-min">Vida Min (anos)</Label>
                    <Input
                      id="breed-life-min"
                      type="number"
                      value={breedForm.lifespan_min}
                      onChange={(e) =>
                        setBreedForm({
                          ...breedForm,
                          lifespan_min: parseInt(e.target.value),
                        })
                      }
                    />
                  </div>
                  <div>
                    <Label htmlFor="breed-life-max">Vida Max (anos)</Label>
                    <Input
                      id="breed-life-max"
                      type="number"
                      value={breedForm.lifespan_max}
                      onChange={(e) =>
                        setBreedForm({
                          ...breedForm,
                          lifespan_max: parseInt(e.target.value),
                        })
                      }
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="breed-care">Dicas de Cuidado</Label>
                  <Textarea
                    id="breed-care"
                    value={breedForm.care_tips}
                    onChange={(e) =>
                      setBreedForm({ ...breedForm, care_tips: e.target.value })
                    }
                    placeholder="Ex: Precisa de exercícios diários..."
                    rows={3}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="breed-country">País de Origem</Label>
                    <Input
                      id="breed-country"
                      value={breedForm.origin_country}
                      onChange={(e) =>
                        setBreedForm({
                          ...breedForm,
                          origin_country: e.target.value,
                        })
                      }
                      placeholder="Ex: Brasil"
                    />
                  </div>
                  <div>
                    <Label htmlFor="breed-experience">
                      Experiência Recomendada
                    </Label>
                    <Select
                      value={breedForm.recommended_experience}
                      onValueChange={(v) =>
                        setBreedForm({
                          ...breedForm,
                          recommended_experience: v,
                        })
                      }
                    >
                      <SelectTrigger id="breed-experience">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="iniciante">Iniciante</SelectItem>
                        <SelectItem value="intermediario">
                          Intermediário
                        </SelectItem>
                        <SelectItem value="avancada">Avançada</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <Switch
                    id="breed-active"
                    checked={breedForm.is_active}
                    onCheckedChange={(checked) =>
                      setBreedForm({ ...breedForm, is_active: checked })
                    }
                  />
                  <Label htmlFor="breed-active">
                    Raça Ativa (Visível no Sistema)
                  </Label>
                </div>
              </>
            )}
          </div>

          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => setBreedModal({ open: false, mode: "create" })}
              disabled={isGeneratingBreed}
            >
              Cancelar
            </Button>
            <Button onClick={handleSaveBreed} disabled={isGeneratingBreed}>
              {isGeneratingBreed
                ? "🤖 IA Gerando..."
                : breedModal.mode === "create"
                ? "✨ Criar com IA"
                : "Salvar Alterações"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
