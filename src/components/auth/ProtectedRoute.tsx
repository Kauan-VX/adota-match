import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/use-auth";
import { Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export default function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isVerifyingRole, setIsVerifyingRole] = useState(true);

  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth/login");
      return;
    }

    if (!loading && user) {
      // Verificar role do usuário
      const verifyRole = async () => {
        try {
          const metaRole = (user as any)?.user_metadata?.role;

          // Se for admin, deixa passar
          if (metaRole === "admin") {
            setIsVerifyingRole(false);
            return;
          }

          // Buscar role no banco
          const { data: roleData } = await supabase
            .from("user_roles")
            .select("role")
            .eq("user_id", user.id)
            .maybeSingle();

          const userRole = roleData?.role || metaRole;

          // Verificar se a rota combina com o role
          if (location.pathname === "/dashboard" && userRole !== "adopter") {
            // Usuário não é adotante, redirecionar
            if (userRole === "institution") {
              navigate("/institution");
              return;
            } else if (userRole === "admin") {
              navigate("/admin");
              return;
            }
          } else if (
            location.pathname === "/institution" &&
            userRole !== "institution"
          ) {
            // Usuário não é instituição, redirecionar
            if (userRole === "adopter") {
              navigate("/dashboard");
              return;
            } else if (userRole === "admin") {
              navigate("/admin");
              return;
            }
          } else if (location.pathname === "/admin" && userRole !== "admin") {
            // Usuário não é admin, redirecionar
            if (userRole === "adopter") {
              navigate("/dashboard");
              return;
            } else if (userRole === "institution") {
              navigate("/institution");
              return;
            }
          }

          setIsVerifyingRole(false);
        } catch (error) {
          console.error("Erro ao verificar role:", error);
          setIsVerifyingRole(false);
        }
      };

      verifyRole();
    }
  }, [user, loading, navigate, location.pathname]);

  if (loading || isVerifyingRole) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return <>{children}</>;
}
