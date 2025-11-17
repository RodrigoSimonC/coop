'use client';

import { detectMentions } from '@/lib/mention-utils';
import { Badge } from '@/components/ui/badge';
import { User } from 'lucide-react';

interface MentionTextProps {
  text: string;
  className?: string;
}

export function MentionText({ text, className = '' }: MentionTextProps) {
  const mentions = detectMentions(text);

  // Dividir el texto en partes (texto normal y menciones)
  const parts = text.split(/(@\w+)/g);

  return (
    <div className={className}>
      {parts.map((part, index) => {
        // Si es una mención
        if (part.startsWith('@')) {
          const username = part.substring(1);
          
          return (
            <Badge
              key={index}
              variant="secondary"
              className="mx-0.5 bg-primary/10 text-primary hover:bg-primary/20 cursor-pointer inline-flex items-center gap-1"
              title={`Mencionó a ${username}`}
            >
              <User className="w-3 h-3" />
              {part}
            </Badge>
          );
        }
        
        // Texto normal
        return <span key={index}>{part}</span>;
      })}

      {/* Mostrar contador de menciones si hay */}
      {mentions.length > 0 && (
        <div className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
          <User className="w-3 h-3" />
          <span>
            {mentions.length} {mentions.length === 1 ? 'mención' : 'menciones'}
          </span>
        </div>
      )}
    </div>
  );
}
