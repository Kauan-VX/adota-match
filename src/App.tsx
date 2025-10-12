import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/use-auth";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import Index from "./pages/Index";
import Login from "./pages/auth/Login";
import AdopterSignup from "./pages/auth/AdopterSignup";
import InstitutionSignup from "./pages/auth/InstitutionSignup";
import AdminSignup from "./pages/auth/AdminSignup";
import AdopterOnboarding from "./pages/auth/AdopterOnboarding";
import AdopterDashboard from "./pages/dashboard/AdopterDashboard";
import InstitutionDashboard from "./pages/dashboard/InstitutionDashboard";
import AdminDashboard from "./pages/dashboard/AdminDashboard";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/auth/login" element={<Login />} />
            <Route path="/auth/adopter-signup" element={<AdopterSignup />} />
            <Route
              path="/auth/institution-signup"
              element={<InstitutionSignup />}
            />
            <Route path="/auth/admin-signup" element={<AdminSignup />} />
            <Route
              path="/auth/adopter-onboarding"
              element={
                <ProtectedRoute>
                  <AdopterOnboarding />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <AdopterDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/institution"
              element={
                <ProtectedRoute>
                  <InstitutionDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <ProtectedRoute>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
