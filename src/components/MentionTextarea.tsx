'use client';

import { useState, useRef, useEffect, KeyboardEvent } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { getUserSuggestions, getLastMention, replaceMention } from '@/lib/mention-utils';
import { User } from 'lucide-react';

interface MentionTextareaProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
  className?: string;
  disabled?: boolean;
}

export function MentionTextarea({
  value,
  onChange,
  placeholder = 'Escribe aquí... (usa @ para mencionar)',
  rows = 3,
  className = '',
  disabled = false,
}: MentionTextareaProps) {
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [mentionQuery, setMentionQuery] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!textareaRef.current) return;

    const cursorPosition = textareaRef.current.selectionStart;
    const mention = getLastMention(value, cursorPosition);

    if (mention) {
      // Obtener sugerencias de forma asíncrona
      getUserSuggestions(mention.query).then(userSuggestions => {
        if (userSuggestions.length > 0) {
          setSuggestions(userSuggestions);
          setMentionQuery(mention.query);
          setShowSuggestions(true);
          setSelectedIndex(0);
        } else {
          setShowSuggestions(false);
        }
      });
    } else {
      setShowSuggestions(false);
    }
  }, [value]);

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (!showSuggestions) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (prev + 1) % suggestions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev - 1 + suggestions.length) % suggestions.length);
    } else if (e.key === 'Enter' || e.key === 'Tab') {
      e.preventDefault();
      selectSuggestion(suggestions[selectedIndex]);
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
    }
  };

  const selectSuggestion = (username: string) => {
    if (!textareaRef.current) return;

    const cursorPosition = textareaRef.current.selectionStart;
    const { newText, newCursorPosition } = replaceMention(value, cursorPosition, username);
    
    onChange(newText);
    setShowSuggestions(false);

    // Restaurar posición del cursor después del render
    setTimeout(() => {
      if (textareaRef.current) {
        textareaRef.current.focus();
        textareaRef.current.setSelectionRange(newCursorPosition, newCursorPosition);
      }
    }, 0);
  };

  return (
    <div className="relative w-full">
      <Textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        rows={rows}
        className={`w-full ${className}`}
        disabled={disabled}
      />

      {/* Dropdown de sugerencias */}
      {showSuggestions && suggestions.length > 0 && (
        <Card className="absolute bottom-full left-0 mb-1 w-64 max-h-48 overflow-y-auto shadow-lg z-50">
          <div className="p-1">
            {suggestions.map((username, index) => (
              <button
                key={username}
                type="button"
                onClick={() => selectSuggestion(username)}
                className={`w-full text-left px-3 py-2 rounded flex items-center gap-2 transition-colors ${
                  index === selectedIndex
                    ? 'bg-primary text-primary-foreground'
                    : 'hover:bg-muted'
                }`}
              >
                <User className="w-4 h-4" />
                <span className="font-medium">{username}</span>
                {mentionQuery && username.toLowerCase().includes(mentionQuery.toLowerCase()) && (
                  <span className="text-xs opacity-70 ml-auto">Tab ↹</span>
                )}
              </button>
            ))}
          </div>
          <div className="border-t px-3 py-1 text-xs text-muted-foreground">
            ↑↓ navegar • Enter/Tab seleccionar • Esc cerrar
          </div>
        </Card>
      )}

      {/* Hint visual */}
      <div className="mt-1 text-xs text-muted-foreground flex items-center gap-1">
        <span>💡 Usa</span>
        <code className="bg-muted px-1 rounded">@</code>
        <span>para mencionar a alguien</span>
      </div>
    </div>
  );
}
