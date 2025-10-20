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
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { setCurrentUser } = useAuth();

  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (values: LoginInput) => {
    setIsLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: values.email,
        password: values.password,
      });

      if (error) {
        console.log(error.message);
        if (error.message === "Email not confirmed") {
          toast.error("Por favor, confirme seu email antes de entrar.");
        } else {
          toast.error("Email ou senha incorretos");
        }

        setIsLoading(false);
        return;
      }

      if (data.user) {
        setCurrentUser(data.user);

        // Prefer role from auth metadata if present (covers case where user_roles was overwritten)
        const metaRole =
          (data.user as any)?.raw_user_meta_data?.role ||
          (data.user as any)?.user_metadata?.role;
        if (metaRole === "admin") {
          toast.success("Login realizado com sucesso!");
          navigate("/admin");
          setIsLoading(false);
          return;
        }

        // Verificar role do usuário
        const { data: roleData, error: roleError } = await supabase
          .from("user_roles")
          .select("role")
          .eq("user_id", data.user.id)
          .maybeSingle();

        // Se não encontrar role, tentar recuperar do user_metadata
        const userRole =
          roleData?.role || (data.user as any)?.user_metadata?.role;

        if (userRole === "institution") {
          // Se não existir user_role mas existe metadados, criar o registro
          if (!roleData) {
            await supabase.from("user_roles").insert({
              user_id: data.user.id,
              role: "institution",
            });
          }
          navigate("/institution");
        } else if (userRole === "adopter") {
          // Se não existir user_role mas existe metadados, criar o registro
          if (!roleData) {
            await supabase.from("user_roles").insert({
              user_id: data.user.id,
              role: "adopter",
            });
          }
          navigate("/dashboard");
        } else {
          // Usuário sem role definida
          toast.error("Perfil não encontrado. Complete seu cadastro primeiro.");
          navigate("/");
          return;
        }

        toast.success("Login realizado com sucesso!");
      }
    } catch (error) {
      console.error("Erro no login:", error);
      toast.error("Erro inesperado. Tente novamente.");
    } finally {
      setIsLoading(false);
    }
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
    </>
  );
}
