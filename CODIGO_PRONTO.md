# 💻 CÓDIGO PRONTO - Snippets para Implementação

Use este arquivo para copiar e colar o código das soluções recomendadas.

---

## 1️⃣ USE-SUSPEND-ACCOUNT.TS (30 min)

**Criar arquivo:** `src/hooks/use-suspend-account.ts`

```typescript
import { useState } from \"react\";
import { supabase } from \"@/integrations/supabase/client\";

interface SuspendResult {
  success: boolean;
  error?: Error | string;
}

export function useSuspendAccount() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const suspend = async (
    userId: string | null,
    institutionId: string | null,
    reason: string
  ): Promise<SuspendResult> => {
    setLoading(true);
    setError(null);

    try {
      if (!userId && !institutionId) {
        throw new Error(\"Usuário ou instituição deve ser fornecido\");
      }

      if (!reason || reason.trim().length === 0) {
        throw new Error(\"Motivo da suspensão é obrigatório\");
      }

      if (userId) {
        // Suspender usuário
        const { error: updateError } = await supabase
          .from(\"profiles\")
          .update({
            is_suspended: true,
            suspension_reason: reason,
            updated_at: new Date().toISOString(),
          })
          .eq(\"id\", userId);

        if (updateError) throw updateError;

        // Log de auditoria (opcional)
        console.log(`[AUDIT] Usuário ${userId} suspenso: ${reason}`);
      } else if (institutionId) {
        // Suspender instituição
        const { error: updateError } = await supabase
          .from(\"institutions\")
          .update({
            is_suspended: true,
            suspension_reason: reason,
            updated_at: new Date().toISOString(),
          })
          .eq(\"id\", institutionId);

        if (updateError) throw updateError;

        // Log de auditoria (opcional)
        console.log(`[AUDIT] Instituição ${institutionId} suspensa: ${reason}`);
      }

      return { success: true };
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      setError(errorMsg);
      console.error(\"Erro ao suspender:\", err);
      return { success: false, error: err as Error | string };
    } finally {
      setLoading(false);
    }
  };

  const reactivate = async (
    userId: string | null,
    institutionId: string | null
  ): Promise<SuspendResult> => {
    setLoading(true);
    setError(null);

    try {
      if (userId) {
        const { error: updateError } = await supabase
          .from(\"profiles\")
          .update({
            is_suspended: false,
            suspension_reason: null,
            updated_at: new Date().toISOString(),
          })
          .eq(\"id\", userId);

        if (updateError) throw updateError;
        console.log(`[AUDIT] Usuário ${userId} reativado`);
      } else if (institutionId) {
        const { error: updateError } = await supabase
          .from(\"institutions\")
          .update({
            is_suspended: false,
            suspension_reason: null,
            updated_at: new Date().toISOString(),
          })
          .eq(\"id\", institutionId);

        if (updateError) throw updateError;
        console.log(`[AUDIT] Instituição ${institutionId} reativada`);
      }

      return { success: true };
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      setError(errorMsg);
      return { success: false, error: err as Error | string };
    } finally {
      setLoading(false);
    }
  };

  return { suspend, reactivate, loading, error };
}
```

**Como usar no AdminDashboard:**

```typescript
// Adicionar na linha ~230 (onde importa outros hooks)
import { useSuspendAccount } from \"@/hooks/use-suspend-account\";

// No componente
export default function AdminDashboard() {
  const { suspend: suspendAccount, reactivate } = useSuspendAccount();

  // ... resto do código ...

  // Atualizar SuspendAccountModal com essa função:
  const handleSuspendConfirm = async (reason: string) => {
    let result;

    if (suspendModal.type === \"user\") {
      result = await suspendAccount(selectedUser?.id || null, null, reason);
    } else {
      result = await suspendAccount(
        null,
        selectedInstitution?.id || null,
        reason
      );
    }

    if (result.success) {
      toast({
        title: \"✅ Conta Suspensa\",
        description: `${suspendModal.name} foi suspenso(a) com sucesso`,
      });
      setSuspendModal({ open: false, name: \"\", type: \"user\" });
      refetchUsers?.();
      refetchInstitutions?.();
    } else {
      toast({
        title: \"❌ Erro\",
        description: result.error?.toString() || \"Não foi possível suspender\",
        variant: \"destructive\",
      });
    }
  };
}
```

