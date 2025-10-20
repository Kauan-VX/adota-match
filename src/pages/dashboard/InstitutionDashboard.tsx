import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { AdopterAvatar } from "@/components/ui/adopter-avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatCard } from "@/components/ui/stat-card";
import { CompatibilityBadge } from "@/components/ui/compatibility-badge";
import { NotificationsDropdown } from "@/components/layout/NotificationsDropdown";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { MaskedInput } from "@/components/ui/masked-input";
import { MultipleImageUpload } from "@/components/ui/multiple-image-upload";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import {
  Building2,
  PawPrint,
  Users,
  TrendingUp,
  Plus,
  CheckCircle,
  XCircle,
  Info,
  Edit,
  Heart,
  MapPin,
  Calendar,
  Syringe,
  Home,
  Loader2,
  Check,
} from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "@/hooks/use-auth";
import { useInstitutionData } from "@/hooks/use-institution-data";
import { usePets } from "@/hooks/use-pets";
import { useApplications } from "@/hooks/use-applications";
import { useNotifications } from "@/hooks/use-notifications";
import { useBreeds } from "@/hooks/use-breeds";
import { supabase } from "@/integrations/supabase/client";

export default function InstitutionDashboard() {
  const { user } = useAuth();
  const { institution, loading: institutionLoading } = useInstitutionData();
  const {
    pets,
    loading: petsLoading,
    refetch: refetchPets,
  } = usePets(institution?.id);
  const {
    applications,
    loading: appsLoading,
    refetch: refetchApplications,
  } = useApplications("institution");
  const { notifications: rawNotifications, markAsRead } = useNotifications();
  const { breeds, loading: breedsLoading } = useBreeds("dog"); // Pode ser dinâmico depois

  // Transform notifications to the format expected by NotificationsDropdown
  const notifications = rawNotifications.map((notification) => ({
    id: notification.id,
    title: notification.title,
    message: notification.message,
    timestamp: new Date(notification.created_at).toLocaleDateString("pt-BR"),
    read: notification.is_read,
    type: notification.type,
    related_id: notification.related_id,
  }));

  const [addPetDialogOpen, setAddPetDialogOpen] = useState(false);
  const [editPetDialogOpen, setEditPetDialogOpen] = useState(false);
  const [editProfileDialogOpen, setEditProfileDialogOpen] = useState(false);
  const [candidatesDialogOpen, setCandidatesDialogOpen] = useState(false);
  const [selectedPet, setSelectedPet] = useState<any>(null);
  const [selectedApp, setSelectedApp] = useState<string | null>(null);
  const [actionType, setActionType] = useState<
    "approve" | "reject" | "info" | null
  >(null);
  const [infoMessage, setInfoMessage] = useState("");
  const [additionalQuestions, setAdditionalQuestions] = useState<string[]>([
    "",
  ]);

  // Estado para modal de visualização de respostas
  const [viewAnswersDialogOpen, setViewAnswersDialogOpen] = useState(false);
  const [selectedApplicationForAnswers, setSelectedApplicationForAnswers] =
    useState<any>(null);

  // Estado para filtro de pets
  const [petFilter, setPetFilter] = useState<"all" | "available" | "adopted">(
    "all"
  );

  const [newPetImages, setNewPetImages] = useState<string[]>([]);
  const [institutionAvatar, setInstitutionAvatar] = useState<string[]>([]);
  const [isCreatingPet, setIsCreatingPet] = useState(false);
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);
  const [isUpdatingPet, setIsUpdatingPet] = useState(false);

  // Estados para controlar valores dos selects do formulário de criar pet
  const [petFormValues, setPetFormValues] = useState({
    breed: "",
    size: "",
    energy: "",
    temperament: "",
  });

  // Estado para formulário de edição de pet
  const [editForm, setEditForm] = useState({
    name: "",
    age: 0,
    breed: "",
    breed_id: "", // Novo campo
    species: "dog" as "dog" | "cat",
    size: "medium" as "small" | "medium" | "large",
    gender: "male" as "male" | "female",
    vaccinated: false,
    neutered: false,
    description: "",
    energy_level: "medium" as "low" | "medium" | "high",
    sociability: "medium" as "low" | "medium" | "high",
    temperament: "calmo" as
      | "calmo"
      | "brincalhao"
      | "protetor"
      | "independente"
      | "sociavel",
    socialization_level: "medio" as "baixo" | "medio" | "alto", // Novo
    training_level: "basico" as
      | "nenhum"
      | "basico"
      | "intermediario"
      | "avancado", // Novo
    photos: [] as string[],
  });

  // Função para lidar com clique em notificação
  const handleNotificationClick = async (notificationId: string) => {
    const notification = notifications.find((n) => n.id === notificationId);

    // Marcar como lida
    markAsRead(notificationId);

    // Se for notificação de resposta de perguntas, abrir modal
    if (
      notification?.type === "additional_info_response" &&
      notification.related_id
    ) {
      // Refetch das candidaturas para garantir dados atualizados
      if (refetchApplications) {
        await refetchApplications();
      }

      const app = applications.find(
        (a: any) => a.id === notification.related_id
      );
      if (app) {
        setSelectedApplicationForAnswers(app);
        setViewAnswersDialogOpen(true);
      }
    }
  };

  const handleUpdateProfile = async () => {
    if (!user || !institution) {
      toast.error("Erro: usuário ou instituição não encontrados");
      return;
    }

    const nameInput = document.getElementById("edit-name") as HTMLInputElement;
    const emailInput = document.getElementById(
      "edit-email"
    ) as HTMLInputElement;
    const phoneInput = document.getElementById(
      "edit-phone"
    ) as HTMLInputElement;
    const cepInput = document.getElementById("edit-cep") as HTMLInputElement;
    const streetInput = document.getElementById(
      "edit-street"
    ) as HTMLInputElement;
    const numberInput = document.getElementById(
      "edit-number"
    ) as HTMLInputElement;
    const complementInput = document.getElementById(
      "edit-complement"
    ) as HTMLInputElement;
    const neighborhoodInput = document.getElementById(
      "edit-neighborhood"
    ) as HTMLInputElement;
    const cityInput = document.getElementById("edit-city") as HTMLInputElement;
    const stateInput = document.getElementById(
      "edit-state"
    ) as HTMLInputElement;
    const descriptionTextarea = document.getElementById(
      "edit-description"
    ) as HTMLTextAreaElement;
    const policiesTextarea = document.getElementById(
      "edit-policies"
    ) as HTMLTextAreaElement;

    if (
      !nameInput?.value ||
      !emailInput?.value ||
      !phoneInput?.value ||
      !cityInput?.value
    ) {
      toast.error("Preencha todos os campos obrigatórios");
      return;
    }

    setIsUpdatingProfile(true);

    try {
      // Atualizar perfil
      const { error: profileError } = await supabase
        .from("profiles")
        .update({
          full_name: nameInput.value,
          email: emailInput.value,
          phone: phoneInput.value,
          updated_at: new Date().toISOString(),
        })
        .eq("user_id", user.id);

      if (profileError) {
        console.error("Erro ao atualizar perfil:", profileError);
        toast.error("Erro ao atualizar perfil: " + profileError.message);
        return;
      }

      // Atualizar instituição
      const fullAddress = `${streetInput?.value || ""}, ${
        numberInput?.value || ""
      }${complementInput?.value ? ", " + complementInput.value : ""} - ${
        neighborhoodInput?.value || ""
      }`;

      const { error: institutionError } = await supabase
        .from("institutions")
        .update({
          name: nameInput.value,
          phone: phoneInput.value,
          cep: cepInput?.value || null,
          street: streetInput?.value || null,
          number: numberInput?.value || null,
          complement: complementInput?.value || null,
          neighborhood: neighborhoodInput?.value || null,
          city: cityInput.value,
          state: stateInput?.value || "SP",
          address: fullAddress,
          description: descriptionTextarea?.value || null,
          policies: policiesTextarea?.value || null,
          updated_at: new Date().toISOString(),
        })
        .eq("user_id", user.id);

      if (institutionError) {
        console.error("Erro ao atualizar instituição:", institutionError);
        toast.error(
          "Erro ao atualizar instituição: " + institutionError.message
        );
        return;
      }

      toast.success("Perfil atualizado com sucesso!");
      setEditProfileDialogOpen(false);

      // Recarregar página para refletir mudanças
      window.location.reload();
    } catch (error) {
      console.error("Erro ao atualizar perfil:", error);
      toast.error("Erro inesperado ao atualizar perfil");
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  const handleCreatePet = async () => {
    if (!user || !institution) {
      toast.error("Erro: usuário ou instituição não encontrados");
      return;
    }

    // Validar campos obrigatórios
    const nameInput = document.getElementById("pet-name") as HTMLInputElement;
    const ageInput = document.getElementById("pet-age") as HTMLInputElement;
    const descriptionTextarea = document.getElementById(
      "pet-description"
    ) as HTMLTextAreaElement;

    // Log de debug
    console.log("Validação de campos:");
    console.log("Nome:", nameInput?.value);
    console.log("Idade:", ageInput?.value);
    console.log("Raça:", petFormValues.breed);
    console.log("Descrição:", descriptionTextarea?.value);
    console.log("Imagens:", newPetImages.length);

    if (
      !nameInput?.value ||
      !ageInput?.value ||
      !petFormValues.breed ||
      !descriptionTextarea?.value ||
      newPetImages.length === 0
    ) {
      toast.error(
        "Preencha todos os campos obrigatórios e adicione pelo menos uma foto"
      );
      return;
    }

    setIsCreatingPet(true);

    try {
      const { error } = await supabase.from("pets").insert({
        institution_id: institution.id,
        name: nameInput.value,
        species: "dog", // Padrão
        breed_id: petFormValues.breed, // Usar valor do estado (é o UUID)
        age_years: parseInt(ageInput.value),
        age_months: 0,
        size: petFormValues.size || "medio",
        energy: petFormValues.energy || "media",
        temperament: petFormValues.temperament || "calmo",
        special_needs: "nenhuma",
        good_with_kids:
          (document.getElementById("goodWithKids") as HTMLInputElement)
            ?.checked || false,
        good_with_other_pets:
          (document.getElementById("goodWithPets") as HTMLInputElement)
            ?.checked || false,
        requires_experience:
          (document.getElementById("requiresExperience") as HTMLInputElement)
            ?.checked || false,
        description: descriptionTextarea.value,
        photos: newPetImages,
        is_available: true,
      });

      if (error) {
        console.error("Erro ao criar pet:", error);
        toast.error("Erro ao adicionar pet: " + error.message);
        return;
      }

      toast.success("Pet adicionado com sucesso!");
      setAddPetDialogOpen(false);
      setNewPetImages([]);
      setPetFormValues({ breed: "", size: "", energy: "", temperament: "" });

      // Limpar formulário
      if (nameInput) nameInput.value = "";
      if (ageInput) ageInput.value = "";
      if (descriptionTextarea) descriptionTextarea.value = "";

      // Recarregar pets usando refetch ao invés de reload
      if (refetchPets) {
        refetchPets();
      }
    } catch (error) {
      console.error("Erro ao criar pet:", error);
      toast.error("Erro inesperado ao adicionar pet");
    } finally {
      setIsCreatingPet(false);
    }
  };

  const handleEditPet = (pet: any) => {
    setSelectedPet(pet);

    // Mapear valores do banco para o formulário
    // Os campos do banco: size (pequeno, medio, grande), energy (baixa, media, alta)
    // Os campos do formulário usam: small/medium/large, low/medium/high
    const sizeMap: any = {
      pequeno: "small",
      medio: "medium",
      grande: "large",
    };

    const energyMap: any = {
      baixa: "low",
      media: "medium",
      alta: "high",
    };

    // Usar o nome da raça do objeto breeds se disponível, caso contrário buscar o nome direto
    let breedName = pet.breeds?.name || "";

    // Se não tiver breeds?.name, tentar usar pet.breed diretamente
    if (!breedName && pet.breed) {
      breedName = pet.breed;
    }

    setEditForm({
      name: pet.name || "",
      age: pet.age_years || pet.age || 0,
      breed: breedName,
      breed_id: pet.breed_id || "",
      species: pet.species || "dog",
      size: sizeMap[pet.size] || "medium",
      gender: pet.gender || "male",
      vaccinated: pet.vaccinated || false,
      neutered: pet.neutered || false,
      description: pet.description || "",
      energy_level: energyMap[pet.energy] || "medium",
      sociability: pet.sociability || "medium",
      temperament: pet.temperament || "calmo",
      socialization_level: pet.socialization_level || "medio",
      training_level: pet.training_level || "basico",
      photos: pet.photos || [],
    });
    setEditPetDialogOpen(true);
  };

  const handleUpdatePet = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user || !institution || !selectedPet) {
      toast.error("Erro: dados necessários não encontrados");
      return;
    }

    if (
      !editForm.name ||
      !editForm.description ||
      editForm.photos.length === 0
    ) {
      toast.error(
        "Preencha todos os campos obrigatórios e adicione pelo menos uma foto"
      );
      return;
    }

    setIsUpdatingPet(true);

    try {
      const { error } = await supabase
        .from("pets")
        .update({
          name: editForm.name,
          age_years: editForm.age,
          breed_id: editForm.breed_id,
          breed: editForm.breed,
          species: editForm.species,
          size:
            editForm.size === "small"
              ? "pequeno"
              : editForm.size === "medium"
              ? "medio"
              : "grande",
          energy:
            editForm.energy_level === "low"
              ? "baixa"
              : editForm.energy_level === "medium"
              ? "media"
              : "alta",
          temperament: editForm.temperament,
          vaccinated: editForm.vaccinated,
          neutered: editForm.neutered,
          description: editForm.description,
          photos: editForm.photos,
          is_available: !selectedPet.adopted, // Manter disponível se não foi adotado
          updated_at: new Date().toISOString(),
        })
        .eq("id", selectedPet.id)
        .eq("institution_id", institution.id); // Garantir que só pode editar pets da própria instituição

      if (error) {
        console.error("Erro ao atualizar pet:", error);
        toast.error("Erro ao atualizar pet: " + error.message);
        return;
      }

      toast.success("Pet atualizado com sucesso!");
      setEditPetDialogOpen(false);
      setSelectedPet(null);

      // Recarregar dados (o hook deve fazer isso automaticamente)
      window.location.reload();
    } catch (error) {
      console.error("Erro ao atualizar pet:", error);
      toast.error("Erro inesperado ao atualizar pet");
    } finally {
      setIsUpdatingPet(false);
    }
  };

  const handleApproveApplication = async () => {
    if (!selectedApp) return;

    try {
      // 1. Buscar dados da aplicação aprovada para obter pet_id e adopter
      const { data: approvedApp, error: fetchError } = await supabase
        .from("applications")
        .select(
          `
          *,
          pet:pets!inner(id, name, institution_id),
          adopter:adopters!inner(id, user_id)
        `
        )
        .eq("id", selectedApp)
        .single();

      if (fetchError || !approvedApp) {
        console.error("Erro ao buscar aplicação:", fetchError);
        toast.error("Erro ao buscar dados da aplicação");
        return;
      }

      // Buscar nome do adotante (opcional - pode não ter perfil)
      const { data: adopterProfiles, error: profileError } = await supabase
        .from("profiles")
        .select("full_name")
        .eq("user_id", approvedApp.adopter.user_id);

      if (profileError) {
        console.error("Erro ao buscar perfil do adotante:", profileError);
      }

      const adopterName =
        adopterProfiles && adopterProfiles.length > 0
          ? adopterProfiles[0].full_name
          : "Adotante";

      // 2. Atualizar status da aplicação aprovada
      const { error: updateError } = await supabase
        .from("applications")
        .update({
          status: "approved",
          additional_questions_answered: true,
          updated_at: new Date().toISOString(),
        })
        .eq("id", selectedApp);

      if (updateError) {
        console.error("Erro ao aprovar candidatura:", updateError);
        toast.error("Erro ao aprovar candidatura: " + updateError.message);
        return;
      }

      // 3. Marcar pet como adotado
      const { error: petError } = await supabase
        .from("pets")
        .update({
          adopted: true,
          adopted_at: new Date().toISOString(),
          adopted_by: approvedApp.adopter.id,
        })
        .eq("id", approvedApp.pet.id);

      if (petError) {
        console.error("Erro ao marcar pet como adotado:", petError);
      }

      // 4. Buscar todas as outras candidaturas pendentes para o mesmo pet
      const { data: otherApps, error: otherAppsError } = await supabase
        .from("applications")
        .select(
          `
          id,
          adopter:adopters!inner(user_id)
        `
        )
        .eq("pet_id", approvedApp.pet.id)
        .eq("status", "pending")
        .neq("id", selectedApp);

      if (otherAppsError) {
        console.error("Erro ao buscar outras aplicações:", otherAppsError);
      }

      // 5. Rejeitar automaticamente outras candidaturas
      if (otherApps && otherApps.length > 0) {
        const otherAppIds = otherApps.map((app: any) => app.id);

        const { error: rejectError } = await supabase
          .from("applications")
          .update({
            status: "rejected",
            updated_at: new Date().toISOString(),
            additional_questions_answered: false,
          })
          .in("id", otherAppIds);

        if (rejectError) {
          console.error("Erro ao rejeitar outras candidaturas:", rejectError);
        }

        // 6. Criar notificações para os candidatos rejeitados
        const rejectNotifications = otherApps.map((app: any) => ({
          user_id: app.adopter.user_id,
          type: "application_status",
          title: "Pet já foi adotado",
          message: `Infelizmente ${approvedApp.pet.name} já encontrou um lar. Não desanime! Continue procurando, há muitos outros pets esperando por você. ❤️`,
          related_id: app.id,
        }));

        const { error: notifError } = await supabase
          .from("notifications")
          .insert(rejectNotifications);

        if (notifError) {
          console.error("Erro ao criar notificações de rejeição:", notifError);
        }
      }

      // 7. Criar notificação carinhosa para o adotante aprovado
      const { error: approvedNotifError } = await supabase
        .from("notifications")
        .insert({
          user_id: approvedApp.adopter.user_id,
          type: "application_status",
          title: "🎉 Parabéns! Sua adoção foi aprovada!",
          message: `Sua candidatura para adotar ${approvedApp.pet.name} foi aprovada! Prepare-se para receber muito amor e companheirismo. A instituição entrará em contato para os próximos passos.`,
          related_id: selectedApp,
        });

      if (approvedNotifError) {
        console.error(
          "Erro ao criar notificação de aprovação:",
          approvedNotifError
        );
      }

      toast.success("Candidatura aprovada com sucesso!");
      setActionType(null);
      setSelectedApp(null);

      // Recarregar dados
      if (refetchApplications) {
        refetchApplications();
      }
      if (refetchPets) {
        refetchPets();
      }
    } catch (error) {
      console.error("Erro ao aprovar candidatura:", error);
      toast.error("Erro inesperado ao aprovar candidatura");
    }
  };

  const handleRejectApplication = async () => {
    if (!selectedApp) return;

    try {
      const { error } = await supabase
        .from("applications")
        .update({
          status: "rejected",
          additional_questions_answered: false,
          updated_at: new Date().toISOString(),
        })
        .eq("id", selectedApp);

      if (error) {
        console.error("Erro ao rejeitar candidatura:", error);
        toast.error("Erro ao rejeitar candidatura: " + error.message);
        return;
      }

      toast.error("Candidatura recusada");
      setActionType(null);
      setSelectedApp(null);

      // Recarregar dados
      if (refetchApplications) {
        refetchApplications();
      }
    } catch (error) {
      console.error("Erro ao rejeitar candidatura:", error);
      toast.error("Erro inesperado ao rejeitar candidatura");
    }
  };

  const handleRequestMoreInfo = async () => {
    if (!selectedApp) return;

    // Filtrar perguntas vazias
    const validQuestions = additionalQuestions.filter((q) => q.trim() !== "");

    if (validQuestions.length === 0) {
      toast.error("Por favor, adicione pelo menos uma pergunta");
      return;
    }

    try {
      // Buscar dados da aplicação para notificar o adotante
      const { data: appData, error: fetchError } = await supabase
        .from("applications")
        .select(
          `
          *,
          adopters!inner(user_id),
          pets!inner(name)
        `
        )
        .eq("id", selectedApp)
        .single();

      if (fetchError || !appData) {
        console.error("Erro ao buscar aplicação:", fetchError);
        toast.error("Erro ao buscar dados da aplicação");
        return;
      }

      // Criar estrutura de perguntas
      const questionsData = validQuestions.map((q, index) => ({
        id: `question_${index + 1}`,
        question: q,
        answer: "",
      }));

      const { error } = await supabase
        .from("applications")
        .update({
          additional_questions: questionsData,
          additional_questions_requested: true,
          additional_questions_answered: false,
          additional_questions_requested_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq("id", selectedApp);

      if (error) {
        console.error("Erro ao solicitar informações:", error);
        toast.error("Erro ao solicitar informações: " + error.message);
        return;
      }

      // Criar notificação para o adotante
      await supabase.from("notifications").insert({
        user_id: appData.adopters.user_id,
        type: "additional_info_request",
        title: "Informações Adicionais Solicitadas",
        message: `A instituição solicitou mais informações sobre sua candidatura para ${appData.pets.name}`,
        related_id: selectedApp,
        is_read: false,
      });

      toast.success("Solicitação enviada! O adotante será notificado.");
      setActionType(null);
      setSelectedApp(null);
      setAdditionalQuestions([""]);

      // Recarregar dados
      if (refetchApplications) {
        refetchApplications();
      }
    } catch (error) {
      console.error("Erro ao solicitar informações:", error);
      toast.error("Erro inesperado ao solicitar informações");
    }
  };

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
              Você precisa ser uma instituição cadastrada para acessar esta
              página.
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

  const pendingApps = applications.filter(
    (app: any) => app.status === "pending"
  );
  const approvedApps = applications.filter(
    (app: any) => app.status === "approved"
  );
  const rejectedApps = applications.filter(
    (app: any) => app.status === "rejected"
  );

  // Calcular taxa de sucesso
  const totalProcessedApps = approvedApps.length + rejectedApps.length;
  const successRate =
    totalProcessedApps > 0
      ? Math.round((approvedApps.length / totalProcessedApps) * 100)
      : 0;

  // Calcular aprovados este mês
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const approvedThisMonth = approvedApps.filter((app: any) => {
    const appDate = new Date(app.updated_at || app.created_at);
    return (
      appDate.getMonth() === currentMonth &&
      appDate.getFullYear() === currentYear
    );
  }).length;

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
                <p className="text-sm text-muted-foreground">
                  {institution.name}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <NotificationsDropdown
                notifications={notifications}
                onMarkAsRead={handleNotificationClick}
              />
              <Button variant="outline" asChild>
                <Link to="/">Voltar</Link>
              </Button>
            </div>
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
            value={pendingApps.length}
            icon={Users}
            description="Aguardando análise"
            trend={
              pendingApps.length > 0
                ? { value: `+${pendingApps.length}`, isPositive: true }
                : undefined
            }
          />
          <StatCard
            title="Aprovados"
            value={approvedThisMonth.toString()}
            icon={CheckCircle}
            description="Este mês"
          />
          <StatCard
            title="Taxa de Sucesso"
            value={`${successRate}%`}
            icon={TrendingUp}
            description="Adoções bem-sucedidas"
            trend={
              successRate > 0
                ? { value: `${successRate}%`, isPositive: successRate >= 50 }
                : undefined
            }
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
                <CardDescription>
                  Analise e responda às solicitações de adoção
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {pendingApps.length > 0 ? (
                    pendingApps.map((app) => (
                      <div
                        key={app.id}
                        className="flex items-start gap-4 p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                      >
                        <div className="flex-shrink-0">
                          {app.pet.photos && app.pet.photos.length > 0 ? (
                            <img
                              src={app.pet.photos[0]}
                              alt={app.pet.name}
                              className="w-full max-w-40 rounded-lg object-cover shadow-md"
                            />
                          ) : (
                            <div className="w-full max-w-40 rounded-lg bg-muted flex items-center justify-center shadow-md">
                              <span className="text-5xl">🐾</span>
                            </div>
                          )}
                        </div>

                        <div className="flex-1 space-y-2">
                          <div className="flex items-start justify-between">
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <Badge variant="secondary" className="text-xs">
                                  Adotante
                                </Badge>
                              </div>
                              <h3 className="font-bold text-lg text-primary">
                                {app.adopter.name}
                              </h3>
                              <p className="text-sm text-muted-foreground">
                                Interesse em:{" "}
                                <span className="font-medium text-foreground">
                                  {app.pet.name}
                                </span>
                              </p>
                            </div>
                            <CompatibilityBadge
                              score={app.compatibility}
                              showLabel
                            />
                          </div>

                          <p className="text-sm">{app.message}</p>

                          <div className="flex flex-wrap gap-2 text-xs">
                            <Badge variant="outline">
                              {app.adopter.homeType}
                            </Badge>
                            <Badge variant="outline">
                              {app.adopter.spaceM2}m²
                            </Badge>
                            <Badge variant="outline">
                              {app.adopter.hoursAwayPerDay}h/dia fora
                            </Badge>
                            <Badge variant="outline">
                              R$ {app.adopter.budget}/mês
                            </Badge>
                            {app.adopter.hasKids && (
                              <Badge variant="outline">Tem crianças</Badge>
                            )}
                            {app.adopter.hasOtherPets && (
                              <Badge variant="outline">Tem outros pets</Badge>
                            )}
                          </div>

                          {/* Status de Perguntas Adicionais */}
                          {app.additional_questions_requested && (
                            <div className="flex items-center justify-between gap-2 pt-2 border-t">
                              <Badge
                                variant={
                                  app.additional_questions_answered
                                    ? "default"
                                    : "secondary"
                                }
                                className="gap-1"
                              >
                                <Info className="h-3 w-3" />
                                {app.additional_questions_answered
                                  ? "Informações respondidas"
                                  : "Aguardando informações"}
                              </Badge>
                              {app.additional_questions_answered && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="gap-1"
                                  onClick={() => {
                                    setSelectedApplicationForAnswers(app);
                                    setViewAnswersDialogOpen(true);
                                  }}
                                >
                                  <Info className="h-3 w-3" />
                                  Ver Respostas
                                </Button>
                              )}
                            </div>
                          )}

                          <div className="flex gap-2 pt-2">
                            <Button
                              size="sm"
                              className="gap-2"
                              onClick={() => {
                                setSelectedApp(app.id);
                                setActionType("approve");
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
                                setActionType("info");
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
                                setActionType("reject");
                              }}
                            >
                              <XCircle className="h-4 w-4" />
                              Recusar
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <p>Nenhuma candidatura pendente no momento</p>
                    </div>
                  )}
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
                    <CardDescription>
                      Gerencie os animais disponíveis para adoção
                    </CardDescription>
                  </div>
                  <Dialog
                    open={addPetDialogOpen}
                    onOpenChange={(open) => {
                      setAddPetDialogOpen(open);
                      // Resetar formulário ao fechar
                      if (!open) {
                        setPetFormValues({
                          breed: "",
                          size: "",
                          energy: "",
                          temperament: "",
                        });
                        setNewPetImages([]);
                        const nameInput = document.getElementById(
                          "pet-name"
                        ) as HTMLInputElement;
                        const ageInput = document.getElementById(
                          "pet-age"
                        ) as HTMLInputElement;
                        const descriptionTextarea = document.getElementById(
                          "pet-description"
                        ) as HTMLTextAreaElement;
                        if (nameInput) nameInput.value = "";
                        if (ageInput) ageInput.value = "";
                        if (descriptionTextarea) descriptionTextarea.value = "";
                      }
                    }}
                  >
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
                          Preencha as informações do pet para disponibilizá-lo
                          para adoção
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-6 py-4">
                        <div>
                          <Label className="mb-3 block">Fotos do Pet *</Label>
                          <MultipleImageUpload
                            images={newPetImages}
                            onImagesChange={setNewPetImages}
                            maxImages={10}
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="pet-name">Nome *</Label>
                            <Input id="pet-name" placeholder="Ex: Rex" />
                          </div>
                          <div>
                            <Label htmlFor="pet-age">Idade (anos) *</Label>
                            <Input
                              id="pet-age"
                              type="number"
                              min="0"
                              placeholder="Ex: 2"
                            />
                          </div>
                          <div>
                            <Label htmlFor="pet-breed">Raça *</Label>
                            <Select
                              value={petFormValues.breed}
                              onValueChange={(value) =>
                                setPetFormValues((prev) => ({
                                  ...prev,
                                  breed: value,
                                }))
                              }
                            >
                              <SelectTrigger id="pet-breed">
                                <SelectValue placeholder="Selecione a raça" />
                              </SelectTrigger>
                              <SelectContent>
                                {breedsLoading ? (
                                  <SelectItem value="loading" disabled>
                                    Carregando raças...
                                  </SelectItem>
                                ) : breeds.length === 0 ? (
                                  <SelectItem value="none" disabled>
                                    Nenhuma raça disponível
                                  </SelectItem>
                                ) : (
                                  breeds.map((breed) => (
                                    <SelectItem key={breed.id} value={breed.id}>
                                      {breed.name}
                                    </SelectItem>
                                  ))
                                )}
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <Label htmlFor="pet-size">Porte *</Label>
                            <Select
                              value={petFormValues.size}
                              onValueChange={(value) =>
                                setPetFormValues((prev) => ({
                                  ...prev,
                                  size: value,
                                }))
                              }
                            >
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
                            <Select
                              value={petFormValues.energy}
                              onValueChange={(value) =>
                                setPetFormValues((prev) => ({
                                  ...prev,
                                  energy: value,
                                }))
                              }
                            >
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
                            <Label htmlFor="pet-temperament">
                              Temperamento *
                            </Label>
                            <Select
                              value={petFormValues.temperament}
                              onValueChange={(value) =>
                                setPetFormValues((prev) => ({
                                  ...prev,
                                  temperament: value,
                                }))
                              }
                            >
                              <SelectTrigger id="pet-temperament">
                                <SelectValue placeholder="Selecione" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="calmo">Calmo</SelectItem>
                                <SelectItem value="brincalhao">
                                  Brincalhão
                                </SelectItem>
                                <SelectItem value="protetor">
                                  Protetor
                                </SelectItem>
                                <SelectItem value="independente">
                                  Independente
                                </SelectItem>
                                <SelectItem value="sociavel">
                                  Sociável
                                </SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <Label htmlFor="pet-special-needs">
                              Necessidades Especiais
                            </Label>
                            <Select>
                              <SelectTrigger id="pet-special-needs">
                                <SelectValue placeholder="Selecione" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="nenhuma">Nenhuma</SelectItem>
                                <SelectItem value="medicacao">
                                  Medicação
                                </SelectItem>
                                <SelectItem value="dieta-especial">
                                  Dieta Especial
                                </SelectItem>
                                <SelectItem value="mobilidade-reduzida">
                                  Mobilidade Reduzida
                                </SelectItem>
                                <SelectItem value="cuidados-especiais">
                                  Cuidados Especiais
                                </SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                        <div>
                          <Label className="mb-2 block">Personalidade *</Label>
                          <div className="grid grid-cols-2 gap-2">
                            {[
                              "calmo",
                              "brincalhao",
                              "independente",
                              "afetuoso",
                              "protetor",
                              "sociavel",
                            ].map((p) => (
                              <div
                                key={p}
                                className="flex items-center space-x-2"
                              >
                                <Checkbox id={`personality-${p}`} />
                                <Label
                                  htmlFor={`personality-${p}`}
                                  className="capitalize cursor-pointer"
                                >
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
                            <Label htmlFor="goodWithKids">
                              Bom com crianças
                            </Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Checkbox id="goodWithOtherPets" defaultChecked />
                            <Label htmlFor="goodWithOtherPets">
                              Bom com outros pets
                            </Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Checkbox
                              id="adaptableToApartment"
                              defaultChecked
                            />
                            <Label htmlFor="adaptableToApartment">
                              Se adapta a apartamento
                            </Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Checkbox id="requiresExperience" />
                            <Label htmlFor="requiresExperience">
                              Requer experiência
                            </Label>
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
                          onClick={handleCreatePet}
                          disabled={isCreatingPet}
                        >
                          {isCreatingPet ? (
                            <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              Adicionando...
                            </>
                          ) : (
                            "Adicionar Pet"
                          )}
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                {/* Filtros de Pets */}
                <div className="mb-6 flex gap-2 flex-wrap">
                  <Button
                    variant={petFilter === "all" ? "default" : "outline"}
                    onClick={() => setPetFilter("all")}
                    className="gap-2"
                  >
                    Todos
                    <span className="px-2 py-0.5 bg-primary-foreground text-primary rounded-full text-xs font-semibold">
                      {pets.length}
                    </span>
                  </Button>
                  <Button
                    variant={petFilter === "available" ? "default" : "outline"}
                    onClick={() => setPetFilter("available")}
                    className="gap-2"
                  >
                    Disponíveis
                    <span className="px-2 py-0.5 bg-primary-foreground text-primary rounded-full text-xs font-semibold">
                      {pets.filter((p: any) => !p.adopted).length}
                    </span>
                  </Button>
                  <Button
                    variant={petFilter === "adopted" ? "default" : "outline"}
                    onClick={() => setPetFilter("adopted")}
                    className="gap-2"
                  >
                    Adotados
                    <span className="px-2 py-0.5 bg-primary-foreground text-primary rounded-full text-xs font-semibold">
                      {pets.filter((p: any) => p.adopted).length}
                    </span>
                  </Button>
                </div>

                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {pets
                    .filter((pet: any) => {
                      if (petFilter === "available") return !pet.adopted;
                      if (petFilter === "adopted") return pet.adopted;
                      return true; // "all"
                    })
                    .map((pet: any) => (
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
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1">
                              <h3 className="font-semibold text-lg">
                                {pet.name}
                              </h3>
                              <p className="text-sm text-muted-foreground">
                                {pet.age} {pet.age === 1 ? "ano" : "anos"} •{" "}
                                {pet.breeds?.name || pet.breed || "SRD"}
                              </p>
                            </div>
                            {pet.adopted && (
                              <Badge className="bg-green-600 hover:bg-green-700 text-white shrink-0">
                                <Check className="h-3 w-3 mr-1" />
                                Adotado
                              </Badge>
                            )}
                          </div>

                          <div className="flex flex-wrap gap-1.5">
                            <Badge
                              variant="outline"
                              className="text-xs capitalize"
                            >
                              {pet.size}
                            </Badge>
                            <Badge
                              variant="outline"
                              className="text-xs capitalize"
                            >
                              {pet.energy} energia
                            </Badge>
                            <Badge
                              variant="outline"
                              className="text-xs capitalize"
                            >
                              {pet.temperament}
                            </Badge>
                          </div>

                          <div className="flex items-center gap-3 text-xs text-muted-foreground">
                            {pet.adopted && pet.adopted_at && (
                              <div className="flex items-center gap-1 text-green-600">
                                <Calendar className="h-3 w-3" />
                                Adotado em{" "}
                                {new Date(pet.adopted_at).toLocaleDateString(
                                  "pt-BR"
                                )}
                              </div>
                            )}
                            {!pet.adopted && pet.castrated && (
                              <div className="flex items-center gap-1">
                                <Syringe className="h-3 w-3" />
                                Castrado
                              </div>
                            )}
                          </div>

                          <div className="flex items-center gap-2 pt-1">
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

                          <div className="flex gap-2 pt-2">
                            <Button
                              size="sm"
                              variant="outline"
                              className="flex-1 gap-1"
                              disabled={pet.adopted}
                              onClick={() => handleEditPet(pet)}
                              title={
                                pet.adopted
                                  ? "Pet já foi adotado"
                                  : "Editar informações do pet"
                              }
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
                              Candidatos (
                              {
                                applications.filter(
                                  (app) => app.pet && app.pet.id === pet.id
                                ).length
                              }
                              )
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}

                  {pets.filter((pet: any) => {
                    if (petFilter === "available") return !pet.adopted;
                    if (petFilter === "adopted") return pet.adopted;
                    return true;
                  }).length === 0 && (
                    <div className="col-span-full text-center py-12">
                      <PawPrint className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                      <p className="text-muted-foreground">
                        {petFilter === "adopted"
                          ? "Nenhum pet adotado ainda"
                          : petFilter === "available"
                          ? "Nenhum pet disponível"
                          : "Nenhum pet cadastrado"}
                      </p>
                    </div>
                  )}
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
                    <h3 className="font-semibold text-lg">
                      {institution.name}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {institution.city}
                    </p>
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
                    <p className="text-muted-foreground">
                      {institution.address} - {institution.city}
                    </p>
                  </div>
                  <div className="md:col-span-2">
                    <label className="text-sm font-medium">Descrição</label>
                    <p className="text-muted-foreground">
                      {institution.description}
                    </p>
                  </div>
                  <div className="md:col-span-2">
                    <label className="text-sm font-medium">
                      Políticas de Adoção
                    </label>
                    <p className="text-muted-foreground">
                      {institution.policies}
                    </p>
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
        <Dialog
          open={editProfileDialogOpen}
          onOpenChange={setEditProfileDialogOpen}
        >
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Editar Perfil da Instituição</DialogTitle>
              <DialogDescription>
                Atualize as informações da sua instituição (CNPJ não pode ser
                alterado)
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-6 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="edit-name">Nome da Instituição *</Label>
                  <Input id="edit-name" defaultValue={institution.name} />
                </div>
                <div>
                  <Label htmlFor="edit-cnpj">CNPJ</Label>
                  <Input
                    id="edit-cnpj"
                    defaultValue={institution.cnpj}
                    disabled
                    className="bg-muted"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    CNPJ não pode ser alterado
                  </p>
                </div>
                <div>
                  <Label htmlFor="edit-phone">Telefone *</Label>
                  <MaskedInput
                    id="edit-phone"
                    mask="phone"
                    defaultValue={institution.phone}
                  />
                </div>
                <div>
                  <Label htmlFor="edit-cep">CEP</Label>
                  <MaskedInput
                    id="edit-cep"
                    mask="cep"
                    defaultValue={institution.cep}
                  />
                </div>
                <div>
                  <Label htmlFor="edit-street">Rua</Label>
                  <Input id="edit-street" defaultValue={institution.street} />
                </div>
                <div>
                  <Label htmlFor="edit-number">Número</Label>
                  <Input id="edit-number" defaultValue={institution.number} />
                </div>
                <div>
                  <Label htmlFor="edit-complement">Complemento</Label>
                  <Input
                    id="edit-complement"
                    defaultValue={institution.complement}
                  />
                </div>
                <div>
                  <Label htmlFor="edit-neighborhood">Bairro</Label>
                  <Input
                    id="edit-neighborhood"
                    defaultValue={institution.neighborhood}
                  />
                </div>
                <div>
                  <Label htmlFor="edit-city">Cidade *</Label>
                  <Input
                    id="edit-city"
                    placeholder="Ex: São Paulo, Brasília, etc"
                    defaultValue={institution.city}
                  />
                </div>
                <div>
                  <Label htmlFor="edit-state">Estado *</Label>
                  <Select defaultValue={institution.state}>
                    <SelectTrigger id="edit-state">
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="AC">Acre</SelectItem>
                      <SelectItem value="AL">Alagoas</SelectItem>
                      <SelectItem value="AP">Amapá</SelectItem>
                      <SelectItem value="AM">Amazonas</SelectItem>
                      <SelectItem value="BA">Bahia</SelectItem>
                      <SelectItem value="CE">Ceará</SelectItem>
                      <SelectItem value="DF">Distrito Federal</SelectItem>
                      <SelectItem value="ES">Espírito Santo</SelectItem>
                      <SelectItem value="GO">Goiás</SelectItem>
                      <SelectItem value="MA">Maranhão</SelectItem>
                      <SelectItem value="MT">Mato Grosso</SelectItem>
                      <SelectItem value="MS">Mato Grosso do Sul</SelectItem>
                      <SelectItem value="MG">Minas Gerais</SelectItem>
                      <SelectItem value="PA">Pará</SelectItem>
                      <SelectItem value="PB">Paraíba</SelectItem>
                      <SelectItem value="PR">Paraná</SelectItem>
                      <SelectItem value="PE">Pernambuco</SelectItem>
                      <SelectItem value="PI">Piauí</SelectItem>
                      <SelectItem value="RJ">Rio de Janeiro</SelectItem>
                      <SelectItem value="RN">Rio Grande do Norte</SelectItem>
                      <SelectItem value="RS">Rio Grande do Sul</SelectItem>
                      <SelectItem value="RO">Rondônia</SelectItem>
                      <SelectItem value="RR">Roraima</SelectItem>
                      <SelectItem value="SC">Santa Catarina</SelectItem>
                      <SelectItem value="SP">São Paulo</SelectItem>
                      <SelectItem value="SE">Sergipe</SelectItem>
                      <SelectItem value="TO">Tocantins</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="edit-description">
                  Descrição da Instituição
                </Label>
                <Textarea
                  id="edit-description"
                  defaultValue={institution.description}
                  rows={3}
                  placeholder="Conte sobre sua instituição, missão, valores..."
                />
              </div>

              <div>
                <Label htmlFor="edit-policies">Políticas de Adoção</Label>
                <Textarea
                  id="edit-policies"
                  defaultValue={institution.policies}
                  rows={3}
                  placeholder="Descreva suas políticas e requisitos para adoção..."
                />
              </div>

              <Button
                className="w-full"
                onClick={handleUpdateProfile}
                disabled={isUpdatingProfile}
              >
                {isUpdatingProfile ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Salvando...
                  </>
                ) : (
                  "Salvar Alterações"
                )}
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
              <form onSubmit={handleUpdatePet} className="space-y-6 py-4">
                <div>
                  <Label className="mb-3 block">Fotos do Pet *</Label>
                  <MultipleImageUpload
                    images={editForm.photos || []}
                    onImagesChange={(images) =>
                      setEditForm((prev) => ({ ...prev, photos: images }))
                    }
                    maxImages={10}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="edit-name">Nome *</Label>
                    <Input
                      id="edit-name"
                      value={editForm.name}
                      onChange={(e) =>
                        setEditForm((prev) => ({
                          ...prev,
                          name: e.target.value,
                        }))
                      }
                      placeholder="Ex: Rex"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="edit-age">Idade (anos) *</Label>
                    <Input
                      id="edit-age"
                      type="number"
                      value={editForm.age || ""}
                      onChange={(e) =>
                        setEditForm((prev) => ({
                          ...prev,
                          age: parseInt(e.target.value) || 0,
                        }))
                      }
                      min="0"
                      placeholder="Ex: 2"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="edit-breed">Raça</Label>
                    <Input
                      id="edit-breed"
                      value={editForm.breed}
                      placeholder="Ex: Border Collie"
                      disabled
                      className="bg-muted cursor-not-allowed"
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Raça não pode ser alterada
                    </p>
                  </div>
                  <div>
                    <Label htmlFor="edit-size">Porte *</Label>
                    <Select
                      value={editForm.size}
                      onValueChange={(value) =>
                        setEditForm((prev) => ({
                          ...prev,
                          size: value as "small" | "medium" | "large",
                        }))
                      }
                    >
                      <SelectTrigger id="edit-size">
                        <SelectValue placeholder="Selecione" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="small">Pequeno</SelectItem>
                        <SelectItem value="medium">Médio</SelectItem>
                        <SelectItem value="large">Grande</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="edit-energy">Energia *</Label>
                    <Select
                      value={
                        editForm.energy_level === "low"
                          ? "baixa"
                          : editForm.energy_level === "medium"
                          ? "media"
                          : "alta"
                      }
                      onValueChange={(value) =>
                        setEditForm((prev) => ({
                          ...prev,
                          energy_level:
                            value === "baixa"
                              ? "low"
                              : value === "media"
                              ? "medium"
                              : "high",
                        }))
                      }
                    >
                      <SelectTrigger id="edit-energy">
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
                    <Label htmlFor="edit-temperament">Temperamento *</Label>
                    <Select
                      value={editForm.description ? "" : "calmo"}
                      onValueChange={(value) =>
                        setEditForm((prev) => ({
                          ...prev,
                          temperament: value,
                        }))
                      }
                    >
                      <SelectTrigger id="edit-temperament">
                        <SelectValue placeholder="Selecione" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="calmo">Calmo</SelectItem>
                        <SelectItem value="brincalhao">Brincalhão</SelectItem>
                        <SelectItem value="protetor">Protetor</SelectItem>
                        <SelectItem value="independente">
                          Independente
                        </SelectItem>
                        <SelectItem value="sociavel">Sociável</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label className="mb-2 block">Características *</Label>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="edit-vaccinated"
                        checked={editForm.vaccinated}
                        onCheckedChange={(checked) =>
                          setEditForm((prev) => ({
                            ...prev,
                            vaccinated: checked as boolean,
                          }))
                        }
                      />
                      <Label htmlFor="edit-vaccinated">Vacinado</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="edit-neutered"
                        checked={editForm.neutered}
                        onCheckedChange={(checked) =>
                          setEditForm((prev) => ({
                            ...prev,
                            neutered: checked as boolean,
                          }))
                        }
                      />
                      <Label htmlFor="edit-neutered">Castrado</Label>
                    </div>
                  </div>
                </div>

                <div>
                  <Label htmlFor="edit-description">Descrição *</Label>
                  <Textarea
                    id="edit-description"
                    value={editForm.description}
                    onChange={(e) =>
                      setEditForm((prev) => ({
                        ...prev,
                        description: e.target.value,
                      }))
                    }
                    placeholder="Conte a história do pet, seu comportamento, necessidades especiais..."
                    rows={4}
                    required
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full"
                  disabled={isUpdatingPet}
                >
                  {isUpdatingPet ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Salvando...
                    </>
                  ) : (
                    "Salvar Alterações"
                  )}
                </Button>
              </form>
            )}
          </DialogContent>
        </Dialog>

        {/* Candidates Dialog */}
        <Dialog
          open={candidatesDialogOpen}
          onOpenChange={setCandidatesDialogOpen}
        >
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Candidatos para {selectedPet?.name}</DialogTitle>
              <DialogDescription>
                Lista de adotantes interessados neste pet
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              {applications
                .filter((app) => app.pet && app.pet.id === selectedPet?.id)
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
                          <p className="text-xs text-muted-foreground">
                            {app.adopter.location}
                          </p>
                        </div>
                      </div>
                      <CompatibilityBadge score={app.compatibility || 0} />
                    </div>
                    <p className="text-sm">{app.message}</p>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        className="gap-1"
                        onClick={() => {
                          setSelectedApp(app.id);
                          setActionType("approve");
                        }}
                      >
                        <CheckCircle className="h-3 w-3" />
                        Aprovar
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="gap-1"
                        onClick={() => {
                          setSelectedApp(app.id);
                          setActionType("info");
                          setInfoMessage("");
                        }}
                      >
                        <Info className="h-3 w-3" />
                        Mais Info
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        className="gap-1"
                        onClick={() => {
                          setSelectedApp(app.id);
                          setActionType("reject");
                        }}
                      >
                        <XCircle className="h-3 w-3" />
                        Recusar
                      </Button>
                    </div>
                  </div>
                ))}
              {applications.filter((app) => app.petId === selectedPet?.id)
                .length === 0 && (
                <p className="text-center text-muted-foreground py-8">
                  Nenhum candidato ainda
                </p>
              )}
            </div>
          </DialogContent>
        </Dialog>

        {/* Action Dialogs */}
        <AlertDialog
          open={actionType === "approve"}
          onOpenChange={() => setActionType(null)}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Aprovar Candidatura</AlertDialogTitle>
              <AlertDialogDescription>
                Você está prestes a aprovar esta candidatura. O adotante será
                notificado e poderá prosseguir com o processo de adoção.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction onClick={handleApproveApplication}>
                Aprovar
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <AlertDialog
          open={actionType === "reject"}
          onOpenChange={() => setActionType(null)}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Recusar Candidatura</AlertDialogTitle>
              <AlertDialogDescription>
                Tem certeza que deseja recusar esta candidatura? O adotante será
                notificado.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleRejectApplication}
                className="bg-destructive text-destructive-foreground"
              >
                Recusar
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <Dialog
          open={actionType === "info"}
          onOpenChange={() => {
            setActionType(null);
            setSelectedApp(null);
            setAdditionalQuestions([""]);
          }}
        >
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Solicitar Informações Adicionais</DialogTitle>
              <DialogDescription>
                Crie perguntas específicas para o adotante sobre esta
                candidatura
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              {additionalQuestions.map((question, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor={`question-${index}`}>
                      Pergunta {index + 1}
                    </Label>
                    {additionalQuestions.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          const newQuestions = additionalQuestions.filter(
                            (_, i) => i !== index
                          );
                          setAdditionalQuestions(newQuestions);
                        }}
                      >
                        <XCircle className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                  <Textarea
                    id={`question-${index}`}
                    placeholder="Ex: Você tem experiência com cães de grande porte?"
                    rows={2}
                    value={question}
                    onChange={(e) => {
                      const newQuestions = [...additionalQuestions];
                      newQuestions[index] = e.target.value;
                      setAdditionalQuestions(newQuestions);
                    }}
                  />
                </div>
              ))}

              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-full"
                onClick={() =>
                  setAdditionalQuestions([...additionalQuestions, ""])
                }
              >
                <Plus className="h-4 w-4 mr-2" />
                Adicionar Pergunta
              </Button>

              <Button
                className="w-full"
                onClick={handleRequestMoreInfo}
                disabled={additionalQuestions.every((q) => !q.trim())}
              >
                Enviar Perguntas
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Modal de Visualização de Respostas */}
        <Dialog
          open={viewAnswersDialogOpen}
          onOpenChange={setViewAnswersDialogOpen}
        >
          <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Respostas do Adotante</DialogTitle>
              <DialogDescription>
                {selectedApplicationForAnswers && (
                  <div className="space-y-2 mt-2">
                    <div className="flex items-center gap-2">
                      <Avatar className="h-8 w-8">
                        <AvatarImage
                          src={selectedApplicationForAnswers.adopter?.avatar}
                        />
                        <AvatarFallback>
                          {selectedApplicationForAnswers.adopter?.name?.[0] ||
                            "A"}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-semibold text-sm">
                          {selectedApplicationForAnswers.adopter?.name ||
                            "Adotante"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Interesse em:{" "}
                          {selectedApplicationForAnswers.pet?.name || "Pet"}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-6 py-4">
              {selectedApplicationForAnswers?.additional_questions?.map(
                (q: any, index: number) => (
                  <div
                    key={q.id || index}
                    className="p-4 border rounded-lg space-y-3 bg-muted/30"
                  >
                    <div className="flex items-start gap-2">
                      <Badge variant="outline" className="mt-0.5">
                        {index + 1}
                      </Badge>
                      <div className="flex-1 space-y-2">
                        <div>
                          <Label className="text-sm font-semibold">
                            Pergunta:
                          </Label>
                          <p className="text-sm text-muted-foreground mt-1">
                            {q.question}
                          </p>
                        </div>
                        <div>
                          <Label className="text-sm font-semibold text-primary">
                            Resposta:
                          </Label>
                          <p className="text-sm mt-1 bg-background p-3 rounded border">
                            {q.answer || (
                              <span className="text-muted-foreground italic">
                                Ainda não respondida
                              </span>
                            )}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              )}

              {(!selectedApplicationForAnswers?.additional_questions ||
                selectedApplicationForAnswers?.additional_questions.length ===
                  0) && (
                <div className="text-center py-8 text-muted-foreground">
                  Nenhuma pergunta encontrada
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-4 border-t">
              <Button
                variant="outline"
                onClick={() => setViewAnswersDialogOpen(false)}
              >
                Fechar
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
