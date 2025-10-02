import { Badge } from '@/components/ui/badge';
import { getCompatibilityColor, getCompatibilityLabel } from '@/lib/utils/compatibility';
import { cn } from '@/lib/utils';

interface CompatibilityBadgeProps {
  score: number;
  showLabel?: boolean;
  className?: string;
}

export function CompatibilityBadge({ 
  score, 
  showLabel = false,
  className 
}: CompatibilityBadgeProps) {
  const color = getCompatibilityColor(score);
  const label = getCompatibilityLabel(score);

  const colorClasses = {
    success: 'bg-success text-success-foreground',
    warning: 'bg-warning text-warning-foreground',
    destructive: 'bg-destructive text-destructive-foreground',
  };

  return (
    <Badge 
      className={cn(
        'font-semibold px-3 py-1',
        colorClasses[color as keyof typeof colorClasses],
        className
      )}
    >
      {score}% {showLabel && `• ${label}`}
    </Badge>
  );
}