---

## 2️⃣ USE-ADOPTION-METRICS.TS (45 min)

**Criar arquivo:** `src/hooks/use-adoption-metrics.ts`

```typescript
import { useState, useEffect } from \"react\";
import { supabase } from \"@/integrations/supabase/client\";

export interface AdoptionMetric {
  month: string;
  adocoes: number;
  aplicacoes: number;
}

export interface SizeDistribution {
  name: string;
  value: number;
}

export interface InstitutionPerformance {
  name: string;
  adocoes: number;
  pets: number;
}

export interface AdoptionMetrics {
  adoptionTrend: AdoptionMetric[];
  sizeDistribution: SizeDistribution[];
  institutionPerformance: InstitutionPerformance[];
  totalAdoptions: number;
  successRate: number;
}

export function useAdoptionMetrics() {
  const [metrics, setMetrics] = useState<AdoptionMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        setLoading(true);
        setError(null);

        // 1. Buscar adoções aprovadas dos últimos 6 meses
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

        const { data: applicationsData, error: appError } = await supabase
          .from(\"applications\")
          .select(\"id, status, created_at\")
          .gte(\"created_at\", sixMonthsAgo.toISOString());

        if (appError) throw appError;

        // 2. Buscar pets por tamanho
        const { data: petsData, error: petsError } = await supabase
          .from(\"pets\")
          .select(\"id, size_category\");

        if (petsError) throw petsError;

        // 3. Processar dados
        const adoptionTrend = processAdoptionTrend(applicationsData || []);
        const sizeDistribution = processSizeDistribution(petsData || []);
        const institutionPerformance = await processInstitutionPerformance();

        // Calcular totais
        const totalAdoptions = (applicationsData || []).filter(
          (app) => app.status === \"approved\"
        ).length;
        const totalApplications = (applicationsData || []).length;
        const successRate =
          totalApplications > 0
            ? Math.round((totalAdoptions / totalApplications) * 100)
            : 0;

        setMetrics({
          adoptionTrend,
          sizeDistribution,
          institutionPerformance,
          totalAdoptions,
          successRate,
        });
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : String(err);
        setError(errorMsg);
        console.error(\"Erro ao buscar métricas:\", err);
      } finally {
        setLoading(false);
      }
    };

    fetchMetrics();
  }, []);

  return { metrics, loading, error };
}

// ===== HELPERS =====

function processAdoptionTrend(applications: any[]): AdoptionMetric[] {
  const months = [\"Jan\", \"Fev\", \"Mar\", \"Abr\", \"Mai\", \"Jun\"];
  const monthsData = months.map((month, idx) => ({
    month,
    adocoes: 0,
    aplicacoes: 0,
  }));

  applications.forEach((app) => {
    const date = new Date(app.created_at);
    const monthIdx = date.getMonth();

    if (monthIdx < 6) {
      monthsData[monthIdx].aplicacoes += 1;
      if (app.status === \"approved\") {
        monthsData[monthIdx].adocoes += 1;
      }
    }
  });

  return monthsData;
}

function processSizeDistribution(pets: any[]): SizeDistribution[] {
  const distribution = {
    pequeno: 0,
    medio: 0,
    grande: 0,
  };

  pets.forEach((pet) => {
    const size = pet.size_category?.toLowerCase() || \"medio\";
    if (size in distribution) {
      distribution[size as keyof typeof distribution]++;
    }
  });

  return [
    { name: \"Pequeno\", value: distribution.pequeno },
    { name: \"Médio\", value: distribution.medio },
    { name: \"Grande\", value: distribution.grande },
  ];
}

async function processInstitutionPerformance(): Promise<InstitutionPerformance[]> {
  // Buscar instituições
  const { data: institutions } = await supabase
    .from(\"institutions\")
    .select(\"id, name\");

  if (!institutions) return [];

  // Para cada instituição, contar pets e adoções
  const performance = await Promise.all(
    institutions.map(async (inst) => {
      // Contar pets
      const { count: petCount } = await supabase
        .from(\"pets\")
        .select(\"id\", { count: \"exact\", head: true })
        .eq(\"institution_id\", inst.id);

      // Contar adoções (applications aprovadas)
      const { count: adoptionCount } = await supabase
        .from(\"applications\")
        .select(\"id\", { count: \"exact\", head: true })
        .in(
          \"pet_id\",
          // Subquery: pets dessa instituição
          await supabase
            .from(\"pets\")
            .select(\"id\")
            .eq(\"institution_id\", inst.id)
            .then((r) => r.data?.map((p: any) => p.id) || [])
        )
        .eq(\"status\", \"approved\");

      return {
        name: inst.name,
        adocoes: adoptionCount || 0,
        pets: petCount || 0,
      };
    })
  );

  return performance;
}
```

