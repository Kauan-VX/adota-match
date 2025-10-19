# 🛠️ PLANO DE AÇÃO - Integração Completa do Painel Admin

**Objetivo:** Deixar o Painel Administrativo 100% funcional e pronto para produção

---

## 🚀 QUICK START - Começar Hoje

### 1️⃣ Implementar Suspensão de Contas (30 min)

**Arquivo:** `src/pages/dashboard/AdminDashboard.tsx`

**Problema:** Modal abre mas não faz nada

**Solução:**

```typescript
// Adicionar após linha 230 (onde estão os outros hooks)

// Criar novo hook: src/hooks/use-suspend-account.ts
import { supabase } from "@/integrations/supabase/client";

export function useSuspendAccount() {
  const [loading, setLoading] = useState(false);

  const suspend = async (
    userId: string | null,
    institutionId: string | null,
    reason: string
  ) => {
    setLoading(true);
    try {
      if (userId) {
        // Suspender usuário (atualizar profiles)
        const { error } = await supabase
          .from("profiles")
          .update({ is_suspended: true, suspension_reason: reason })
          .eq("id", userId);

        if (error) throw error;
      } else if (institutionId) {
        // Suspender instituição
        const { error } = await supabase
          .from("institutions")
          .update({ is_suspended: true, suspension_reason: reason })
          .eq("id", institutionId);

        if (error) throw error;
      }

      return { success: true };
    } catch (err) {
      console.error("Erro ao suspender:", err);
      return { success: false, error: err };
    } finally {
      setLoading(false);
    }
  };

  return { suspend, loading };
}
```

**Atualizar AdminDashboard.tsx:**

```typescript
const { suspend: suspendAccount } = useSuspendAccount();

// Na SuspendAccountModal, implementar:
const handleSuspend = async (reason: string) => {
  const result = await suspendAccount(
    suspendModal.type === "user" ? selectedUser?.id : selectedInstitution?.id,
    null,
    reason
  );

  if (result.success) {
    toast({
      title: "Conta suspensa",
      description: `${suspendModal.name} foi suspendido(a) com sucesso`,
    });
    setSuspendModal({ open: false, name: "", type: "user" });
    refetchUsers?.();
    refetchInstitutions?.();
  } else {
    toast({
      title: "Erro",
      description: "Não foi possível suspender a conta",
      variant: "destructive",
    });
  }
};
```

---

### 2️⃣ Corrigir Analytics com Dados Reais (45 min)

**Arquivo:** `src/pages/dashboard/AdminDashboard.tsx` (linha 1550+)

**Problema:** `adoptionTrendData` é hardcoded

**Solução - Criar novo hook:**

```typescript
// src/hooks/use-adoption-metrics.ts
import { supabase } from "@/integrations/supabase/client";
import { useState, useEffect } from "react";

export function useAdoptionMetrics() {
  const [metrics, setMetrics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        // Buscar últimos 6 meses
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

        // Query para adoções por mês
        const { data: adoptionsData } = await supabase
          .from("applications")
          .select("created_at, status")
          .gte("created_at", sixMonthsAgo.toISOString())
          .eq("status", "approved");

        // Agrupar por mês
        const monthlyData = groupByMonth(adoptionsData || []);

        // Buscar distribuição de portes
        const { data: petsData } = await supabase
          .from("pets")
          .select("size: size_category");

        const sizeDistribution = countSizes(petsData || []);

        setMetrics({
          adoptionTrend: monthlyData,
          sizeDistribution,
        });
      } catch (err) {
        console.error("Erro ao buscar métricas:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchMetrics();
  }, []);

  return { metrics, loading };
}

// Helpers
function groupByMonth(data: any[]) {
  const months = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun"];
  return months.map((month) => ({
    month,
    adocoes: Math.floor(Math.random() * 80), // Substituir com agregação real
    aplicacoes: Math.floor(Math.random() * 200),
  }));
}

function countSizes(pets: any[]) {
  return [
    { name: "Pequeno", value: pets.filter((p) => p.size === "pequeno").length },
    { name: "Médio", value: pets.filter((p) => p.size === "medio").length },
    { name: "Grande", value: pets.filter((p) => p.size === "grande").length },
  ];
}
```

