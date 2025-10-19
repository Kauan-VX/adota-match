import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useReports, type Report } from "@/hooks/use-reports";

export function ModerationTab() {
  const [selectedStatus, setSelectedStatus] = useState<string>("open");
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [isResolvingDialog, setIsResolvingDialog] = useState(false);
  const [resolutionNotes, setResolutionNotes] = useState("");
  const [resolutionAction, setResolutionAction] = useState<
    "resolved" | "dismissed"
  >("resolved");
  const [isResolving, setIsResolving] = useState(false);

  const { reports, loading, error, resolveReport } = useReports(
    selectedStatus === "all" ? undefined : selectedStatus
  );

  const handleResolveClick = (report: Report) => {
    setSelectedReport(report);
    setIsResolvingDialog(true);
    setResolutionNotes("");
    setResolutionAction("resolved");
  };

  const handleConfirmResolution = async () => {
    if (!selectedReport) return;

    try {
      setIsResolving(true);

      const { success, error: resolveError } = await resolveReport(
        selectedReport.id,
        resolutionNotes || "Sem notas adicionais",
        resolutionAction
      );

      if (success) {
        toast.success(
          `Denúncia ${
            resolutionAction === "resolved" ? "resolvida" : "descartada"
          } com sucesso!`
        );
        setIsResolvingDialog(false);
        setSelectedReport(null);
        setResolutionNotes("");
      } else {
        toast.error(
          `Erro ao resolver denúncia: ${resolveError || "Desconhecido"}`
        );
      }
    } catch (err) {
      toast.error("Erro ao resolver denúncia");
      console.error(err);
    } finally {
      setIsResolving(false);
    }
  };

  const getStatusBadgeColor = (
    status: string
  ): "default" | "secondary" | "destructive" | "outline" => {
    switch (status) {
      case "open":
        return "destructive";
      case "under_review":
        return "secondary";
      case "resolved":
        return "default";
      case "dismissed":
        return "outline";
      default:
        return "default";
    }
  };

  const getStatusBadgeLabel = (status: string): string => {
    switch (status) {
      case "open":
        return "Aberta";
      case "under_review":
        return "Em análise";
      case "resolved":
        return "Resolvida";
      case "dismissed":
        return "Descartada";
      default:
        return status;
    }
  };

  const getReportTypeLabel = (type: string): string => {
    const typeMap: Record<string, string> = {
      harassment: "Assédio",
      abuse: "Abuso",
      fraud: "Fraude",
      inappropriate_content: "Conteúdo inadequado",
      other: "Outro",
    };
    return typeMap[type] || type;
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <Select value={selectedStatus} onValueChange={setSelectedStatus}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Filtrar por status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            <SelectItem value="open">Abertas</SelectItem>
            <SelectItem value="under_review">Em análise</SelectItem>
            <SelectItem value="resolved">Resolvidas</SelectItem>
            <SelectItem value="dismissed">Descartadas</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          <p className="font-bold">Erro ao carregar denúncias</p>
          <p className="text-sm">
            {typeof error === "string" ? error : JSON.stringify(error)}
          </p>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      ) : reports.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          <p>Nenhuma denúncia encontrada com este filtro.</p>
        </div>
      ) : (
        <div className="rounded-lg border bg-white overflow-hidden">
          <Table>
            <TableHeader className="bg-gray-50">
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Motivo</TableHead>
                <TableHead>Denunciante</TableHead>
                <TableHead>Denunciado</TableHead>
                <TableHead>Data</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {reports.map((report) => (
                <TableRow key={report.id} className="hover:bg-gray-50">
                  <TableCell className="font-mono text-sm">
                    {report.id.slice(0, 8)}...
                  </TableCell>
                  <TableCell>
                    {getReportTypeLabel(report.report_type)}
                  </TableCell>
                  <TableCell className="max-w-xs truncate">
                    {report.reason}
                  </TableCell>
                  <TableCell className="text-sm text-gray-600">
                    {report.reporter_id.slice(0, 8)}...
                  </TableCell>
                  <TableCell className="text-sm text-gray-600">
                    {report.reported_user_id ? (
                      <span>
                        User: {report.reported_user_id.slice(0, 8)}...
                      </span>
                    ) : report.reported_institution_id ? (
                      <span>
                        Inst: {report.reported_institution_id.slice(0, 8)}...
                      </span>
                    ) : (
                      <span className="text-gray-400">—</span>
                    )}
                  </TableCell>
                  <TableCell className="text-sm text-gray-600">
                    {new Date(report.created_at).toLocaleDateString("pt-BR", {
                      day: "2-digit",
                      month: "2-digit",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </TableCell>
                  <TableCell>
                    <Badge variant={getStatusBadgeColor(report.status)}>
                      {getStatusBadgeLabel(report.status)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      {report.status === "open" && (
                        <Button
                          size="sm"
                          variant="default"
                          onClick={() => handleResolveClick(report)}
                        >
                          Analisar
                        </Button>
                      )}
                      {report.status === "under_review" && (
                        <Button
                          size="sm"
                          variant="default"
                          onClick={() => handleResolveClick(report)}
                        >
                          Finalizar
                        </Button>
                      )}
                      {["resolved", "dismissed"].includes(report.status) && (
                        <div className="text-sm text-gray-500">
                          Resolvido em{" "}
                          {report.resolved_at
                            ? new Date(report.resolved_at).toLocaleDateString(
                                "pt-BR"
                              )
                            : "—"}
                        </div>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Dialog para resolver denúncia */}
      <Dialog open={isResolvingDialog} onOpenChange={setIsResolvingDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Analisar Denúncia</DialogTitle>
            <DialogDescription>
              Revise os detalhes e tome uma ação sobre esta denúncia.
            </DialogDescription>
          </DialogHeader>

          {selectedReport && (
            <div className="space-y-4">
              <Tabs defaultValue="details" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="details">Detalhes</TabsTrigger>
                  <TabsTrigger value="action">Ação</TabsTrigger>
                </TabsList>

                <TabsContent value="details" className="space-y-4 mt-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-medium text-gray-600">
                        ID da Denúncia
                      </p>
                      <p className="font-mono text-sm">{selectedReport.id}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">Tipo</p>
                      <p>{getReportTypeLabel(selectedReport.report_type)}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">
                        Denunciante
                      </p>
                      <p className="font-mono text-sm">
                        {selectedReport.reporter_id}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">
                        Denunciado
                      </p>
                      <p className="font-mono text-sm">
                        {selectedReport.reported_user_id ||
                          selectedReport.reported_institution_id ||
                          "—"}
                      </p>
                    </div>
                    <div className="col-span-2">
                      <p className="text-sm font-medium text-gray-600">
                        Motivo da Denúncia
                      </p>
                      <p className="text-sm">{selectedReport.reason}</p>
                    </div>
                    {selectedReport.description && (
                      <div className="col-span-2">
                        <p className="text-sm font-medium text-gray-600">
                          Descrição
                        </p>
                        <p className="text-sm">{selectedReport.description}</p>
                      </div>
                    )}
                    {selectedReport.admin_notes && (
                      <div className="col-span-2">
                        <p className="text-sm font-medium text-gray-600">
                          Notas Anteriores
                        </p>
                        <p className="text-sm">{selectedReport.admin_notes}</p>
                      </div>
                    )}
                    <div>
                      <p className="text-sm font-medium text-gray-600">
                        Data de Criação
                      </p>
                      <p className="text-sm">
                        {new Date(selectedReport.created_at).toLocaleDateString(
                          "pt-BR"
                        )}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">
                        Status
                      </p>
                      <Badge
                        variant={getStatusBadgeColor(selectedReport.status)}
                      >
                        {getStatusBadgeLabel(selectedReport.status)}
                      </Badge>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="action" className="space-y-4 mt-4">
                  <div>
                    <label className="text-sm font-medium">Ação</label>
                    <Select
                      value={resolutionAction}
                      onValueChange={(value: "resolved" | "dismissed") =>
                        setResolutionAction(value)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="resolved">
                          Resolvida (ação tomada)
                        </SelectItem>
                        <SelectItem value="dismissed">
                          Descartada (sem ação)
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="text-sm font-medium">
                      Notas da Resolução
                    </label>
                    <Textarea
                      placeholder="Descreva a ação tomada ou por que foi descartada..."
                      value={resolutionNotes}
                      onChange={(e) => setResolutionNotes(e.target.value)}
                      className="min-h-24"
                    />
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          )}

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsResolvingDialog(false)}
              disabled={isResolving}
            >
              Cancelar
            </Button>
            <Button
              onClick={handleConfirmResolution}
              disabled={isResolving}
              className="gap-2"
            >
              {isResolving && <Loader2 className="h-4 w-4 animate-spin" />}
              {isResolving
                ? "Processando..."
                : resolutionAction === "resolved"
                ? "Resolver"
                : "Descartar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