**Usar no AdminDashboard:**

```typescript
// Adicionar import
import { useAdoptionMetrics } from \"@/hooks/use-adoption-metrics\";

// Substituir os dados mock
const { metrics: adoptionMetrics } = useAdoptionMetrics();

// Nos dados dos gráficos
const adoptionTrendData = adoptionMetrics?.adoptionTrend || [];
const petSizeDistribution = adoptionMetrics?.sizeDistribution || [];
const institutionPerformance = adoptionMetrics?.institutionPerformance || [];

// Na analytics card
<StatCard
  title=\"Adoções (Total)\"
  value={adoptionMetrics?.totalAdoptions.toString() || \"0\"}
  icon={TrendingUp}
  description={`Taxa de sucesso: ${adoptionMetrics?.successRate || 0}%`}
/>
```

---

## 3️⃣ CRIAR TABELA REPORTS NO SUPABASE (10 min)

**Executar no Supabase SQL Editor:**

```sql
-- Criar tabela de denúncias
CREATE TABLE public.reports (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  reporter_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  reported_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  reported_institution_id UUID REFERENCES public.institutions(id) ON DELETE SET NULL,
  report_type VARCHAR(50) NOT NULL CHECK (
    report_type IN (
      'harassment',
      'inappropriate_content',
      'fraud',
      'animal_welfare',
      'other'
    )
  ),
  reason TEXT NOT NULL,
  description TEXT,
  status VARCHAR(20) DEFAULT 'open' CHECK (
    status IN ('open', 'under_review', 'resolved', 'dismissed')
  ),
  admin_notes TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  resolved_at TIMESTAMP,
  resolved_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  CONSTRAINT valid_target CHECK (
    (reported_user_id IS NOT NULL AND reported_institution_id IS NULL)
    OR (reported_user_id IS NULL AND reported_institution_id IS NOT NULL)
  )
);

-- Criar índices para performance
CREATE INDEX idx_reports_status ON public.reports(status);
CREATE INDEX idx_reports_reporter_id ON public.reports(reporter_id);
CREATE INDEX idx_reports_created_at ON public.reports(created_at DESC);

-- Habilitar RLS
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;

-- Policy: Usuários podem ver suas próprias denúncias
CREATE POLICY \"reports_select_own\"
  ON public.reports
  FOR SELECT
  USING (reporter_id = auth.uid());

-- Policy: Admin pode ver todas
CREATE POLICY \"reports_select_admin\"
  ON public.reports
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Policy: Admin pode atualizar
CREATE POLICY \"reports_update_admin\"
  ON public.reports
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Policy: Usuários podem criar
CREATE POLICY \"reports_insert_user\"
  ON public.reports
  FOR INSERT
  WITH CHECK (reporter_id = auth.uid());

-- Trigger para atualizar updated_at
CREATE TRIGGER update_reports_timestamp
  BEFORE UPDATE ON public.reports
  FOR EACH ROW
  EXECUTE FUNCTION update_timestamp();
```

---

## 4️⃣ USE-REPORTS.TS (30 min)

**Criar arquivo:** `src/hooks/use-reports.ts`

