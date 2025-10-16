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

    // Fallback: check role from auth user metadata first (useful if user_roles was temporarily overwritten)
    const metaRole =
      (user as any)?.raw_user_meta_data?.role ||
      (user as any)?.user_metadata?.role;
    if (metaRole === "admin") {
      // If metadata indicates admin, prefer that and redirect immediately
      navigate("/admin");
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
      toast.error(
        "Conta não configurada corretamente. Entre em contato com o suporte."
      );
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5 flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-primary hover:text-primary/80 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar
          </Link>
        </div>

        <Card>
          <CardHeader className="text-center space-y-4">
            <div className="flex justify-center">
              <div className="p-3 bg-primary/10 rounded-full">
                <Heart className="h-8 w-8 text-primary" />
              </div>
            </div>
            <div>
              <CardTitle className="text-2xl">Entrar na Conta</CardTitle>
              <CardDescription>
                Acesse sua conta para gerenciar adoções
              </CardDescription>
            </div>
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

            <div className="mt-6 text-center space-y-4">
              <div className="text-sm text-muted-foreground">
                Não tem uma conta?
              </div>

              <div className="space-y-2">
                <Button variant="outline" className="w-full" asChild>
                  <Link to="/auth/adopter-signup">Quero Adotar um Pet</Link>
                </Button>

                <Button variant="outline" className="w-full" asChild>
                  <Link to="/auth/institution-signup">Sou uma Instituição</Link>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