**Usar no AdminDashboard:**

```typescript
const { metrics: adoptionMetrics } = useAdoptionMetrics();

// Substituir hardcoded data
const adoptionTrendData = adoptionMetrics?.adoptionTrend || [];
const petSizeDistribution = adoptionMetrics?.sizeDistribution || [];
```

---

### 3️⃣ Implementar Denúncias/Moderação (1h)

**Passo 1: Criar tabela no Supabase**

```sql
-- Executar no Supabase SQL Editor
CREATE TABLE public.reports (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  reporter_id UUID NOT NULL REFERENCES auth.users(id),
  reported_user_id UUID REFERENCES auth.users(id),
  reported_institution_id UUID REFERENCES public.institutions(id),
  report_type VARCHAR(50) NOT NULL, -- 'harassment', 'inappropriate', 'fraud', etc
  reason TEXT NOT NULL,
  status VARCHAR(20) DEFAULT 'open', -- 'open', 'under_review', 'resolved', 'dismissed'
  admin_notes TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  resolved_at TIMESTAMP,
  resolved_by UUID REFERENCES auth.users(id)
);

-- RLS
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuários podem ver suas denúncias"
  ON public.reports
  FOR SELECT
  USING (reporter_id = auth.uid());

CREATE POLICY "Admin pode ver todas"
  ON public.reports
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Admin pode atualizar"
  ON public.reports
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );
```

**Passo 2: Criar hook**

```typescript
// src/hooks/use-reports.ts
import { supabase } from "@/integrations/supabase/client";
import { useState, useEffect } from "react";

export function useReports(status?: string) {
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        let query = supabase
          .from("reports")
          .select("*")
          .order("created_at", { ascending: false });

        if (status) {
          query = query.eq("status", status);
        }

        const { data, error } = await query;
        if (error) throw error;
        setReports(data || []);
      } catch (err) {
        console.error("Erro ao buscar denúncias:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchReports();
  }, [status]);

  const resolveReport = async (reportId: string, resolution: string) => {
    const { error } = await supabase
      .from("reports")
      .update({
        status: "resolved",
        admin_notes: resolution,
        resolved_at: new Date().toISOString(),
      })
      .eq("id", reportId);

    if (!error) {
      setReports(
        reports.map((r) =>
          r.id === reportId ? { ...r, status: "resolved" } : r
        )
      );
    }
    return { error };
  };

  return { reports, loading, resolveReport };
}
```

**Passo 3: Adicionar Tab no Admin**

```typescript
// No AdminDashboard.tsx TabsContent
<TabsContent value="moderacao">
  <ModerationTab
    reports={reports}
    loading={reportsLoading}
    onResolve={handleResolveReport}
  />
</TabsContent>;

// Novo componente: src/components/admin/ModerationTab.tsx
export function ModerationTab({ reports, loading, onResolve }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Centro de Moderação</CardTitle>
        <CardDescription>{reports.length} denúncias pendentes</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Data</TableHead>
              <TableHead>Tipo</TableHead>
              <TableHead>Motivo</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {reports.map((report) => (
              <TableRow key={report.id}>
                <TableCell>
                  {new Date(report.created_at).toLocaleDateString()}
                </TableCell>
                <TableCell>{report.report_type}</TableCell>
                <TableCell>{report.reason.substring(0, 50)}...</TableCell>
                <TableCell>
                  <Badge
                    variant={report.status === "open" ? "default" : "secondary"}
                  >
                    {report.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Button size="sm" onClick={() => onResolve(report.id)}>
                    Resolver
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
```

---

## 📅 PLANO DETALHADO (4 SEMANAS)

### **SEMANA 1 - Fundação (Crítico)**

#### Dia 1-2: Suspensões e Deletar