```typescript
import { useState, useEffect } from \"react\";
import { supabase } from \"@/integrations/supabase/client\";

export interface Report {
  id: string;
  reporter_id: string;
  reported_user_id?: string | null;
  reported_institution_id?: string | null;
  report_type: string;
  reason: string;
  description?: string | null;
  status: \"open\" | \"under_review\" | \"resolved\" | \"dismissed\";
  admin_notes?: string | null;
  created_at: string;
  updated_at: string;
  resolved_at?: string | null;
  resolved_by?: string | null;
}

export function useReports(status?: string) {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchReports = async () => {
    try {
      setLoading(true);
      setError(null);

      let query = supabase
        .from(\"reports\")
        .select(\"*\")
        .order(\"created_at\", { ascending: false });

      if (status) {
        query = query.eq(\"status\", status);
      }

      const { data, error: fetchError } = await query;

      if (fetchError) throw fetchError;

      setReports((data as Report[]) || []);
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      setError(errorMsg);
      console.error(\"Erro ao buscar denúncias:\", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();

    // Subscribe to realtime changes
    const channel = supabase
      .channel(\"reports_channel\")
      .on(
        \"postgres_changes\",
        { event: \"*\", schema: \"public\", table: \"reports\" },
        () => {
          fetchReports();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [status]);

  const resolveReport = async (
    reportId: string,
    resolution: string,
    action: \"resolved\" | \"dismissed\" = \"resolved\"
  ) => {
    try {
      const { error } = await supabase
        .from(\"reports\")
        .update({
          status: action,
          admin_notes: resolution,
          resolved_at: new Date().toISOString(),
          resolved_by: (await supabase.auth.getUser()).data.user?.id,
          updated_at: new Date().toISOString(),
        })
        .eq(\"id\", reportId);

      if (error) throw error;

      // Update local state
      setReports(
        reports.map((r) =>
          r.id === reportId ? { ...r, status: action as any } : r
        )
      );

      return { success: true };
    } catch (err) {
      console.error(\"Erro ao resolver denúncia:\", err);
      return { success: false, error: err };
    }
  };

  return { reports, loading, error, fetchReports, resolveReport };
}
```

---

## 5️⃣ MODERATION-TAB.TSX (45 min)

**Criar arquivo:** `src/components/admin/ModerationTab.tsx`

