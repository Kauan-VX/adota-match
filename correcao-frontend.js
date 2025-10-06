// Função de emergência para corrigir usuário no frontend
// Cole no console do navegador (F12) quando estiver logado

async function corrigirUsuario() {
  const userId = "b27d9282-ce76-4b41-b441-503da0395f49";

  console.log("Iniciando correção do usuário:", userId);

  try {
    // 1. Criar role
    const { error: roleError } = await supabase.from("user_roles").upsert({
      user_id: userId,
      role: "institution",
    });

    if (roleError) {
      console.error("Erro ao criar role:", roleError);
    } else {
      console.log("✅ Role criada com sucesso");
    }

    // 2. Criar profile
    const { error: profileError } = await supabase.from("profiles").upsert({
      user_id: userId,
      full_name: "Instituição Teste",
      email: "teste@exemplo.com",
    });

    if (profileError) {
      console.error("Erro ao criar profile:", profileError);
    } else {
      console.log("✅ Profile criado com sucesso");
    }

    // 3. Criar instituição
    const { error: institutionError } = await supabase
      .from("institutions")
      .upsert({
        user_id: userId,
        name: "Instituição Teste",
        cnpj: "00.000.000/0001-00",
        phone: "(11) 99999-9999",
        cep: "00000-000",
        street: "Rua Teste",
        number: "123",
        neighborhood: "Centro",
        city: "São Paulo",
        state: "SP",
        address: "Rua Teste, 123 - Centro",
        description: "Teste",
      });

    if (institutionError) {
      console.error("Erro ao criar instituição:", institutionError);
    } else {
      console.log("✅ Instituição criada com sucesso");
    }

    console.log("🎉 Correção concluída! Tente fazer login novamente.");
  } catch (error) {
    console.error("Erro geral:", error);
  }
}

// Execute a função
corrigirUsuario();
