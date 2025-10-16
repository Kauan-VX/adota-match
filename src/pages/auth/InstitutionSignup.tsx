import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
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
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { MaskedInput } from "@/components/ui/masked-input";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";
import {
  institutionSignupSchema,
  type InstitutionSignupInput,
} from "@/lib/validation/schemas";
import { Building2, ArrowLeft, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useCep } from "@/hooks/use-cep";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";

export default function InstitutionSignup() {
  const navigate = useNavigate();
  const { signUp, signIn } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const { fetchCep, loading: cepLoading } = useCep();

  const form = useForm<InstitutionSignupInput>({
    resolver: zodResolver(institutionSignupSchema),
    defaultValues: {
      name: "",
      cnpj: "",
      email: "",
      phone: "",
      cep: "",
      street: "",
      number: "",
      complement: "",
      neighborhood: "",
      city: "",
      state: "",
      description: "",
      policies: "",
      password: "",
      acceptTerms: false,
    },
  });

  const commonCities = [
    "São Paulo",
    "Rio de Janeiro",
    "Belo Horizonte",
    "Salvador",
    "Curitiba",
  ];

  const handleCepBlur = async () => {
    const cep = form.getValues("cep");
    if (cep && cep.length === 9) {
      const data = await fetchCep(cep);
      if (data) {
        form.setValue("street", data.logradouro);
        form.setValue("neighborhood", data.bairro);
        form.setValue("city", data.localidade);
        form.setValue("state", data.uf);
        form.setValue("complement", data.complemento);
      }
    }
  };

  const onSubmit = async (data: InstitutionSignupInput) => {
    setIsLoading(true);

    console.log("InstitutionSignup - Iniciando cadastro...");

    // Create auth user
    const { data: signUpData, error: signUpError } = await signUp(
      data.email,
      data.password,
      {
        full_name: data.name,
        phone: data.phone,
      }
    );

    console.log("InstitutionSignup - SignUp Data:", signUpData);
    console.log("InstitutionSignup - SignUp Error:", signUpError);

    if (signUpError) {
      console.error("InstitutionSignup - Erro no signup:", signUpError);
      toast.error(
        signUpError.message === "User already registered"
          ? "Email já cadastrado"
          : "Erro ao criar conta"
      );
      setIsLoading(false);
      return;
    }

    // If no session, try to sign in to establish one
    if (!signUpData?.session && signUpData?.user) {
      console.log(
        "InstitutionSignup - Sem sessão, fazendo login automático..."
      );
      const { error: signInError } = await signIn(data.email, data.password);

      if (signInError) {
        console.error(
          "InstitutionSignup - Erro no login automático:",
          signInError
        );
        toast.success("Cadastro realizado! Faça login para continuar.");
        setIsLoading(false);
        navigate("/auth/login");
        return;
      }

      // Wait for session to be established
      await new Promise((resolve) => setTimeout(resolve, 500));
    }

    // Get the current session user
    const {
      data: { user },
      error: getUserError,
    } = await supabase.auth.getUser();

    console.log("InstitutionSignup - User final:", user);
    console.log("InstitutionSignup - GetUser Error:", getUserError);

    if (!user) {
      console.error("InstitutionSignup - Erro: nenhum usuário autenticado");
      toast.error("Erro ao autenticar. Faça login para continuar.");
      setIsLoading(false);
      navigate("/auth/login");
      return;
    }

    // Create or update profile
    console.log("InstitutionSignup - Criando profile para user:", user.id);
    const { error: profileError } = await supabase.from("profiles").upsert(
      {
        user_id: user.id,
        full_name: data.name,
        email: data.email,
        phone: data.phone,
        cep: data.cep,
        street: data.street,
        number: data.number,
        complement: data.complement || null,
        neighborhood: data.neighborhood,
        city: data.city,
        state: data.state,
      },
      {
        onConflict: "user_id",
      }
    );

    console.log("InstitutionSignup - Profile Error:", profileError);

    if (profileError) {
      console.error("InstitutionSignup - Erro ao criar perfil:", profileError);
      toast.error("Erro ao criar perfil: " + profileError.message);
      setIsLoading(false);
      return;
    }

    // Create institution
    console.log("InstitutionSignup - Criando institution para user:", user.id);
    const fullAddress = `${data.street}, ${data.number}${
      data.complement ? ", " + data.complement : ""
    } - ${data.neighborhood}`;

    const { error: institutionError } = await supabase
      .from("institutions")
      .insert({
        user_id: user.id,
        name: data.name,
        cnpj: data.cnpj,
        phone: data.phone,
        cep: data.cep,
        street: data.street,
        number: data.number,
        complement: data.complement || null,
        neighborhood: data.neighborhood,
        city: data.city,
        state: data.state,
        address: fullAddress,
        description: data.description || null,
        policies: data.policies || null,
      });

    console.log("InstitutionSignup - Institution Error:", institutionError);

    if (institutionError) {
      console.error(
        "InstitutionSignup - Erro ao criar instituição:",
        institutionError
      );
      toast.error("Erro ao criar instituição: " + institutionError.message);
      setIsLoading(false);
      return;
    }

    // Create user role
    // Before creating role, check if backend already marked this user as admin
    const { data: authUser } = await supabase.auth.getUser();
    const metaRole =
      (authUser?.user as any)?.raw_user_meta_data?.role ||
      (authUser?.user as any)?.user_metadata?.role;

    if (metaRole === "admin") {
      toast.info(
        "Conta de administrador detectada. Você será redirecionado ao painel admin."
      );
      setIsLoading(false);
      navigate("/admin");
      return;
    }

    const { error: roleError } = await supabase.from("user_roles").insert({
      user_id: user.id,
      role: "institution",
    });

    if (roleError) {
      console.error("Erro ao criar role de instituição:", roleError);
      toast.error("Erro ao criar permissões do usuário. Tente novamente.");
      setIsLoading(false);
      return;
    }

    toast.success("Cadastro realizado! Bem-vindo ao PetMatch.");
    setIsLoading(false);
    navigate("/institution");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 via-background to-secondary/10 p-4">
      <div className="w-full max-w-2xl">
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
              <Building2 className="h-6 w-6 text-primary-foreground" />
            </div>
            <CardTitle className="text-2xl">Cadastro de Instituição</CardTitle>
            <CardDescription>
              Registre sua organização para divulgar pets
            </CardDescription>
          </CardHeader>

          <CardContent>
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-4"
              >
                <div className="grid md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nome da Instituição</FormLabel>
                        <FormControl>
                          <Input placeholder="Instituto Patinhas" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="cnpj"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>CNPJ</FormLabel>
                        <FormControl>
                          <MaskedInput
                            mask="cnpj"
                            placeholder="XX.XXX.XXX/XXXX-XX"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                          <Input
                            type="email"
                            placeholder="contato@instituicao.org"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Telefone</FormLabel>
                        <FormControl>
                          <MaskedInput
                            mask="phone"
                            placeholder="(XX) XXXXX-XXXX"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="cep"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>CEP</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <MaskedInput
                            mask="cep"
                            placeholder="XXXXX-XXX"
                            {...field}
                            onBlur={handleCepBlur}
                          />
                          {cepLoading && (
                            <Loader2 className="absolute right-3 top-3 h-4 w-4 animate-spin" />
                          )}
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid md:grid-cols-3 gap-4">
                  <FormField
                    control={form.control}
                    name="street"
                    render={({ field }) => (
                      <FormItem className="md:col-span-2">
                        <FormLabel>Endereço</FormLabel>
                        <FormControl>
                          <Input placeholder="Rua, Avenida..." {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="number"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Número</FormLabel>
                        <FormControl>
                          <Input placeholder="123" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="complement"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Complemento (opcional)</FormLabel>
                        <FormControl>
                          <Input placeholder="Sala 101" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="neighborhood"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Bairro</FormLabel>
                        <FormControl>
                          <Input placeholder="Centro" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid md:grid-cols-3 gap-4">
                  <FormField
                    control={form.control}
                    name="city"
                    render={({ field }) => (
                      <FormItem className="md:col-span-2">
                        <FormLabel>Cidade</FormLabel>
                        <FormControl>
                          <Select
                            onValueChange={(val) => field.onChange(val)}
                            value={field.value}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Selecione a cidade" />
                            </SelectTrigger>
                            <SelectContent>
                              {commonCities.map((c) => (
                                <SelectItem key={c} value={c}>
                                  {c}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="state"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Estado</FormLabel>
                        <FormControl>
                          <Input placeholder="SP" maxLength={2} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Descrição</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Conte sobre sua instituição..."
                          rows={3}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="policies"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Políticas de Adoção</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Descreva suas políticas e requisitos..."
                          rows={3}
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

                <FormField
                  control={form.control}
                  name="acceptTerms"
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
                          Aceito os{" "}
                          <a href="#" className="text-primary hover:underline">
                            termos e condições
                          </a>
                        </FormLabel>
                        <FormMessage />
                      </div>
                    </FormItem>
                  )}
                />

                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? "Cadastrando..." : "Criar Conta"}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