```typescript
import { useState } from \"react\";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from \"@/components/ui/card\";
import { Button } from \"@/components/ui/button\";
import { Badge } from \"@/components/ui/badge\";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from \"@/components/ui/table\";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from \"@/components/ui/dialog\";
import { Textarea } from \"@/components/ui/textarea\";
import { CheckCircle, XCircle, AlertCircle } from \"lucide-react\";
import { format } from \"date-fns\";
import { ptBR } from \"date-fns/locale\";
import { Report, useReports } from \"@/hooks/use-reports\";
import { useToast } from \"@/hooks/use-toast\";

export function ModerationTab() {
  const { toast } = useToast();
  const { reports, loading, resolveReport } = useReports(\"open\");
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [resolutionText, setResolutionText] = useState(\"\");
  const [resolvingId, setResolvingId] = useState<string | null>(null);

  const handleResolve = async (action: \"resolved\" | \"dismissed\") => {
    if (!selectedReport) return;

    setResolvingId(selectedReport.id);
    const result = await resolveReport(
      selectedReport.id,
      resolutionText,
      action
    );

    if (result.success) {
      toast({
        title: \"✅ Denúncia Resolvida\",
        description: `Denúncia marcada como ${
          action === \"resolved\" ? \"resolvida\" : \"descartada\"
        }`,
      });
      setSelectedReport(null);
      setResolutionText(\"\");
    } else {
      toast({
        title: \"❌ Erro\",
        description: \"Não foi possível resolver a denúncia\",
        variant: \"destructive\",
      });
    }
    setResolvingId(null);
  };

  const getTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      harassment: \"🚨 Assédio\",
      inappropriate_content: \"⚠️  Conteúdo Impróprio\",
      fraud: \"🔴 Fraude\",
      animal_welfare: \"🐾 Bem-estar Animal\",
      other: \"❓ Outro\",
    };
    return labels[type] || type;
  };

  return (
    <div className=\"space-y-6\">
      <Card>
        <CardHeader>
          <CardTitle className=\"flex items-center gap-2\">
            <AlertCircle className=\"h-5 w-5\" />
            Denúncias Pendentes ({reports.length})
          </CardTitle>
          <CardDescription>
            Revise e resolva as denúncias dos usuários
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className=\"text-center py-8 text-muted-foreground\">
              Carregando denúncias...
            </div>
          ) : reports.length === 0 ? (
            <div className=\"text-center py-8 text-muted-foreground\">
              ✅ Nenhuma denúncia pendente! Sistema limpo.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Data</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Motivo</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className=\"text-right\">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {reports.map((report) => (
                  <TableRow key={report.id}>
                    <TableCell className=\"text-sm\">
                      {format(new Date(report.created_at), \"dd/MM/yyyy HH:mm\", {
                        locale: ptBR,
                      })}
                    </TableCell>
                    <TableCell>{getTypeLabel(report.report_type)}</TableCell>
                    <TableCell className=\"max-w-xs truncate\">
                      {report.reason}
                    </TableCell>
                    <TableCell>
                      <Badge variant=\"destructive\">{report.status}</Badge>
                    </TableCell>
                    <TableCell className=\"text-right\">
                      <Button
                        size=\"sm\"
                        variant=\"outline\"
                        onClick={() => setSelectedReport(report)}
                      >
                        Revisar
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Detail Modal */}
      <Dialog open={!!selectedReport} onOpenChange={() => setSelectedReport(null)}>
        <DialogContent className=\"max-w-2xl\">
          <DialogHeader>
            <DialogTitle>Revisar Denúncia</DialogTitle>
            <DialogDescription>
              Verifique os detalhes e decida o que fazer
            </DialogDescription>
          </DialogHeader>

          {selectedReport && (
            <div className=\"space-y-6\">
              <div className=\"space-y-2 pb-4 border-b\">
                <div className=\"flex justify-between items-start\">
                  <div>
                    <h3 className=\"font-semibold\">
                      {getTypeLabel(selectedReport.report_type)}
                    </h3>
                    <p className=\"text-sm text-muted-foreground\">
                      Denunciado em{\" \"}
                      {format(new Date(selectedReport.created_at), \"dd/MM/yyyy\", {
                        locale: ptBR,
                      })}
                    </p>
                  </div>
                  <Badge>{selectedReport.status}</Badge>
                </div>
              </div>

              <div className=\"space-y-3\">
                <div>
                  <label className=\"font-semibold text-sm\">Motivo:</label>
                  <p className=\"text-sm text-muted-foreground mt-1\">
                    {selectedReport.reason}
                  </p>
                </div>

                {selectedReport.description && (
                  <div>
                    <label className=\"font-semibold text-sm\">Descrição:</label>
                    <p className=\"text-sm text-muted-foreground mt-1\">
                      {selectedReport.description}
                    </p>
                  </div>
                )}
              </div>

              <div>
                <label className=\"font-semibold text-sm\">Notas da Admin:</label>
                <Textarea
                  placeholder=\"O que você vai fazer com essa denúncia?\"
                  value={resolutionText}
                  onChange={(e) => setResolutionText(e.target.value)}
                  className=\"mt-2\"
                  rows={4}
                />
              </div>

              <div className=\"flex gap-2 justify-end pt-4 border-t\">
                <Button
                  variant=\"outline\"
                  onClick={() => setSelectedReport(null)}
                  disabled={resolvingId === selectedReport.id}
                >
                  Cancelar
                </Button>
                <Button
                  variant=\"destructive\"
                  onClick={() => handleResolve(\"dismissed\")}
                  disabled={resolvingId === selectedReport.id}
                  className=\"gap-2\"
                >
                  <XCircle className=\"h-4 w-4\" />
                  Descartar
                </Button>
                <Button
                  onClick={() => handleResolve(\"resolved\")}
                  disabled={resolvingId === selectedReport.id}
                  className=\"gap-2\"
                >
                  <CheckCircle className=\"h-4 w-4\" />
                  Resolvido
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
```

---

## 6️⃣ INTEGRAR NO ADMIN DASHBOARD (15 min)

**Modificar:** `src/pages/dashboard/AdminDashboard.tsx`