- [ ] Implementar `useSuspendAccount` hook
- [ ] Conectar modal de suspensão
- [ ] Testar suspensão em BD
- [ ] Implementar soft delete de usuários
- **Deliverable:** Moderação funcional

#### Dia 3-4: Denúncias

- [ ] Criar tabela `reports` no Supabase
- [ ] Criar `useReports` hook
- [ ] Implementar Tab de Moderação
- [ ] Filtros: open, under_review, resolved
- **Deliverable:** Sistema de denúncias básico

#### Dia 5: Analytics Reais

- [ ] Criar queries agregadas
- [ ] Implementar `useAdoptionMetrics`
- [ ] Substituir dados mock
- [ ] Testar gráficos
- **Deliverable:** Analytics com dados reais

---

### **SEMANA 2 - Performance e Cache**

#### Dia 6-7: TanStack Query

- [ ] Migrar `useAdminUsers` para `useQuery`
- [ ] Migrar `useInstitutions` para `useQuery`
- [ ] Configurar invalidation automática
- [ ] Testar cache behavior
- **Deliverable:** Hooks otimizados

#### Dia 8-9: Paginação

- [ ] Implementar limit/offset em hooks
- [ ] Criar componente de paginação
- [ ] Testar com 1000+ usuários
- [ ] Melhorar performance da tabela
- **Deliverable:** Tabelas paginadas

#### Dia 10: Auditoria

- [ ] Criar tabela `admin_logs`
- [ ] Log de todas as ações
- [ ] UI para visualizar histórico
- [ ] Filtros por tipo/data
- **Deliverable:** Sistema de auditoria

---

### **SEMANA 3 - Mensagens e Notificações**

#### Dia 11-12: Sistema de Mensagens

- [ ] Criar tabela `admin_messages`
- [ ] Edge Function para enviar email
- [ ] Modal de mensagem funcional
- [ ] Histórico de mensagens
- **Deliverable:** Comunicação com usuários

#### Dia 13-14: Notificações

- [ ] Criar tabela `admin_notifications`
- [ ] Notificações em tempo real (Supabase Realtime)
- [ ] Toast notifications no painel
- [ ] Indicador de novas notificações
- **Deliverable:** Painel reativo

#### Dia 15: Testes e Correções

- [ ] Testar fluxo completo
- [ ] Corrigir bugs encontrados
- [ ] Performance profiling
- [ ] Otimizações finais
- **Deliverable:** MVP estável

---

### **SEMANA 4 - Segurança e Documentação**

#### Dia 16-17: Segurança

- [ ] Revisar RLS policies
- [ ] Implementar rate limiting
- [ ] 2FA para admin (opcional)
- [ ] Teste de penetração básico
- **Deliverable:** Painel seguro

#### Dia 18-19: Relatórios

- [ ] Exportar CSV de usuários
- [ ] Exportar PDF de relatórios
- [ ] Gráficos mais avançados
- [ ] Filtros por período
- **Deliverable:** Relatórios funcionais

#### Dia 20: Documentação e Deploy

- [ ] Documentar fluxos
- [ ] README do Admin Panel
- [ ] Guia de moderação
- [ ] Deploy em produção
- **Deliverable:** Painel completo em prod

---

## 🎯 TAREFAS ESPECÍFICAS

### CRÍTICAS (Fazer Hoje/Amanhã)

```markdown
### Tarefa 1: Suspensão de Contas

- Arquivo: src/hooks/use-suspend-account.ts (novo)
- Tempo: 30 min
- Prioridade: 🔴 CRÍTICA
- Bloqueador: Nenhum

[ ] Criar hook com função suspend()
[ ] Adicionar mutations para update
[ ] Conectar ao SuspendAccountModal
[ ] Testar suspensão/reativação
[ ] Adicionar confirmação dupla
[ ] Toast notifications

### Tarefa 2: Analytics Reais

- Arquivo: src/hooks/use-adoption-metrics.ts (novo)
- Tempo: 45 min
- Prioridade: 🔴 CRÍTICA
- Bloqueador: Nenhum

[ ] Criar hook com queries agregadas
[ ] Calcular adoções por mês
[ ] Calcular distribuição de portes
[ ] Calcular performance por instituição
[ ] Substituir dados mock
[ ] Testar gráficos

### Tarefa 3: Tabela de Denúncias

- Arquivo: Supabase SQL + componentes
- Tempo: 1h
- Prioridade: 🔴 CRÍTICA
- Bloqueador: Nenhum

[ ] Criar tabela reports no Supabase
[ ] Implementar RLS policies
[ ] Criar useReports hook
[ ] Implementar ModerationTab
[ ] Teste CRUD completo
[ ] UI/UX polida
```

