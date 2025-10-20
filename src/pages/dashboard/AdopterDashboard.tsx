import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { CompatibilityBadge } from "@/components/ui/compatibility-badge";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { MaskedInput } from "@/components/ui/masked-input";
import { ImageUpload } from "@/components/ui/image-upload";
import { NotificationsDropdown } from "@/components/layout/NotificationsDropdown";
import { AdditionalQuestionsModal } from "@/components/modals/AdditionalQuestionsModal";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import {
  Heart,
  MapPin,
  Clock,
  TrendingUp,
  PawPrint,
  Filter,
  Home,
  Syringe,
  Edit,
  Loader2,
  Info,
} from "lucide-react";
import { calculateCompatibility } from "@/lib/utils/compatibility";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "@/hooks/use-auth";
import { useAdopterData } from "@/hooks/use-adopter-data";
import { usePets } from "@/hooks/use-pets";
import { useBreeds } from "@/hooks/use-breeds";
import { useApplications } from "@/hooks/use-applications";
import { useNotifications } from "@/hooks/use-notifications";
import { useCep } from "@/hooks/use-cep";
import { supabase } from "@/integrations/supabase/client";

// Função para traduzir status das candidaturas
const getStatusLabel = (status: string) => {
  const statusMap = {
    pending: "Pendente",
    approved: "Aprovada",
    rejected: "Rejeitada",
    "more-info-requested": "Mais Informações Solicitadas",
  };
  return statusMap[status as keyof typeof statusMap] || status;
};

// Função para traduzir variante do badge
const getStatusVariant = (status: string) => {
  switch (status) {
    case "approved":
      return "default";
    case "rejected":
      return "destructive";
    case "more-info-requested":
      return "secondary";
    default:
      return "secondary";
  }
};

