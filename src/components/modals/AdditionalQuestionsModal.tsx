import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

interface Question {
  id: string;
  question: string;
  answer?: string;
}

interface AdditionalQuestionsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  petName: string;
  questions: Question[];
  onSubmit: (answers: Record<string, string>) => void;
}

export function AdditionalQuestionsModal({
  open,
  onOpenChange,
  petName,
  questions,
  onSubmit,
}: AdditionalQuestionsModalProps) {
  const [answers, setAnswers] = useState<Record<string, string>>(
    questions.reduce((acc, q) => ({ ...acc, [q.id]: q.answer || '' }), {})
  );

  const handleSubmit = () => {
    const allAnswered = questions.every(q => answers[q.id]?.trim());
    
    if (!allAnswered) {
      toast.error('Por favor, responda todas as perguntas');
      return;
    }

    onSubmit(answers);
    toast.success('Respostas enviadas com sucesso!');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Perguntas Adicionais - {petName}</DialogTitle>
          <DialogDescription>
            A instituição solicitou mais informações sobre sua candidatura
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {questions.map((question, index) => (
            <div key={question.id} className="space-y-2">
              <Label htmlFor={question.id}>
                {index + 1}. {question.question}
              </Label>
              <Textarea
                id={question.id}
                placeholder="Digite sua resposta..."
                value={answers[question.id] || ''}
                onChange={(e) => setAnswers({ ...answers, [question.id]: e.target.value })}
                rows={3}
                className="resize-none"
              />
            </div>
          ))}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button onClick={handleSubmit}>
            Enviar Respostas
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