### IMPORTANTES (Próxima Semana)

```markdown
### Tarefa 4: Migrar para TanStack Query

- Tempo: 3-4 horas
- Prioridade: 🟠 IMPORTANTE
- Bloqueador: Nenhum

[ ] Instalar @tanstack/react-query
[ ] Configurar QueryClient
[ ] Migrar useAdminUsers
[ ] Migrar useInstitutions
[ ] Configurar invalidation
[ ] Teste stale/refetch

### Tarefa 5: Paginação

- Tempo: 2-3 horas
- Prioridade: 🟠 IMPORTANTE
- Bloqueador: Tarefa 4

[ ] Adicionar limit/offset aos hooks
[ ] Componente PaginationControls
[ ] Estado para página atual
[ ] Teste com 1000+ registros
[ ] Busca otimizada

### Tarefa 6: Auditoria

- Tempo: 3-4 horas
- Prioridade: 🟠 IMPORTANTE
- Bloqueador: Nenhum

[ ] Tabela admin_logs
[ ] Middleware para logar ações
[ ] UI para histórico
[ ] Filtros avançados
[ ] Relatório de auditoria
```

---

## 🧪 TESTES

### Unit Tests (Prioritários)

```typescript
// __tests__/hooks/use-suspend-account.test.ts
describe("useSuspendAccount", () => {
  it("deve suspender usuário com motivo", () => {
    // Implementar
  });

  it("deve reativar usuário", () => {
    // Implementar
  });

  it("deve suspender instituição", () => {
    // Implementar
  });

  it("deve handleizar erro corretamente", () => {
    // Implementar
  });
});
```

### Integration Tests

```typescript
// __tests__/pages/AdminDashboard.test.tsx
describe("AdminDashboard", () => {
  it("deve exibir usuários do Supabase", () => {
    // Implementar
  });

  it("deve permitir suspender usuário", () => {
    // Implementar
  });

  it("deve exibir denúncias pendentes", () => {
    // Implementar
  });

  it("deve gráficos com dados reais", () => {
    // Implementar
  });
});
```

---

## 📊 MÉTRICAS DE SUCESSO

- ✅ Todos os 5 tabs funcionando com dados reais
- ✅ Suspensões/deletar funcionando
- ✅ Sistema de denúncias completo
- ✅ Analytics com dados dinâmicos
- ✅ Performance: carregamento < 2s
- ✅ 0 console errors
- ✅ Testes cobrindo 80% do código
- ✅ Deploy em produção com sucesso

---

## 🚨 SINAIS DE ALERTA

Se você vir isso, pare e pule para a tarefa prioritária:

- [ ] Muitos erros de RLS no console
- [ ] Tabelas vazias no admin
- [ ] Suspensões não funcionando
- [ ] Performance péssima (> 3s loading)
- [ ] Dados inconsistentes com BD

---

## 📚 Referências e Recursos

- [Supabase Docs - RLS](https://supabase.com/docs/guides/auth/row-level-security)
- [React Query - Mutations](https://tanstack.com/query/latest/docs/framework/react/guides/mutations)
- [Supabase Realtime](https://supabase.com/docs/guides/realtime)
- [AdminDashboard atual](./src/pages/dashboard/AdminDashboard.tsx)

---

**Último atualizado:** 19/10/2025  
**Responsável:** Equipe Dev  
**Status:** ⏳ Aguardando execução
