import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertCircle, Ban } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface SuspendAccountModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  accountName: string;
  accountType: 'user' | 'institution';
}

export function SuspendAccountModal({ open, onOpenChange, accountName, accountType }: SuspendAccountModalProps) {
  const [reason, setReason] = useState('');
  const [duration, setDuration] = useState('30');
  const [notes, setNotes] = useState('');
  const [suspending, setSuspending] = useState(false);

  const handleSuspend = async () => {
    if (!reason || !notes.trim()) {
      toast({
        title: "Campos obrigatórios",
        description: "Por favor, selecione um motivo e adicione observações.",
        variant: "destructive",
      });
      return;
    }

    setSuspending(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    toast({
      title: "Conta suspensa",
      description: `A conta de ${accountName} foi suspensa por ${duration} dias.`,
      variant: "destructive",
    });
    
    setSuspending(false);
    setReason('');
    setNotes('');
    onOpenChange(false);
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
            Esta ação bloqueará o acesso do {accountType === 'user' ? 'usuário' : 'instituição'} à plataforma temporariamente.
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
                <SelectItem value="violation">Violação dos Termos de Uso</SelectItem>
                <SelectItem value="spam">Spam ou Comportamento Suspeito</SelectItem>
                <SelectItem value="fraud">Suspeita de Fraude</SelectItem>
                <SelectItem value="abuse">Abuso ou Assédio</SelectItem>
                <SelectItem value="other">Outro</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="duration">Duração da Suspensão</Label>
            <Select value={duration} onValueChange={setDuration}>
              <SelectTrigger id="duration">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7">7 dias</SelectItem>
                <SelectItem value="15">15 dias</SelectItem>
                <SelectItem value="30">30 dias</SelectItem>
                <SelectItem value="90">90 dias</SelectItem>
                <SelectItem value="permanent">Permanente</SelectItem>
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
          <Button variant="destructive" onClick={handleSuspend} disabled={suspending}>
            <Ban className="h-4 w-4 mr-2" />
            {suspending ? 'Suspendendo...' : 'Suspender Conta'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
