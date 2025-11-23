/**
 * Botón de comentarios con contador en tiempo real
 */

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MessageCircle } from 'lucide-react';
import { useMilestoneCommentsCount } from '@/hooks/useMilestoneCommentsCount';

interface CommentsButtonProps {
  roadmapId: string;
  milestoneId: string;
  isOpen: boolean;
  onClick: () => void;
}

export function CommentsButton({ roadmapId, milestoneId, isOpen, onClick }: CommentsButtonProps) {
  const count = useMilestoneCommentsCount(roadmapId, milestoneId);

  return (
    <Button
      size="sm"
      variant={isOpen ? "default" : "outline"}
      className="gap-2 relative"
      onClick={onClick}
    >
      <MessageCircle className="w-3.5 h-3.5" />
      Comentarios
      {count > 0 && (
        <Badge 
          variant="secondary" 
          className={`ml-1 px-1.5 py-0 text-xs ${
            isOpen 
              ? 'bg-white/20 text-white' 
              : 'bg-primary/10 text-primary border-primary/20'
          }`}
        >
          {count}
        </Badge>
      )}
    </Button>
  );
}
