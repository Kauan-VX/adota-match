import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AlertCircle, Ban } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { toast } from "sonner";
import { useSuspendAccount } from "@/hooks/use-suspend-account";

interface SuspendAccountModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  accountId?: string;
  accountName: string;
  accountType: "user" | "institution";
}

export function SuspendAccountModal({
  open,
  onOpenChange,
  accountId,
  accountName,
  accountType,
}: SuspendAccountModalProps) {
  const [reason, setReason] = useState("");
  const [notes, setNotes] = useState("");
  const [suspending, setSuspending] = useState(false);
  const { suspend, reactivate } = useSuspendAccount();

  const handleSuspend = async () => {
    if (!accountId) {
      toast.error("ID da conta não fornecido");
      return;
    }

    if (!reason || !notes.trim()) {
      toast.error("Campos obrigatórios", {
        description: "Por favor, selecione um motivo e adicione observações.",
      });
      return;
    }

    setSuspending(true);

    try {
      const reasonText = `${reason}: ${notes}`;
      const { success, error } = await suspend(
        accountId,
        accountType === "institution" ? "institution" : "user",
        reasonText
      );

      if (success) {
        toast.success("Conta suspensa com sucesso");
        setReason("");
        setNotes("");
        onOpenChange(false);
      } else {
        toast.error("Erro ao suspender conta", {
          description: error instanceof Error ? error.message : String(error),
        });
      }
    } catch (err) {
      toast.error("Erro inesperado", {
        description: err instanceof Error ? err.message : "Tente novamente",
      });
    } finally {
      setSuspending(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-destructive">
            <Ban className="h-5 w-5" />
            Suspender Conta
          </DialogTitle>
          <DialogDescription>
            Suspender a conta de {accountName}. Esta ação pode ser revertida.
          </DialogDescription>
        </DialogHeader>

        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Esta ação bloqueará o acesso do{" "}
            {accountType === "user" ? "usuário" : "instituição"} à plataforma.
          </AlertDescription>
        </Alert>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="reason">Motivo da Suspensão</Label>
            <Select value={reason} onValueChange={setReason}>
              <SelectTrigger id="reason">
                <SelectValue placeholder="Selecione o motivo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="violation">
                  Violação dos Termos de Uso
                </SelectItem>
                <SelectItem value="spam">
                  Spam ou Comportamento Suspeito
                </SelectItem>
                <SelectItem value="fraud">Suspeita de Fraude</SelectItem>
                <SelectItem value="abuse">Abuso ou Assédio</SelectItem>
                <SelectItem value="other">Outro</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Observações</Label>
            <Textarea
              id="notes"
              placeholder="Adicione detalhes sobre o motivo da suspensão..."
              className="min-h-[120px]"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button
            variant="destructive"
            onClick={handleSuspend}
            disabled={suspending}
          >
            <Ban className="h-4 w-4 mr-2" />
            {suspending ? "Suspendendo..." : "Suspender Conta"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
