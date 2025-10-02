import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { PawPrint, Heart, Zap, Shield } from 'lucide-react';
import { mockPets } from '@/lib/mock/seed';

interface ViewPetsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  institutionId: string;
  institutionName: string;
}

export function ViewPetsModal({ open, onOpenChange, institutionId, institutionName }: ViewPetsModalProps) {
  const institutionPets = mockPets.filter(pet => pet.institutionId === institutionId);

  const getEnergyIcon = (energy: string) => {
    switch (energy) {
      case 'alta': return <Zap className="h-3 w-3" />;
      case 'media': return <Heart className="h-3 w-3" />;
      default: return <Heart className="h-3 w-3" />;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle>Pets - {institutionName}</DialogTitle>
          <DialogDescription>
            Total de {institutionPets.length} pets cadastrados
          </DialogDescription>
        </DialogHeader>
        
        <ScrollArea className="h-[500px] pr-4">
          {institutionPets.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <PawPrint className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Nenhum pet cadastrado ainda</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              {institutionPets.map((pet) => (
                <div key={pet.id} className="border rounded-lg overflow-hidden hover:shadow-md transition-shadow">
                  <div className="aspect-video overflow-hidden bg-muted">
                    <img
                      src={pet.photos[0]}
                      alt={pet.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-4 space-y-3">
                    <div>
                      <h3 className="font-bold text-lg">{pet.name}</h3>
                      <p className="text-sm text-muted-foreground">{pet.breed} • {pet.age} anos</p>
                    </div>
                    
                    <p className="text-sm line-clamp-2">{pet.description}</p>
                    
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="outline" className="capitalize">
                        {pet.size}
                      </Badge>
                      <Badge variant="secondary" className="flex items-center gap-1">
                        {getEnergyIcon(pet.energy)}
                        {pet.energy}
                      </Badge>
                      {pet.castrated && (
                        <Badge variant="default">
                          <Shield className="h-3 w-3 mr-1" />
                          Castrado
                        </Badge>
                      )}
                      {pet.vaccinated && (
                        <Badge variant="default">
                          Vacinado
                        </Badge>
                      )}
                    </div>
                    
                    {pet.specialNeeds !== 'nenhuma' && (
                      <Badge variant="destructive" className="w-full justify-center">
                        Necessidades Especiais: {pet.specialNeeds}
                      </Badge>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
