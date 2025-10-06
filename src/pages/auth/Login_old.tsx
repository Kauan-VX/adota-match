import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router-dom";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Heart, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";

const loginSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(1, "Senha é obrigatória"),
});

type LoginInput = z.infer<typeof loginSchema>;

export default function Login() {
  const navigate = useNavigate();
  const { signIn } = useAuth();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: LoginInput) => {
    setIsLoading(true);

    const { error } = await signIn(data.email, data.password);

    if (error) {
      toast.error(
        error.message === "Invalid login credentials"
          ? "Email ou senha inválidos"
          : "Erro ao fazer login"
      );
      setIsLoading(false);
      return;
    }

    // Get user and check role
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      toast.error("Erro ao obter dados do usuário");
      setIsLoading(false);
      return;
    }

    // Check user role
    const { data: roleData, error: roleError } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .maybeSingle();

    if (roleError) {
      console.error("Erro ao verificar role:", roleError);
      toast.error("Erro ao verificar permissões");
      setIsLoading(false);
      return;
    }

    // Se não tem role, usuário foi criado incorretamente
    if (!roleData) {
      toast.error("Conta não configurada corretamente. Entre em contato com o suporte.");
      setIsLoading(false);
      return;
    }

    toast.success("Login realizado com sucesso!");

    // Redirect based on role
    if (roleData.role === "institution") {
      navigate("/institution");
    } else if (roleData.role === "adopter") {
      // Check if adopter profile is complete
      const { data: adopterData } = await supabase
        .from("adopters")
        .select("id")
        .eq("user_id", user.id)
        .maybeSingle();

      if (adopterData) {
        navigate("/dashboard");
      } else {
        navigate("/auth/adopter-onboarding");
      }
    } else if (roleData.role === "admin") {
      navigate("/admin");
    } else {
      toast.error("Tipo de conta não reconhecido");
      setIsLoading(false);
    }
  };

    console.log("Login - User ID:", user.id);
    console.log("Login - Role Data:", roleData);
    console.log("Login - Role Error:", roleError);

    // Se não encontrou role, tentar corrigir usuário de instituição incompleto
    if (!roleData) {
      console.log(
        "Login - Nenhuma role encontrada, verificando se é usuário de instituição incompleto..."
      );

      // Tentar corrigir usuário de instituição incompleto
      const fixed = await checkAndFixInstitutionUser(user.id, user.email || "");

      if (fixed) {
        // Re-verificar role após correção
        const { data: newRoleData } = await supabase
          .from("user_roles")
          .select("role")
          .eq("user_id", user.id)
          .maybeSingle();

        if (newRoleData?.role === "institution") {
          toast.success("Login realizado com sucesso! Dados restaurados.");
          console.log("Redirecionando para /institution após correção");
          navigate("/institution");
          return;
        }
      }

      // Se ainda não conseguiu corrigir, perguntar ao usuário que tipo de conta quer
      console.log("Abrindo modal de seleção de tipo de conta");
      setCurrentUser({ id: user.id, email: user.email || "" });
      setShowAccountTypeModal(true);
      setIsLoading(false);
      return;
    }

    toast.success("Login realizado com sucesso!");

    // Redirect based on role
    if (roleData?.role === "institution") {
      console.log("Redirecionando para /institution");
      navigate("/institution");
    } else if (roleData?.role === "adopter") {
      console.log("Redirecionando para dashboard ou onboarding");
      // Check if adopter profile is complete
      const { data: adopterData } = await supabase
        .from("adopters")
        .select("id")
        .eq("user_id", user.id)
        .maybeSingle();

      if (adopterData) {
        navigate("/dashboard");
      } else {
        navigate("/auth/adopter-onboarding");
      }
    } else if (roleData?.role === "admin") {
      console.log("Redirecionando para /admin");
      navigate("/admin");
    }
  };

  const handleSelectInstitution = async () => {
    if (!currentUser) return;

    setIsLoading(true);
    console.log("Usuário escolheu ser instituição, criando dados básicos...");

    const institutionFixed = await fixIncompleteInstitutionUser(
      currentUser.id,
      currentUser.email,
      "Instituição"
    );

    if (institutionFixed) {
      toast.success("Conta de instituição criada! Complete seu perfil.");
      setShowAccountTypeModal(false);
      navigate("/institution");
    } else {
      toast.error("Erro ao criar conta de instituição.");
      setIsLoading(false);
    }
  };

  const handleSelectAdopter = () => {
    console.log("Usuário escolheu ser adotante, redirecionando...");
    toast.info("Redirecionando para completar cadastro como adotante.");
    setShowAccountTypeModal(false);
    navigate("/auth/adopter-onboarding");
  };

  const handleCloseModal = () => {
    setShowAccountTypeModal(false);
    setCurrentUser(null);
  };

  return (
    <>
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 via-background to-secondary/10 p-4">
        <div className="w-full max-w-md">
          <div className="mb-6">
            <Button variant="ghost" asChild>
              <Link to="/">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Voltar
              </Link>
            </Button>
          </div>

          <Card>
            <CardHeader className="text-center">
              <div className="mx-auto mb-4 h-12 w-12 rounded-full bg-primary flex items-center justify-center">
                <Heart className="h-6 w-6 text-primary-foreground" />
              </div>
              <CardTitle className="text-2xl">Entrar</CardTitle>
              <CardDescription>Acesse sua conta PetMatch</CardDescription>
            </CardHeader>

            <CardContent>
              <Form {...form}>
                <form
                  onSubmit={form.handleSubmit(onSubmit)}
                  className="space-y-4"
                >
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                          <Input
                            type="email"
                            placeholder="seu@email.com"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Senha</FormLabel>
                        <FormControl>
                          <Input
                            type="password"
                            placeholder="••••••••"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading ? "Entrando..." : "Entrar"}
                  </Button>
                </form>
              </Form>

              <div className="mt-6 space-y-3 text-center text-sm">
                <div>
                  Não tem uma conta?{" "}
                  <Link
                    to="/auth/adopter-signup"
                    className="text-primary hover:underline"
                  >
                    Cadastrar como Adotante
                  </Link>
                </div>
                <div>
                  <Link
                    to="/auth/institution-signup"
                    className="text-primary hover:underline"
                  >
                    Cadastrar como Instituição
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {showAccountTypeModal && (
        <AccountTypeSelectModal
          onSelectInstitution={handleSelectInstitution}
          onSelectAdopter={handleSelectAdopter}
          onClose={handleCloseModal}
          isLoading={isLoading}
        />
      )}
    </>
  );
}
