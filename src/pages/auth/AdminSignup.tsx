import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, ShieldCheck } from "lucide-react";

export default function AdminSignup() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validações
    if (formData.password !== formData.confirmPassword) {
      toast({
        variant: "destructive",
        title: "Erro",
        description: "As senhas não coincidem",
      });
      return;
    }

    if (formData.password.length < 6) {
      toast({
        variant: "destructive",
        title: "Erro",
        description: "A senha deve ter no mínimo 6 caracteres",
      });
      return;
    }

    setLoading(true);

    try {
      // 1. Criar usuário no Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            full_name: formData.fullName,
            role: "admin",
          },
        },
      });

      if (authError) {
        console.error("Auth error:", authError);
        throw new Error(`Erro de autenticação: ${authError.message}`);
      }
      if (!authData.user) {
        throw new Error("Erro ao criar usuário - nenhum usuário retornado");
      }

      console.log("✅ Usuário criado:", authData.user.id);

      // 2. Criar perfil
      const { error: profileError } = await supabase.from("profiles").insert({
        user_id: authData.user.id,
        full_name: formData.fullName,
        email: formData.email,
      });

      if (profileError) {
        console.error("Profile error:", profileError);
        throw new Error(`Erro ao criar perfil: ${profileError.message}`);
      }

      console.log("✅ Perfil criado");

      // 3. Definir role como admin
      const { error: roleError } = await supabase.from("user_roles").insert({
        user_id: authData.user.id,
        role: "admin",
      });

      if (roleError) {
        console.error("Role error:", roleError);
        // If RLS prevents this, instruct the operator to run the SQL in the Supabase SQL Editor
        toast({
          variant: "destructive",
          title: "Erro ao definir role",
          description:
            roleError.code === "42501"
              ? "Ação bloqueada por RLS. Execute o script 'CRIAR-ADMIN-PARA-UUID-<UUID>.sql' no SQL Editor do Supabase para concluir a operação."
              : roleError.message,
        });
        throw new Error(`Erro ao definir role: ${roleError.message}`);
      }

      console.log("✅ Role definida como admin");

      toast({
        title: "✅ Admin criado com sucesso!",
        description: "Você será redirecionado para fazer login...",
      });

      // Aguardar 2 segundos e redirecionar para login
      setTimeout(() => {
        navigate("/auth/login");
      }, 2000);
    } catch (error) {
      console.error("Erro ao criar admin:", error);
      toast({
        variant: "destructive",
        title: "Erro ao criar admin",
        description:
          error instanceof Error ? error.message : "Tente novamente mais tarde",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-secondary-50 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <div className="flex items-center gap-2 justify-center mb-2">
            <ShieldCheck className="h-8 w-8 text-primary-600" />
          </div>
          <CardTitle className="text-2xl font-bold text-center">
            Criar Admin
          </CardTitle>
          <CardDescription className="text-center">
            Cadastro de administrador do sistema
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="fullName">Nome Completo</Label>
              <Input
                id="fullName"
                type="text"
                placeholder="João Silva"
                value={formData.fullName}
                onChange={(e) =>
                  setFormData({ ...formData, fullName: e.target.value })
                }
                required
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="admin@adoptspark.com"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                required
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Senha</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
                required
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirmar Senha</Label>
              <Input
                id="confirmPassword"
                type="password"
                placeholder="••••••••"
                value={formData.confirmPassword}
                onChange={(e) =>
                  setFormData({ ...formData, confirmPassword: e.target.value })
                }
                required
                disabled={loading}
              />
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Criar Admin
            </Button>

            <div className="text-center text-sm text-gray-600">
              Já tem uma conta?{" "}
              <Button
                type="button"
                variant="link"
                className="p-0 h-auto font-semibold text-primary-600"
                onClick={() => navigate("/auth/login")}
                disabled={loading}
              >
                Fazer login
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
