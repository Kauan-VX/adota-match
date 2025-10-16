import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import {
  adopterOnboardingSchema,
  type AdopterOnboardingInput,
} from "@/lib/validation/schemas";
import { Heart, ArrowLeft, ArrowRight, Check } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";

const STEPS = [
  { id: 1, title: "Moradia", fields: ["homeType", "spaceM2"] },
  {
    id: 2,
    title: "Rotina & Orçamento",
    fields: ["hoursAwayPerDay", "budget", "hasKids", "hasElderly", "allergies"],
  },
  {
    id: 3,
    title: "Cuidados & Veterinário",
    fields: [
      "exerciseTimeAvailable",
      "barkingTolerance",
      "sheddingTolerance",
      "hasNearbyVet",
      "hasPetInsurance",
    ],
  },
  {
    id: 4,
    title: "Motivação & Ambiente",
    fields: ["adoptionReason", "socialEnvironment"],
  },
  { id: 5, title: "Preferências", fields: ["preferences"] },
];

export default function AdopterOnboarding() {
  const navigate = useNavigate();
  const { user } = useAuth();

  // If the authenticated user is already an admin (from auth metadata), skip onboarding
  useEffect(() => {
    if (!user) return;
    const roleFromAuth =
      (user as any)?.raw_user_meta_data?.role ||
      (user as any)?.user_metadata?.role;
    if (roleFromAuth === "admin") {
      toast.info(
        "Conta de administrador detectada — redirecionando para painel admin."
      );
      navigate("/admin");
    }
  }, [user, navigate]);
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<AdopterOnboardingInput>({
    resolver: zodResolver(adopterOnboardingSchema),
    defaultValues: {
      homeType: undefined,
      spaceM2: 50,
      hoursAwayPerDay: 8,
      hasKids: false,
      hasElderly: false,
      allergies: false,
      budget: 300,
      // Novos campos
      exerciseTimeAvailable: 1,
      barkingTolerance: "media",
      sheddingTolerance: "media",
      adoptionReason: "",
      socialEnvironment: "moderado",
      hasNearbyVet: true,
      hasPetInsurance: false,
      preferences: {
        size: [],
        energy: [],
        personality: [],
      },
    },
  });

  const onSubmit = async (data: AdopterOnboardingInput) => {
    setIsLoading(true);

    if (!user) {
      toast.error("Usuário não autenticado");
      setIsLoading(false);
      navigate("/auth/login");
      return;
    }

    try {
      // Determine if adopter has a yard based on home type
      const hasYard = data.homeType === "casa" || data.homeType === "sitio";

      const adopterData = {
        user_id: user.id,
        home_type: data.homeType,
        space_m2: data.spaceM2,
        has_yard: hasYard,
        hours_away_per_day: data.hoursAwayPerDay,
        has_kids: data.hasKids,
        has_elderly: data.hasElderly,
        has_other_pets: false,
        allergies: data.allergies,
        budget: data.budget,
        // Novos campos expandidos
        exercise_time_available: data.exerciseTimeAvailable,
        barking_tolerance: data.barkingTolerance,
        shedding_tolerance: data.sheddingTolerance,
        adoption_reason: data.adoptionReason,
        social_environment: data.socialEnvironment,
        has_nearby_vet: data.hasNearbyVet,
        has_pet_insurance: data.hasPetInsurance,
        preferred_energy: data.preferences.energy || [],
        preferred_personality: data.preferences.personality || [],
        preferred_temperament: [],
        lifestyle: "moderado" as const,
        experience_level: "basica" as const,
      };

      // Check if adopter profile exists
      const { data: existingAdopter } = await supabase
        .from("adopters")
        .select("id")
        .eq("user_id", user.id)
        .maybeSingle();

      if (existingAdopter) {
        // Update existing profile
        const { error: updateError } = await supabase
          .from("adopters")
          .update(adopterData)
          .eq("user_id", user.id);

        if (updateError) throw updateError;
      } else {
        // Insert new profile
        const { error: insertError } = await supabase
          .from("adopters")
          .insert(adopterData);

        if (insertError) throw insertError;
      }

      // Check if user already has any role
      const { data: existingRole } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id)
        .maybeSingle();

      if (existingRole) {
        if (existingRole.role === "admin") {
          // Do NOT overwrite admin role. Redirect to admin dashboard.
          toast.info(
            "Você é um administrador. Onboarding de adotante não altera sua role."
          );
          setIsLoading(false);
          navigate("/admin");
          return;
        }

        if (existingRole.role !== "adopter") {
          // Update existing role to adopter (only if it's not admin)
          const { error: roleError } = await supabase
            .from("user_roles")
            .update({ role: "adopter" })
            .eq("user_id", user.id);

          if (roleError) {
            console.error("Erro ao atualizar role:", roleError);
          }
        }
      } else {
        // Insert role only if it doesn't exist
        const { error: roleError } = await supabase.from("user_roles").insert({
          user_id: user.id,
          role: "adopter",
        });

        if (roleError) {
          console.error("Erro ao inserir role:", roleError);
        }
      }

      toast.success("Perfil completo! Bem-vindo ao PetMatch.");
      setIsLoading(false);
      navigate("/dashboard");
    } catch (error: any) {
      toast.error("Erro ao salvar perfil");
      console.error("Onboarding error:", error);
      setIsLoading(false);
    }
  };

  const nextStep = async () => {
    const currentFields = STEPS[currentStep - 1].fields;
    const isValid = await form.trigger(currentFields as any);

    if (isValid && currentStep < STEPS.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const progressPercent = (currentStep / STEPS.length) * 100;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 via-background to-secondary/10 p-4">
      <div className="w-full max-w-2xl">
        <Card>
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 h-12 w-12 rounded-full bg-primary flex items-center justify-center">
              <Heart className="h-6 w-6 text-primary-foreground" />
            </div>
            <CardTitle className="text-2xl">Complete seu Perfil</CardTitle>
            <CardDescription>
              Etapa {currentStep} de {STEPS.length}:{" "}
              {STEPS[currentStep - 1].title}
            </CardDescription>
            <Progress value={progressPercent} className="mt-4" />
          </CardHeader>

          <CardContent>
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-6"
              >
                {/* Step 1: Moradia */}
                {currentStep === 1 && (
                  <div className="space-y-4 animate-fade-in">
                    <FormField
                      control={form.control}
                      name="homeType"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Tipo de Moradia</FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            value={field.value}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Selecione" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="apartamento">
                                Apartamento
                              </SelectItem>
                              <SelectItem value="casa">Casa</SelectItem>
                              <SelectItem value="sitio">
                                Sítio/Chácara
                              </SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="spaceM2"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Espaço Disponível (m²)</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              placeholder="80"
                              {...field}
                              onChange={(e) =>
                                field.onChange(Number(e.target.value))
                              }
                            />
                          </FormControl>
                          <FormDescription>
                            Área aproximada do seu lar
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                )}

                {/* Step 2: Rotina */}
                {currentStep === 2 && (
                  <div className="space-y-4 animate-fade-in">
                    <FormField
                      control={form.control}
                      name="hoursAwayPerDay"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Horas Fora de Casa por Dia</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              min="0"
                              max="24"
                              placeholder="8"
                              {...field}
                              onChange={(e) =>
                                field.onChange(Number(e.target.value))
                              }
                            />
                          </FormControl>
                          <FormDescription>
                            Quantas horas você fica ausente diariamente?
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="budget"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Orçamento Mensal (R$)</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              placeholder="300"
                              {...field}
                              onChange={(e) =>
                                field.onChange(Number(e.target.value))
                              }
                            />
                          </FormControl>
                          <FormDescription>
                            Valor para alimentação, cuidados veterinários, etc.
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="space-y-3">
                      <FormField
                        control={form.control}
                        name="hasKids"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                            <FormControl>
                              <Checkbox
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                            <div className="space-y-1 leading-none">
                              <FormLabel>Tenho crianças em casa</FormLabel>
                            </div>
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="hasElderly"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                            <FormControl>
                              <Checkbox
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                            <div className="space-y-1 leading-none">
                              <FormLabel>Tenho idosos em casa</FormLabel>
                            </div>
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="allergies"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                            <FormControl>
                              <Checkbox
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                            <div className="space-y-1 leading-none">
                              <FormLabel>Alguém tem alergia a pelos</FormLabel>
                            </div>
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>
                )}

                {/* Step 3: Cuidados & Veterinário */}
                {currentStep === 3 && (
                  <div className="space-y-4 animate-fade-in">
                    <FormField
                      control={form.control}
                      name="exerciseTimeAvailable"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            Tempo Disponível para Exercícios/Passeios
                            (horas/dia)
                          </FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              min="0"
                              max="8"
                              step="0.5"
                              placeholder="1"
                              {...field}
                              onChange={(e) =>
                                field.onChange(Number(e.target.value))
                              }
                            />
                          </FormControl>
                          <FormDescription>
                            Quanto tempo você pode dedicar diariamente a
                            passeios e brincadeiras?
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="barkingTolerance"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            Tolerância a Latidos/Vocalizações
                          </FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            value={field.value}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Selecione" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="baixa">
                                Baixa - Preciso de silêncio
                              </SelectItem>
                              <SelectItem value="media">
                                Média - Aceito latidos ocasionais
                              </SelectItem>
                              <SelectItem value="alta">
                                Alta - Não me importo com barulho
                              </SelectItem>
                            </SelectContent>
                          </Select>
                          <FormDescription>
                            Alguns pets são mais vocais que outros
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="sheddingTolerance"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Tolerância a Queda de Pelo</FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            value={field.value}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Selecione" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="baixa">
                                Baixa - Prefiro raças hipoalergênicas
                              </SelectItem>
                              <SelectItem value="media">
                                Média - Aceito limpeza regular
                              </SelectItem>
                              <SelectItem value="alta">
                                Alta - Pelos não são problema
                              </SelectItem>
                            </SelectContent>
                          </Select>
                          <FormDescription>
                            Considere alergias e disposição para limpeza
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="space-y-3">
                      <FormField
                        control={form.control}
                        name="hasNearbyVet"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                            <FormControl>
                              <Checkbox
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                            <div className="space-y-1 leading-none">
                              <FormLabel>
                                Tenho clínica veterinária próxima
                              </FormLabel>
                              <FormDescription>
                                Acesso fácil a atendimento veterinário
                              </FormDescription>
                            </div>
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="hasPetInsurance"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                            <FormControl>
                              <Checkbox
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                            <div className="space-y-1 leading-none">
                              <FormLabel>
                                Tenho ou pretendo contratar plano de saúde pet
                              </FormLabel>
                              <FormDescription>
                                Cobertura para consultas e emergências
                              </FormDescription>
                            </div>
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>
                )}

                {/* Step 4: Motivação & Ambiente */}
                {currentStep === 4 && (
                  <div className="space-y-4 animate-fade-in">
                    <FormField
                      control={form.control}
                      name="adoptionReason"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            Por que você quer adotar um pet?
                          </FormLabel>
                          <FormControl>
                            <textarea
                              className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                              placeholder="Ex: Busco companhia, quero um amigo para meus filhos, preciso de um cão de guarda, etc."
                              {...field}
                            />
                          </FormControl>
                          <FormDescription>
                            Nos ajuda a encontrar o pet ideal para você (10-300
                            caracteres)
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="socialEnvironment"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Como é o Ambiente Social?</FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            value={field.value}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Selecione" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="calmo">
                                Calmo - Poucas visitas, rotina tranquila
                              </SelectItem>
                              <SelectItem value="moderado">
                                Moderado - Visitas ocasionais
                              </SelectItem>
                              <SelectItem value="agitado">
                                Agitado - Muitas visitas, saídas frequentes
                              </SelectItem>
                            </SelectContent>
                          </Select>
                          <FormDescription>
                            Frequência de visitantes e eventos sociais
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                )}

                {/* Step 5: Preferências */}
                {currentStep === 5 && (
                  <div className="space-y-4 animate-fade-in">
                    <FormField
                      control={form.control}
                      name="preferences.size"
                      render={() => (
                        <FormItem>
                          <FormLabel>Porte Preferido</FormLabel>
                          <div className="grid grid-cols-3 gap-3">
                            {(["pequeno", "medio", "grande"] as const).map(
                              (size) => (
                                <FormField
                                  key={size}
                                  control={form.control}
                                  name="preferences.size"
                                  render={({ field }) => (
                                    <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                                      <FormControl>
                                        <Checkbox
                                          checked={field.value?.includes(size)}
                                          onCheckedChange={(checked) => {
                                            const current = field.value || [];
                                            return checked
                                              ? field.onChange([
                                                  ...current,
                                                  size,
                                                ])
                                              : field.onChange(
                                                  current.filter(
                                                    (val) => val !== size
                                                  )
                                                );
                                          }}
                                        />
                                      </FormControl>
                                      <FormLabel className="font-normal capitalize">
                                        {size}
                                      </FormLabel>
                                    </FormItem>
                                  )}
                                />
                              )
                            )}
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="preferences.energy"
                      render={() => (
                        <FormItem>
                          <FormLabel>Nível de Energia</FormLabel>
                          <div className="grid grid-cols-3 gap-3">
                            {(["baixa", "media", "alta"] as const).map(
                              (energy) => (
                                <FormField
                                  key={energy}
                                  control={form.control}
                                  name="preferences.energy"
                                  render={({ field }) => (
                                    <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                                      <FormControl>
                                        <Checkbox
                                          checked={field.value?.includes(
                                            energy
                                          )}
                                          onCheckedChange={(checked) => {
                                            const current = field.value || [];
                                            return checked
                                              ? field.onChange([
                                                  ...current,
                                                  energy,
                                                ])
                                              : field.onChange(
                                                  current.filter(
                                                    (val) => val !== energy
                                                  )
                                                );
                                          }}
                                        />
                                      </FormControl>
                                      <FormLabel className="font-normal capitalize">
                                        {energy}
                                      </FormLabel>
                                    </FormItem>
                                  )}
                                />
                              )
                            )}
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="preferences.personality"
                      render={() => (
                        <FormItem>
                          <FormLabel>Personalidade</FormLabel>
                          <div className="grid grid-cols-2 gap-3">
                            {(
                              [
                                "calmo",
                                "brincalhao",
                                "independente",
                                "afetuoso",
                                "protetor",
                                "sociavel",
                              ] as const
                            ).map((personality) => (
                              <FormField
                                key={personality}
                                control={form.control}
                                name="preferences.personality"
                                render={({ field }) => (
                                  <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                                    <FormControl>
                                      <Checkbox
                                        checked={field.value?.includes(
                                          personality
                                        )}
                                        onCheckedChange={(checked) => {
                                          const current = field.value || [];
                                          return checked
                                            ? field.onChange([
                                                ...current,
                                                personality,
                                              ])
                                            : field.onChange(
                                                current.filter(
                                                  (val) => val !== personality
                                                )
                                              );
                                        }}
                                      />
                                    </FormControl>
                                    <FormLabel className="font-normal capitalize">
                                      {personality}
                                    </FormLabel>
                                  </FormItem>
                                )}
                              />
                            ))}
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                )}

                {/* Navigation Buttons */}
                <div className="flex justify-between pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={prevStep}
                    disabled={currentStep === 1}
                  >
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Voltar
                  </Button>

                  {currentStep < STEPS.length ? (
                    <Button type="button" onClick={nextStep}>
                      Próximo
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  ) : (
                    <Button type="submit" disabled={isLoading}>
                      {isLoading ? (
                        "Finalizando..."
                      ) : (
                        <>
                          Finalizar
                          <Check className="ml-2 h-4 w-4" />
                        </>
                      )}
                    </Button>
                  )}
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