```typescript
// 1. Adicionar imports (perto do topo)
import { useAdoptionMetrics } from \"@/hooks/use-adoption-metrics\";
import { useSuspendAccount } from \"@/hooks/use-suspend-account\";
import { ModerationTab } from \"@/components/admin/ModerationTab\";

// 2. No componente (linhas 200-250, onde estão os outros hooks)
const { metrics: adoptionMetrics, loading: analyticsLoading } = useAdoptionMetrics();
const { suspend: suspendAccount } = useSuspendAccount();

// 3. Substituir os dados mock (linhas 1550+)
const adoptionTrendData = adoptionMetrics?.adoptionTrend || [];
const petSizeDistribution = adoptionMetrics?.sizeDistribution || [];
const institutionPerformance = adoptionMetrics?.institutionPerformance || [];

// 4. Atualizar Analytics card
<StatCard
  title=\"Adoções (Mês)\"
  value={adoptionMetrics?.totalAdoptions.toString() || \"73\"}
  icon={TrendingUp}
  description=\"Total concluídas\"
  trend={{
    value: `${adoptionMetrics?.successRate || 0}% sucesso`,
    isPositive: true,
  }}
/>

// 5. Adicionar Tab de Moderação (linha ~1400, dentro de TabsContent)
<TabsContent value=\"moderacao\">
  <ModerationTab />
</TabsContent>

// 6. Atualizar SuspendAccountModal com handler real
// (Procure por setSuspendModal e adicione o handler)
const handleSuspendConfirm = async (reason: string) => {
  const result = await suspendAccount(
    suspendModal.type === \"user\" ? selectedUser?.id : null,
    suspendModal.type === \"institution\" ? selectedInstitution?.id : null,
    reason
  );

  if (result.success) {
    toast({
      title: \"✅ Suspensão Concluída\",
      description: `${suspendModal.name} foi suspenso(a)`,
    });
    setSuspendModal({ open: false, name: \"\", type: \"user\" });
    refetchUsers?.();
    refetchInstitutions?.();
  } else {
    toast({
      title: \"❌ Erro\",
      description: result.error?.toString(),
      variant: \"destructive\",
    });
  }
};
```

---

## 📋 CHECKLIST DE IMPLEMENTAÇÃO

```markdown
### Passo a Passo

- [ ] 1. Criar `src/hooks/use-suspend-account.ts`
- [ ] 2. Criar `src/hooks/use-adoption-metrics.ts`
- [ ] 3. Executar SQL para criar tabela `reports`
- [ ] 4. Criar `src/hooks/use-reports.ts`
- [ ] 5. Criar `src/components/admin/ModerationTab.tsx`
- [ ] 6. Atualizar `AdminDashboard.tsx` com imports
- [ ] 7. Integrar `useAdoptionMetrics` no dashboard
- [ ] 8. Integrar `ModerationTab` nos Tabs
- [ ] 9. Testar suspensão de conta
- [ ] 10. Testar analytics reais
- [ ] 11. Testar criação de denúncias
- [ ] 12. Testar resolução de denúncias
- [ ] 13. Commit + Push
```

---

## 🧪 TESTES RÁPIDOS

```typescript
// Teste de suspensão
const testSuspend = async () => {
  const { suspend } = useSuspendAccount();
  const result = await suspend(
    \"user-id-aqui\",
    null,
    \"Violou termos de serviço\"
  );
  console.log(\"Suspensão:\", result);
  // Esperado: { success: true }
};

// Teste de denúncias
const testReport = async () => {
  const { reports } = useReports(\"open\");
  console.log(\"Denúncias abertas:\", reports);
  // Esperado: Array de Reports
};

// Teste de metrics
const testMetrics = async () => {
  const { metrics } = useAdoptionMetrics();
  console.log(\"Métricas:\", metrics);
  // Esperado: { adoptionTrend, sizeDistribution, ... }
};
```

---

## 🚀 DEPLOY CHECKLIST

```
PRÉ-DEPLOY:
- [ ] Todos os testes passando
- [ ] Sem erros no console
- [ ] RLS policies aplicadas
- [ ] Migrations executadas
- [ ] Edge Functions deployadas (se usar)
- [ ] Variáveis de ambiente OK

DEPLOY:
- [ ] Push para main branch
- [ ] CI/CD passando
- [ ] Deploy em staging
- [ ] Testes em staging
- [ ] Deploy em produção
- [ ] Monitoramento ativo

PÓS-DEPLOY:
- [ ] Verificar logs
- [ ] Monitorar performance
- [ ] Notificar time
- [ ] Documentação atualizada
```

---

**Pronto para começar? 🚀**

Copie e cole os códigos acima e implemente passo a passo!

Tempo total estimado: **2-3 horas** para os 3 críticos.