export default function AdopterDashboard() {
  const { user } = useAuth();
  const { adopter, loading: adopterLoading, updateProfile } = useAdopterData();
  const { pets, loading: petsLoading } = usePets();
  const { breeds, loading: breedsLoading } = useBreeds("dog");
  const {
    applications,
    loading: appsLoading,
    refetch: refetchApplications,
    setApplications,
  } = useApplications("adopter");
  const { notifications: rawNotifications, markAsRead } = useNotifications();
  const { fetchCep, loading: cepLoading } = useCep();

  // Transform notifications to the format expected by NotificationsDropdown
  const notifications = rawNotifications.map((notification) => ({
    id: notification.id,
    title: notification.title,
    message: notification.message,
    timestamp: new Date(notification.created_at).toLocaleDateString("pt-BR"),
    read: notification.is_read,
    type: notification.type,
    related_id: notification.related_id,
    petId: notification.related_id, // Para compatibilidade
  }));

  const [favorites, setFavorites] = useState<string[]>([]);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [adopterAvatar, setAdopterAvatar] = useState<string[]>([]);
  const [questionsModalOpen, setQuestionsModalOpen] = useState(false);
  const [selectedApplicationForQuestions, setSelectedApplicationForQuestions] =
    useState<any>(null);
  const [filters, setFilters] = useState({
    city: "",
    breed: "",
    minAge: 0,
    maxAge: 20,
    size: [] as string[],
    energy: [] as string[],
  });
  const [isSaving, setIsSaving] = useState(false);

  // Edit form state
  const [editFormData, setEditFormData] = useState({
    name: "",
    email: "",
    phone: "",
    // Endereço completo
    cep: "",
    street: "",
    number: "",
    complement: "",
    neighborhood: "",
    city: "",
    state: "",
    // Dados do adotante
    homeType: "",
    spaceM2: 0,
    hasYard: false,
    hoursAwayPerDay: 0,
    budget: 0,
    experienceLevel: "",
    lifestyle: "",
    hasKids: false,
    hasElderly: false,
    hasOtherPets: false,
    allergies: false,
    // Novos campos expandidos
    exerciseTimeAvailable: 1,
    barkingTolerance: "media",
    sheddingTolerance: "media",
    adoptionReason: "",
    socialEnvironment: "moderado",
    hasNearbyVet: true,
    hasPetInsurance: false,
  });

  // Initialize form data when adopter loads
  useEffect(() => {
    if (adopter) {
      console.log("Dados do adopter carregados:", adopter);
      console.log("Profiles:", adopter.profiles);
      console.log("User do auth:", user);
      console.log("Dados específicos do profile:", {
        full_name: adopter.profiles?.full_name,
        email: adopter.profiles?.email,
        phone: adopter.profiles?.phone,
        cep: adopter.profiles?.cep,
        street: adopter.profiles?.street,
        city: adopter.profiles?.city,
      });
      console.log("Novos campos:", {
        exercise_time_available: adopter.exercise_time_available,
        barking_tolerance: adopter.barking_tolerance,
        shedding_tolerance: adopter.shedding_tolerance,
        adoption_reason: adopter.adoption_reason,
        social_environment: adopter.social_environment,
        has_nearby_vet: adopter.has_nearby_vet,
        has_pet_insurance: adopter.has_pet_insurance,
      });

      const formData = {
        name: adopter.profiles?.full_name || "",
        email: adopter.profiles?.email || "",
        phone: adopter.profiles?.phone || "",
        // Endereço - priorizar dados do profile, depois adopter
        cep: adopter.profiles?.cep || adopter.cep || "",
        street: adopter.profiles?.street || adopter.street || "",
        number: adopter.profiles?.number || adopter.number || "",
        complement: adopter.profiles?.complement || adopter.complement || "",
        neighborhood:
          adopter.profiles?.neighborhood || adopter.neighborhood || "",
        city: adopter.profiles?.city || "",
        state: adopter.profiles?.state || adopter.state || "",
        // Dados do adotante
        homeType: adopter.home_type || "",
        spaceM2: adopter.space_m2 || 0,
        hasYard: adopter.has_yard || false,
        hoursAwayPerDay: adopter.hours_away_per_day || 0,
        budget: adopter.budget || 0,
        experienceLevel: adopter.experience_level || "",
        lifestyle: adopter.lifestyle || "",
        hasKids: adopter.has_kids || false,
        hasElderly: adopter.has_elderly || false,
        hasOtherPets: adopter.has_other_pets || false,
        allergies: adopter.allergies || false,
        // Novos campos expandidos com fallback
        exerciseTimeAvailable: adopter.exercise_time_available ?? 1,
        barkingTolerance: adopter.barking_tolerance || "media",
        sheddingTolerance: adopter.shedding_tolerance || "media",
        adoptionReason: adopter.adoption_reason || "",
        socialEnvironment: adopter.social_environment || "moderado",
        hasNearbyVet: adopter.has_nearby_vet ?? true,
        hasPetInsurance: adopter.has_pet_insurance ?? false,
      };

      console.log("Form data preenchido:", formData);
      setEditFormData(formData);
      if (adopter.profiles?.avatar_url) {
        setAdopterAvatar([adopter.profiles.avatar_url]);
      } else {
        setAdopterAvatar([]);
      }
    }
  }, [adopter]);

  // Listen for real-time changes in applications (aprovação/rejeição/reset de perguntas)
  useEffect(() => {
    if (!user || !refetchApplications || !adopter) return;

    console.log("🔊 Setando listener para mudanças em applications...");

    const subscription = supabase
      .channel(`applications_adopter_${adopter.id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "applications",
          filter: `adopter_id=eq.${adopter.id}`,
        },
        async (payload: any) => {
          console.log("🔔 Mudança detectada em applications:", payload);
          console.log("   Payload.new:", payload.new);
          console.log("   Payload.old:", payload.old);
          // Fazer refetch para atualizar os dados
          console.log("⏳ Iniciando refetch...");
          await refetchApplications();
          console.log("✅ Refetch concluído após mudança em tempo real");
        }
      )
      .subscribe();

    return () => {
      console.log("🔌 Desconectando listener de applications");
      subscription.unsubscribe();
    };
  }, [user, refetchApplications, adopter]);

  // Show loading state
  if (adopterLoading || petsLoading || appsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Redirect if no adopter profile
  if (!adopter) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Perfil Incompleto</CardTitle>
            <CardDescription>
              Complete seu perfil de adotante para ver pets disponíveis.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <Link to="/auth/adopter-onboarding">Completar Perfil</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Transform DB data to match expected format
  const transformedAdopter: any = {
    id: adopter.id,
    name: adopter.profiles?.full_name || user?.email || "Usuário",
    email: adopter.profiles?.email || user?.email || "",
    avatar: adopter.profiles?.avatar_url || "",
    // Endereço completo
    cep: adopter.profiles?.cep || adopter.cep || "",
    street: adopter.profiles?.street || adopter.street || "",
    number: adopter.profiles?.number || adopter.number || "",
    complement: adopter.profiles?.complement || adopter.complement || "",
    neighborhood: adopter.profiles?.neighborhood || adopter.neighborhood || "",
    city: adopter.profiles?.city || "",
    state: adopter.profiles?.state || adopter.state || "",
    location: `${adopter.profiles?.city || ""}${
      adopter.profiles?.state ? `, ${adopter.profiles.state}` : ""
    }`,
    fullAddress: [
      adopter.profiles?.street || adopter.street,
      adopter.profiles?.number || adopter.number,
      adopter.profiles?.complement || adopter.complement,
      adopter.profiles?.neighborhood || adopter.neighborhood,
      adopter.profiles?.city,
      adopter.profiles?.state || adopter.state,
      adopter.profiles?.cep || adopter.cep,
    ]
      .filter(Boolean)
      .join(", "),
    createdAt: adopter.created_at,
    homeType: adopter.home_type,
    spaceM2: adopter.space_m2,
    hasYard: adopter.has_yard,
    hoursAwayPerDay: adopter.hours_away_per_day,
    hasKids: adopter.has_kids,
    hasElderly: adopter.has_elderly,
    hasOtherPets: adopter.has_other_pets,
    allergies: adopter.allergies,
    budget: adopter.budget,
    preferences: {
      size: [],
      energy: adopter.preferred_energy || [],
      personality: adopter.preferred_personality || [],
      temperament: adopter.preferred_temperament || [],
    },
    experienceLevel: adopter.experience_level,
    lifestyle: adopter.lifestyle,
    // Novos campos expandidos
    exerciseTimeAvailable: adopter.exercise_time_available,
    barkingTolerance: adopter.barking_tolerance,
    sheddingTolerance: adopter.shedding_tolerance,
    adoptionReason: adopter.adoption_reason,
    socialEnvironment: adopter.social_environment,
    hasNearbyVet: adopter.has_nearby_vet,
    hasPetInsurance: adopter.has_pet_insurance,
  };

  const matches = pets
    .filter((pet: any) => {
      // Verificar se já existe candidatura para este pet
      const hasApplication = applications.some(
        (app) => app.pet_id === pet.id && app.adopter_id === adopter?.id
      );

      // Se já tem candidatura, não mostrar na lista
      if (hasApplication) return false;

      const city = pet.institutions?.city || "";
      const petAge = pet.age_years || 0;
      if (
        filters.city &&
        !city.toLowerCase().includes(filters.city.toLowerCase())
      )
        return false;
      if (
        filters.breed &&
        pet.breed &&
        !pet.breed.toLowerCase().includes(filters.breed.toLowerCase())
      )
        return false;
      if (petAge < filters.minAge || petAge > filters.maxAge) return false;
      if (filters.size.length > 0 && !filters.size.includes(pet.size))
        return false;
      if (filters.energy.length > 0 && !filters.energy.includes(pet.energy))
        return false;
      return true;
    })
    .map((pet: any) => {
      const transformedPet = {
        id: pet.id,
        name: pet.name,
        age: pet.age_years,
        size: pet.size,
        energy: pet.energy,
        personality: pet.personality || [],
        temperament: pet.temperament,
        breed: pet.breed,
        description: pet.description,
        city: pet.institutions?.city || "",
        photos: pet.photos || [],
        institutionId: pet.institution_id,
        institutionName: pet.institutions?.name || "",
        castrated: pet.neutered,
        vaccinated: pet.vaccinated,
        specialNeeds: pet.special_needs,
        goodWithKids: pet.good_with_kids,
        goodWithOtherPets: pet.good_with_other_pets,
        adaptableToApartment: pet.adaptable_to_apartment,
        requiresExperience: pet.requires_experience,
        createdAt: pet.created_at,
      };
      return {
        pet: transformedPet,
        ...calculateCompatibility(transformedPet, transformedAdopter),
      };
    })
    // Mostrar apenas pets com compatibilidade >= 70%
    .filter((m: any) => typeof m.score === "number" && m.score >= 70)
    .sort((a, b) => b.score - a.score);

  const toggleFavorite = (petId: string) => {
    setFavorites((prev) =>
      prev.includes(petId)
        ? prev.filter((id) => id !== petId)
        : [...prev, petId]
    );
  };

  const handleMarkAsRead = (id: string) => {
    const notification = notifications.find((n) => n.id === id);

    markAsRead(id);

    // Se for uma notificação de perguntas adicionais, abrir o modal
    if (
      notification?.type === "additional_info_request" &&
      notification.related_id
    ) {
      // Buscar a aplicação relacionada
      const app = applications.find(
        (a: any) => a.id === notification.related_id
      );
      if (app) {
        setSelectedApplicationForQuestions(app);
        setQuestionsModalOpen(true);
      }
    }
  };

  const handleQuestionsSubmit = (answers: Record<string, string>) => {
    console.log("Respostas enviadas:", answers);
    // Aqui você enviaria para o backend
  };

  const getPetNameById = (petId: string) => {
    const allPets = matches.map((m) => m.pet);
    const pet = allPets.find((p) => p.id === petId);
    return pet?.name || "Pet";
  };

  const handleApplyForPet = async (petId: string) => {
    if (!user || !adopter) {
      toast.error("Erro: usuário não encontrado");
      return;
    }

    // Verificar se já existe uma candidatura para este pet
    const existingApplication = applications.find(
      (app) => app.pet_id === petId && app.adopter_id === adopter.id
    );

    if (existingApplication) {
      toast.info("Você já se candidatou para este pet!");
      return;
    }

    // Buscar o score da candidatura nos matches calculados
    const matchData = matches.find((m) => m.pet.id === petId);
    const compatibilityScore = matchData?.score || 0;

    try {
      const { error } = await supabase.from("applications").insert({
        pet_id: petId,
        adopter_id: adopter.id,
        status: "pending",
        motivation: "Gostaria de adotar este pet!",
        compatibility_score: Math.round(compatibilityScore),
        created_at: new Date().toISOString(),
      });

      if (error) {
        console.error("Erro ao criar candidatura:", error);
        toast.error("Erro ao enviar candidatura: " + error.message);
        return;
      }

      toast.success("Candidatura enviada com sucesso!");

      // Atualizar lista de candidaturas para que o filtro funcione
      if (refetchApplications) {
        refetchApplications();
      }
    } catch (error) {
      console.error("Erro ao enviar candidatura:", error);
      toast.error("Erro inesperado ao enviar candidatura");
    }
  };

  const handleAnswerQuestions = async (answers: Record<string, string>) => {
    if (!selectedApplicationForQuestions) return;

    try {
      // Atualizar as respostas nas perguntas
      const updatedQuestions =
        selectedApplicationForQuestions.additional_questions.map((q: any) => ({
          ...q,
          answer: answers[q.id] || "",
        }));

      // Buscar dados da aplicação para notificar a instituição
      const { data: appData, error: fetchError } = await supabase
        .from("applications")
        .select(
          `
          *,
          pets!inner(
            name,
            institution_id,
            institutions:institution_id(user_id)
          )
        `
        )
        .eq("id", selectedApplicationForQuestions.id)
        .single();

      if (fetchError || !appData) {
        console.error("Erro ao buscar aplicação:", fetchError);
        toast.error("Erro ao buscar dados da aplicação");
        return;
      }

      console.log("🔍 Preparando UPDATE com dados:");
      console.log("   - ID:", selectedApplicationForQuestions.id);
      console.log("   - ID Type:", typeof selectedApplicationForQuestions.id);
      console.log("   - additional_questions:", updatedQuestions);
      console.log("   - additional_questions_answered:", true);

      // Verificar se o registro existe
      const { data: existingApp } = await supabase
        .from("applications")
        .select("id")
        .eq("id", selectedApplicationForQuestions.id)
        .maybeSingle();

      console.log("🔎 Registro encontrado antes do UPDATE:", existingApp);

      const { error, data: updateResult } = await supabase
        .from("applications")
        .update({
          additional_questions: updatedQuestions,
          additional_questions_answered: true,
          updated_at: new Date().toISOString(),
        })
        .eq("id", selectedApplicationForQuestions.id)
        .select();

      if (error) {
        console.error("❌ ERRO GRAVE ao atualizar!");
        console.error("Detalhes:", JSON.stringify(error, null, 2));
        console.error("Code:", error.code);
        console.error("Message:", error.message);
        console.error("Hint:", (error as any).hint);
        console.error("Details:", (error as any).details);
        toast.error("❌ ERRO ao enviar respostas: " + error.message);
        return;
      }

      console.log("✅ Respostas salvas com sucesso no DB!");
      console.log("📝 Respostas enviadas:", updatedQuestions);
      console.log("📊 UPDATE executado com sucesso");
      console.log("🔍 Resultado do UPDATE (o que foi salvo):", updateResult);

      // Marcar a notificação relacionada como lida (sincronizar status)
      const relatedNotification = notifications.find(
        (n: any) =>
          n.related_id === selectedApplicationForQuestions.id &&
          n.type === "additional_info_request"
      );
      if (relatedNotification) {
        await markAsRead(relatedNotification.id);
      }

      // Criar notificação para a instituição
      await supabase.from("notifications").insert({
        user_id: appData.pets.institutions.user_id,
        type: "additional_info_response",
        title: "Informações Adicionais Respondidas",
        message: `O adotante respondeu as perguntas sobre a candidatura para ${appData.pets.name}`,
        related_id: selectedApplicationForQuestions.id,
        is_read: false,
      });

      toast.success("Respostas enviadas com sucesso!");

      // Recarregar candidaturas (esperar conclusão antes de fechar modal)
      if (refetchApplications) {
        console.log("🔄 Iniciando refetch das candidaturas...");
        await refetchApplications();
        console.log("✅ Refetch concluído. Applications:", applications);
      }

      // Aguardar um pouco para garantir sincronização
      await new Promise((resolve) => setTimeout(resolve, 500));

      setQuestionsModalOpen(false);
      setSelectedApplicationForQuestions(null);
    } catch (error) {
      console.error("Erro ao enviar respostas:", error);
      toast.error("Erro inesperado ao enviar respostas");
    }
  };

  const handleCepBlur = async () => {
    const cep = editFormData.cep;
    if (cep && cep.length === 9) {
      const data = await fetchCep(cep);
      if (data) {
        setEditFormData({
          ...editFormData,
          street: data.logradouro,
          neighborhood: data.bairro,
          city: data.localidade,
          state: data.uf,
          complement: data.complemento || editFormData.complement,
        });
      }
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container-custom py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Avatar className="h-12 w-12">
                <AvatarImage src={transformedAdopter.avatar} />
                <AvatarFallback className="bg-primary text-primary-foreground">
                  <Heart className="h-6 w-6" />
                </AvatarFallback>
              </Avatar>
              <div>
                <h1 className="text-2xl font-bold">Adota Match</h1>
                <p className="text-sm text-muted-foreground">
                  Bem-vindo, {transformedAdopter.name}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <NotificationsDropdown
                notifications={notifications}
                onMarkAsRead={handleMarkAsRead}
              />
              <Button variant="outline" asChild>
                <Link to="/">Voltar</Link>
              </Button>
            </div>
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
                    <AvatarImage src={transformedAdopter.avatar} />
                    <AvatarFallback className="text-lg bg-primary text-primary-foreground">
                      {transformedAdopter.name &&
                      transformedAdopter.name.length > 0
                        ? transformedAdopter.name[0].toUpperCase()
                        : "U"}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="font-semibold">
                      {transformedAdopter.name}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {transformedAdopter.email}
                    </div>
                  </div>
                </div>

                <Separator />

                <div className="space-y-4">
                  <div className="flex items-center gap-3 text-sm">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <div className="flex flex-col">
                      <span>{transformedAdopter.location}</span>
                      {transformedAdopter.fullAddress && (
                        <span className="text-xs text-muted-foreground">
                          {transformedAdopter.fullAddress}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span>
                      {transformedAdopter.hoursAwayPerDay}h fora de casa/dia
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <TrendingUp className="h-4 w-4 text-muted-foreground" />
                    <span>
                      {transformedAdopter.spaceM2}m² •{" "}
                      {transformedAdopter.homeType}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <Home className="h-4 w-4 text-muted-foreground" />
                    <span>
                      {transformedAdopter.hasYard
                        ? "Com quintal"
                        : "Sem quintal"}
                    </span>
                  </div>
                  {/* Mostrar informações adicionais se disponíveis */}
                  {transformedAdopter.exerciseTimeAvailable && (
                    <div className="flex items-center gap-3 text-sm">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <span>
                        {transformedAdopter.exerciseTimeAvailable}h de
                        exercício/dia
                      </span>
                    </div>
                  )}
                  {transformedAdopter.adoptionReason && (
                    <div className="flex items-start gap-3 text-sm">
                      <Heart className="h-4 w-4 text-muted-foreground mt-0.5" />
                      <span className="line-clamp-2">
                        {transformedAdopter.adoptionReason}
                      </span>
                    </div>
                  )}
                </div>

                <Separator />

                <div>
                  <h4 className="font-semibold mb-3">Preferências</h4>
                  <div className="space-y-2">
                    <div>
                      <div className="text-xs text-muted-foreground mb-1">
                        Porte
                      </div>
                      <div className="flex gap-2 flex-wrap">
                        {transformedAdopter.preferences.size.length > 0 ? (
                          transformedAdopter.preferences.size.map((size) => (
                            <Badge
                              key={size}
                              variant="secondary"
                              className="capitalize"
                            >
                              {size}
                            </Badge>
                          ))
                        ) : (
                          <span className="text-xs text-muted-foreground">
                            Nenhuma preferência definida
                          </span>
                        )}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground mb-1">
                        Energia
                      </div>
                      <div className="flex gap-2 flex-wrap">
                        {transformedAdopter.preferences.energy.map((energy) => (
                          <Badge
                            key={energy}
                            variant="secondary"
                            className="capitalize"
                          >
                            {energy}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground mb-1">
                        Experiência
                      </div>
                      <Badge variant="outline" className="capitalize">
                        {transformedAdopter.experienceLevel}
                      </Badge>
                    </div>
                  </div>
                </div>

                <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
                  <DialogTrigger asChild>
                    <Button className="w-full gap-2" variant="outline">
                      <Edit className="h-4 w-4" />
                      Editar Perfil
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>Editar Perfil</DialogTitle>
                      <DialogDescription>
                        Atualize suas informações e preferências para melhorar
                        seus matches
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-6 py-4">
                      <div>
                        <Label className="mb-3 block">Foto de Perfil</Label>
                        <ImageUpload
                          images={adopterAvatar}
                          onChange={setAdopterAvatar}
                          maxImages={1}
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="name">Nome</Label>
                          <Input
                            id="name"
                            value={editFormData.name}
                            onChange={(e) =>
                              setEditFormData({
                                ...editFormData,
                                name: e.target.value,
                              })
                            }
                          />
                        </div>
                        <div>
                          <Label htmlFor="email">Email</Label>
                          <Input
                            id="email"
                            type="email"
                            value={editFormData.email}
                            onChange={(e) =>
                              setEditFormData({
                                ...editFormData,
                                email: e.target.value,
                              })
                            }
                          />
                        </div>
                        <div>
                          <Label htmlFor="phone">Telefone</Label>
                          <MaskedInput
                            id="phone"
                            mask="phone"
                            value={editFormData.phone}
                            onChange={(e: any) =>
                              setEditFormData({
                                ...editFormData,
                                phone: e.target.value,
                              })
                            }
                          />
                        </div>
                        <div>
                          <Label htmlFor="cep">CEP</Label>
                          <div className="relative">
                            <MaskedInput
                              id="cep"
                              mask="cep"
                              placeholder="XXXXX-XXX"
                              value={editFormData.cep}
                              onChange={(e) =>
                                setEditFormData({
                                  ...editFormData,
                                  cep: e.target.value,
                                })
                              }
                              onBlur={handleCepBlur}
                            />
                            {cepLoading && (
                              <Loader2 className="absolute right-3 top-3 h-4 w-4 animate-spin" />
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-4">
                        <div className="col-span-2">
                          <Label htmlFor="street">Endereço</Label>
                          <Input
                            id="street"
                            placeholder="Rua, Avenida..."
                            value={editFormData.street}
                            onChange={(e) =>
                              setEditFormData({
                                ...editFormData,
                                street: e.target.value,
                              })
                            }
                          />
                        </div>
                        <div>
                          <Label htmlFor="number">Número</Label>
                          <Input
                            id="number"
                            placeholder="123"
                            value={editFormData.number}
                            onChange={(e) =>
                              setEditFormData({
                                ...editFormData,
                                number: e.target.value,
                              })
                            }
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="complement">
                            Complemento (opcional)
                          </Label>
                          <Input
                            id="complement"
                            placeholder="Apto 101, Bloco A..."
                            value={editFormData.complement}
                            onChange={(e) =>
                              setEditFormData({
                                ...editFormData,
                                complement: e.target.value,
                              })
                            }
                          />
                        </div>
                        <div>
                          <Label htmlFor="neighborhood">Bairro</Label>
                          <Input
                            id="neighborhood"
                            placeholder="Centro"
                            value={editFormData.neighborhood}
                            onChange={(e) =>
                              setEditFormData({
                                ...editFormData,
                                neighborhood: e.target.value,
                              })
                            }
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-4">
                        <div className="col-span-2">
                          <Label htmlFor="city">Cidade</Label>
                          <Input
                            id="city"
                            placeholder="Ex: Rio de Janeiro, Brasília, etc"
                            value={editFormData.city}
                            onChange={(e) =>
                              setEditFormData({
                                ...editFormData,
                                city: e.target.value,
                              })
                            }
                          />
                        </div>
                        <div>
                          <Label htmlFor="state">Estado</Label>
                          <Input
                            id="state"
                            placeholder="SP"
                            maxLength={2}
                            value={editFormData.state}
                            onChange={(e) =>
                              setEditFormData({
                                ...editFormData,
                                state: e.target.value.toUpperCase(),
                              })
                            }
                          />
                        </div>
                      </div>

                      <Separator />

                      <div className="space-y-4">
                        <h4 className="font-semibold">Moradia</h4>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="homeType">Tipo de Moradia</Label>
                            <Select
                              value={editFormData.homeType}
                              onValueChange={(value) =>
                                setEditFormData({
                                  ...editFormData,
                                  homeType: value,
                                })
                              }
                            >
                              <SelectTrigger id="homeType">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="apartamento">
                                  Apartamento
                                </SelectItem>
                                <SelectItem value="casa">Casa</SelectItem>
                                <SelectItem value="sitio">Sítio</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <Label htmlFor="spaceM2">Espaço (m²)</Label>
                            <Input
                              id="spaceM2"
                              type="number"
                              value={editFormData.spaceM2}
                              onChange={(e) =>
                                setEditFormData({
                                  ...editFormData,
                                  spaceM2: parseInt(e.target.value) || 0,
                                })
                              }
                            />
                          </div>
                        </div>

                        <div className="flex items-center space-x-2">
                          <Checkbox
                            id="hasYard"
                            checked={editFormData.hasYard}
                            onCheckedChange={(checked) =>
                              setEditFormData({
                                ...editFormData,
                                hasYard: !!checked,
                              })
                            }
                          />
                          <Label htmlFor="hasYard">Tem quintal</Label>
                        </div>
                      </div>

                      <div>
                        <Label htmlFor="hoursAwayPerDay">
                          Horas fora de casa por dia
                        </Label>
                        <Input
                          id="hoursAwayPerDay"
                          type="number"
                          min="0"
                          max="24"
                          value={editFormData.hoursAwayPerDay}
                          onChange={(e) =>
                            setEditFormData({
                              ...editFormData,
                              hoursAwayPerDay: parseInt(e.target.value) || 0,
                            })
                          }
                        />
                      </div>

                      <div>
                        <Label htmlFor="budget">Orçamento mensal (R$)</Label>
                        <Input
                          id="budget"
                          type="number"
                          value={editFormData.budget}
                          onChange={(e) =>
                            setEditFormData({
                              ...editFormData,
                              budget: parseInt(e.target.value) || 0,
                            })
                          }
                        />
                      </div>

                      <div>
                        <Label htmlFor="experienceLevel">
                          Nível de Experiência
                        </Label>
                        <Select
                          value={editFormData.experienceLevel}
                          onValueChange={(value) =>
                            setEditFormData({
                              ...editFormData,
                              experienceLevel: value,
                            })
                          }
                        >
                          <SelectTrigger id="experienceLevel">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="nenhuma">Nenhuma</SelectItem>
                            <SelectItem value="basica">Básica</SelectItem>
                            <SelectItem value="intermediaria">
                              Intermediária
                            </SelectItem>
                            <SelectItem value="avancada">Avançada</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label htmlFor="lifestyle">Estilo de Vida</Label>
                        <Select
                          value={editFormData.lifestyle}
                          onValueChange={(value) =>
                            setEditFormData({
                              ...editFormData,
                              lifestyle: value,
                            })
                          }
                        >
                          <SelectTrigger id="lifestyle">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="sedentario">
                              Sedentário
                            </SelectItem>
                            <SelectItem value="moderado">Moderado</SelectItem>
                            <SelectItem value="ativo">Ativo</SelectItem>
                            <SelectItem value="muito-ativo">
                              Muito Ativo
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            id="hasKids"
                            checked={editFormData.hasKids}
                            onCheckedChange={(checked) =>
                              setEditFormData({
                                ...editFormData,
                                hasKids: !!checked,
                              })
                            }
                          />
                          <Label htmlFor="hasKids">Tem crianças</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            id="hasElderly"
                            checked={editFormData.hasElderly}
                            onCheckedChange={(checked) =>
                              setEditFormData({
                                ...editFormData,
                                hasElderly: !!checked,
                              })
                            }
                          />
                          <Label htmlFor="hasElderly">Tem idosos</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            id="hasOtherPets"
                            checked={editFormData.hasOtherPets}
                            onCheckedChange={(checked) =>
                              setEditFormData({
                                ...editFormData,
                                hasOtherPets: !!checked,
                              })
                            }
                          />
                          <Label htmlFor="hasOtherPets">Tem outros pets</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            id="allergies"
                            checked={editFormData.allergies}
                            onCheckedChange={(checked) =>
                              setEditFormData({
                                ...editFormData,
                                allergies: !!checked,
                              })
                            }
                          />
                          <Label htmlFor="allergies">Alergias</Label>
                        </div>
                      </div>

                      <Separator />

                      <div className="space-y-4">
                        <h4 className="font-semibold">
                          Cuidados & Tolerâncias
                        </h4>

                        <div>
                          <Label htmlFor="exerciseTimeAvailable">
                            Tempo Disponível para Exercícios/Passeios
                            (horas/dia)
                          </Label>
                          <Input
                            id="exerciseTimeAvailable"
                            type="number"
                            min="0"
                            max="8"
                            step="0.5"
                            value={editFormData.exerciseTimeAvailable}
                            onChange={(e) =>
                              setEditFormData({
                                ...editFormData,
                                exerciseTimeAvailable:
                                  parseFloat(e.target.value) || 0,
                              })
                            }
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="barkingTolerance">
                              Tolerância a Latidos
                            </Label>
                            <Select
                              value={editFormData.barkingTolerance}
                              onValueChange={(value) =>
                                setEditFormData({
                                  ...editFormData,
                                  barkingTolerance: value,
                                })
                              }
                            >
                              <SelectTrigger id="barkingTolerance">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="baixa">Baixa</SelectItem>
                                <SelectItem value="media">Média</SelectItem>
                                <SelectItem value="alta">Alta</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>

                          <div>
                            <Label htmlFor="sheddingTolerance">
                              Tolerância a Queda de Pelo
                            </Label>
                            <Select
                              value={editFormData.sheddingTolerance}
                              onValueChange={(value) =>
                                setEditFormData({
                                  ...editFormData,
                                  sheddingTolerance: value,
                                })
                              }
                            >
                              <SelectTrigger id="sheddingTolerance">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="baixa">Baixa</SelectItem>
                                <SelectItem value="media">Média</SelectItem>
                                <SelectItem value="alta">Alta</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                        <div>
                          <Label htmlFor="socialEnvironment">
                            Ambiente Social
                          </Label>
                          <Select
                            value={editFormData.socialEnvironment}
                            onValueChange={(value) =>
                              setEditFormData({
                                ...editFormData,
                                socialEnvironment: value,
                              })
                            }
                          >
                            <SelectTrigger id="socialEnvironment">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="calmo">
                                Calmo - Poucas visitas
                              </SelectItem>
                              <SelectItem value="moderado">
                                Moderado - Visitas ocasionais
                              </SelectItem>
                              <SelectItem value="agitado">
                                Agitado - Muitas visitas
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div>
                          <Label htmlFor="adoptionReason">
                            Motivo da Adoção
                          </Label>
                          <textarea
                            id="adoptionReason"
                            className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                            placeholder="Ex: Busco companhia, quero um amigo para meus filhos..."
                            value={editFormData.adoptionReason}
                            onChange={(e) =>
                              setEditFormData({
                                ...editFormData,
                                adoptionReason: e.target.value,
                              })
                            }
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="flex items-center space-x-2">
                            <Checkbox
                              id="hasNearbyVet"
                              checked={editFormData.hasNearbyVet}
                              onCheckedChange={(checked) =>
                                setEditFormData({
                                  ...editFormData,
                                  hasNearbyVet: !!checked,
                                })
                              }
                            />
                            <Label htmlFor="hasNearbyVet">
                              Tenho clínica veterinária próxima
                            </Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Checkbox
                              id="hasPetInsurance"
                              checked={editFormData.hasPetInsurance}
                              onCheckedChange={(checked) =>
                                setEditFormData({
                                  ...editFormData,
                                  hasPetInsurance: !!checked,
                                })
                              }
                            />
                            <Label htmlFor="hasPetInsurance">
                              Tenho/Pretendo plano de saúde pet
                            </Label>
                          </div>
                        </div>
                      </div>

                      <Button
                        className="w-full"
                        disabled={isSaving}
                        onClick={async () => {
                          setIsSaving(true);

                          const profileData = {
                            full_name: editFormData.name,
                            email: editFormData.email,
                            phone: editFormData.phone,
                            // Endereço completo
                            cep: editFormData.cep,
                            street: editFormData.street,
                            number: editFormData.number,
                            complement: editFormData.complement || null,
                            neighborhood: editFormData.neighborhood,
                            city: editFormData.city,
                            state: editFormData.state,
                            avatar_url: adopterAvatar[0] || null,
                          };

                          const adopterData = {
                            home_type: editFormData.homeType,
                            space_m2: editFormData.spaceM2,
                            has_yard: editFormData.hasYard,
                            hours_away_per_day: editFormData.hoursAwayPerDay,
                            budget: editFormData.budget,
                            experience_level: editFormData.experienceLevel,
                            lifestyle: editFormData.lifestyle,
                            has_kids: editFormData.hasKids,
                            has_elderly: editFormData.hasElderly,
                            has_other_pets: editFormData.hasOtherPets,
                            allergies: editFormData.allergies,
                            // Novos campos expandidos
                            exercise_time_available:
                              editFormData.exerciseTimeAvailable,
                            barking_tolerance: editFormData.barkingTolerance,
                            shedding_tolerance: editFormData.sheddingTolerance,
                            adoption_reason: editFormData.adoptionReason,
                            social_environment: editFormData.socialEnvironment,
                            has_nearby_vet: editFormData.hasNearbyVet,
                            has_pet_insurance: editFormData.hasPetInsurance,
                          };

                          const result = await updateProfile(
                            profileData,
                            adopterData
                          );

                          setIsSaving(false);

                          if (result.success) {
                            toast.success("Perfil atualizado com sucesso!");
                            setEditDialogOpen(false);
                          } else {
                            toast.error(
                              `Erro ao atualizar perfil: ${result.error}`
                            );
                          }
                        }}
                      >
                        {isSaving ? (
                          <>
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            Salvando...
                          </>
                        ) : (
                          "Salvar Alterações"
                        )}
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
                <CardDescription>
                  Acompanhe o status das suas solicitações
                </CardDescription>
              </CardHeader>
              <CardContent>
                {applications.length > 0 ? (
                  <div className="space-y-4">
                    {applications.map((app: any) => {
                      const pet = app.pets;
                      const institution = pet?.institutions;
                      const hasUnansweredQuestions =
                        app.additional_questions_requested &&
                        !app.additional_questions_answered;

                      // Debug: Log para verificar fotos
                      console.log(`🖼️ [${pet?.name}] pet.photos:`, pet?.photos);

                      return (
                        <div
                          key={app.id}
                          className="p-4 border rounded-lg hover:bg-muted/50 transition-colors space-y-3"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                              <Avatar className="h-12 w-12">
                                <AvatarImage
                                  src={pet?.photos?.[0] || ""}
                                  alt={pet?.name}
                                  onError={(e) => {
                                    console.error(
                                      "❌ Erro ao carregar imagem de",
                                      pet?.name,
                                      ":",
                                      e
                                    );
                                  }}
                                />
                                <AvatarFallback>
                                  <PawPrint className="h-6 w-6" />
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <div className="font-semibold">{pet?.name}</div>
                                <div className="text-sm text-muted-foreground">
                                  {institution?.name}
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-3">
                              <CompatibilityBadge
                                score={app.compatibility_score || 0}
                              />
                              <Badge
                                variant={getStatusVariant(app.status)}
                                className="capitalize"
                              >
                                {getStatusLabel(app.status)}
                              </Badge>
                            </div>
                          </div>

                          {/* Status de Perguntas Adicionais */}
                          {app.additional_questions_requested && (
                            <div className="flex items-center justify-between pt-2 border-t">
                              <div className="flex items-center gap-2">
                                <Badge
                                  variant={
                                    hasUnansweredQuestions
                                      ? "destructive"
                                      : "default"
                                  }
                                  className="gap-1"
                                >
                                  <Info className="h-3 w-3" />
                                  {hasUnansweredQuestions
                                    ? "Perguntas pendentes"
                                    : "Perguntas respondidas"}
                                </Badge>
                              </div>
                              {hasUnansweredQuestions && (
                                <Button
                                  size="sm"
                                  onClick={() => {
                                    setSelectedApplicationForQuestions(app);
                                    setQuestionsModalOpen(true);
                                  }}
                                >
                                  Responder
                                </Button>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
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
                      Pets que combinam com seu perfil ordenados por
                      compatibilidade
                    </CardDescription>
                    <div className="mt-2 text-xs text-muted-foreground">
                      <strong>Atenção:</strong> somente pets com
                      <span className="font-semibold">
                        {" "}
                        compatibilidade &gt;= 70%
                      </span>
                      &nbsp;são exibidos aqui. Ajuste seus filtros para ver mais
                      resultados.
                    </div>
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
                          <Select
                            onValueChange={(val) =>
                              setFilters({
                                ...filters,
                                city: val === "__ALL__" ? "" : val,
                              })
                            }
                            value={filters.city}
                          >
                            <SelectTrigger id="filter-city">
                              <SelectValue placeholder="Selecione a cidade" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="__ALL__">Todas</SelectItem>
                              {Array.from(
                                new Set(
                                  // combinar: cidades dos pets, cidade do adotante e lista padrão
                                  [
                                    ...pets.map(
                                      (p: any) => p.institutions?.city || ""
                                    ),
                                    transformedAdopter.city || "",
                                    "São Paulo",
                                    "Rio de Janeiro",
                                    "Belo Horizonte",
                                    "Salvador",
                                    "Curitiba",
                                  ]
                                )
                              )
                                .filter(Boolean)
                                .sort()
                                .map((city) => (
                                  <SelectItem key={city} value={city}>
                                    {city}
                                  </SelectItem>
                                ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <div>
                          <Label htmlFor="filter-breed">Raça</Label>
                          <Select
                            onValueChange={(val) =>
                              setFilters({
                                ...filters,
                                breed: val === "__ALL__" ? "" : val,
                              })
                            }
                            value={filters.breed}
                          >
                            <SelectTrigger id="filter-breed">
                              <SelectValue placeholder="Selecione a raça" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="__ALL__">Todas</SelectItem>
                              {breedsLoading ? (
                                <SelectItem value="loading">
                                  Carregando...
                                </SelectItem>
                              ) : breeds.length === 0 ? (
                                <SelectItem value="none">
                                  Nenhuma raça disponível
                                </SelectItem>
                              ) : (
                                breeds.map((breed: any) => (
                                  <SelectItem key={breed.id} value={breed.name}>
                                    {breed.name}
                                  </SelectItem>
                                ))
                              )}
                            </SelectContent>
                          </Select>
                        </div>

                        <div>
                          <Label>
                            Idade (anos): {filters.minAge} - {filters.maxAge}
                          </Label>
                          <div className="pt-2 space-y-2">
                            <div className="flex gap-4">
                              <Input
                                type="number"
                                min="0"
                                max="20"
                                value={filters.minAge}
                                onChange={(e) =>
                                  setFilters({
                                    ...filters,
                                    minAge: Number(e.target.value),
                                  })
                                }
                                className="w-20"
                              />
                              <span className="text-muted-foreground">até</span>
                              <Input
                                type="number"
                                min="0"
                                max="20"
                                value={filters.maxAge}
                                onChange={(e) =>
                                  setFilters({
                                    ...filters,
                                    maxAge: Number(e.target.value),
                                  })
                                }
                                className="w-20"
                              />
                            </div>
                          </div>
                        </div>

                        <div>
                          <Label className="mb-3 block">Porte</Label>
                          <div className="space-y-2">
                            {["pequeno", "medio", "grande"].map((size) => (
                              <div
                                key={size}
                                className="flex items-center space-x-2"
                              >
                                <Checkbox
                                  id={`size-${size}`}
                                  checked={filters.size.includes(size)}
                                  onCheckedChange={(checked) => {
                                    if (checked) {
                                      setFilters({
                                        ...filters,
                                        size: [...filters.size, size],
                                      });
                                    } else {
                                      setFilters({
                                        ...filters,
                                        size: filters.size.filter(
                                          (s) => s !== size
                                        ),
                                      });
                                    }
                                  }}
                                />
                                <Label
                                  htmlFor={`size-${size}`}
                                  className="capitalize cursor-pointer"
                                >
                                  {size}
                                </Label>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div>
                          <Label className="mb-3 block">Energia</Label>
                          <div className="space-y-2">
                            {["baixa", "media", "alta"].map((energy) => (
                              <div
                                key={energy}
                                className="flex items-center space-x-2"
                              >
                                <Checkbox
                                  id={`energy-${energy}`}
                                  checked={filters.energy.includes(energy)}
                                  onCheckedChange={(checked) => {
                                    if (checked) {
                                      setFilters({
                                        ...filters,
                                        energy: [...filters.energy, energy],
                                      });
                                    } else {
                                      setFilters({
                                        ...filters,
                                        energy: filters.energy.filter(
                                          (e) => e !== energy
                                        ),
                                      });
                                    }
                                  }}
                                />
                                <Label
                                  htmlFor={`energy-${energy}`}
                                  className="capitalize cursor-pointer"
                                >
                                  {energy}
                                </Label>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                {matches.length > 0 ? (
                  <div className="space-y-4">
                    {matches.map(({ pet, score }) => (
                      <Card key={pet.id} className="hover-lift overflow-hidden">
                        <div className="grid md:grid-cols-[300px_1fr] gap-4">
                          <Carousel className="w-full">
                            <CarouselContent>
                              {pet.photos.map((photo, index) => (
                                <CarouselItem key={index}>
                                  <div className="relative h-64 md:h-full">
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

                          <CardContent className="py-4">
                            <div className="flex items-start justify-between mb-3">
                              <div>
                                <h3 className="font-semibold text-xl">
                                  {pet.name}
                                </h3>
                                <p className="text-sm text-muted-foreground">
                                  {pet.age} {pet.age === 1 ? "ano" : "anos"} •{" "}
                                  {pet.breed || "SRD"}
                                </p>
                              </div>
                              <div className="flex items-center gap-2">
                                <CompatibilityBadge score={score} showLabel />
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  onClick={() => toggleFavorite(pet.id)}
                                >
                                  <Heart
                                    className={`h-5 w-5 ${
                                      favorites.includes(pet.id)
                                        ? "fill-red-500 text-red-500"
                                        : ""
                                    }`}
                                  />
                                </Button>
                              </div>
                            </div>

                            <p className="text-sm mb-4 line-clamp-2">
                              {pet.description}
                            </p>

                            <div className="flex flex-wrap gap-2 mb-4">
                              <Badge variant="outline" className="capitalize">
                                {pet.size}
                              </Badge>
                              <Badge variant="outline" className="capitalize">
                                {pet.energy} energia
                              </Badge>
                              <Badge variant="outline" className="capitalize">
                                {pet.temperament}
                              </Badge>
                              {pet.specialNeeds !== "nenhuma" && (
                                <Badge variant="secondary">
                                  {pet.specialNeeds}
                                </Badge>
                              )}
                            </div>

                            <div className="flex items-center gap-4 text-xs text-muted-foreground mb-4">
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
                              {pet.vaccinated && (
                                <div className="flex items-center gap-1">
                                  <Syringe className="h-3 w-3" />
                                  Vacinado
                                </div>
                              )}
                            </div>

                            <div className="flex items-center gap-3 mb-4">
                              {pet.goodWithKids && (
                                <Heart className="h-4 w-4 text-pink-500" />
                              )}
                              {pet.goodWithOtherPets && (
                                <PawPrint className="h-4 w-4 text-blue-500" />
                              )}
                              {pet.adaptableToApartment && (
                                <Home className="h-4 w-4 text-green-500" />
                              )}
                            </div>

                            <Button
                              className="w-full gap-2"
                              onClick={() => handleApplyForPet(pet.id)}
                            >
                              <Heart className="h-4 w-4" />
                              Candidatar-se
                            </Button>
                          </CardContent>
                        </div>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <EmptyState
                    icon={PawPrint}
                    title="Nenhum pet compatível encontrado"
                    description="Tente ajustar os filtros ou aguarde novos pets serem cadastrados"
                  />
                )}
              </CardContent>
            </Card>
          </main>
        </div>
      </div>

      {/* Modal de Perguntas Adicionais */}
      {selectedApplicationForQuestions && (
        <AdditionalQuestionsModal
          open={questionsModalOpen}
          onOpenChange={setQuestionsModalOpen}
          petName={selectedApplicationForQuestions.pets?.name || "Pet"}
          questions={selectedApplicationForQuestions.additional_questions || []}
          onSubmit={handleAnswerQuestions}
        />
      )}
    </div>
  );
}
