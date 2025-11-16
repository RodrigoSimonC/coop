
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ThumbsUp, MessageSquare, CheckCircle2 } from 'lucide-react';
import { Question } from '@/types/learning';

interface QuestionCardProps {
  question: Question;
  onUpvote: () => void;
  onAnswer: () => void;
  onView: () => void;
}

export default function QuestionCard({ question, onUpvote, onAnswer, onView }: QuestionCardProps) {
  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <CardTitle className="text-lg">{question.title}</CardTitle>
              {question.solved && (
                <CheckCircle2 className="w-5 h-5 text-green-500" />
              )}
            </div>
            <CardDescription>{question.description}</CardDescription>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 mt-3">
          {question.tags.map((tag) => (
            <Badge key={tag} variant="outline" className="text-xs">
              {tag}
            </Badge>
          ))}
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={onUpvote}
              className="flex items-center gap-1"
            >
              <ThumbsUp className="w-4 h-4" />
              <span>{question.upvotes}</span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={onAnswer}
              className="flex items-center gap-1"
            >
              <MessageSquare className="w-4 h-4" />
              <span>{question.answers.length} respuestas</span>
            </Button>
          </div>
          <Button onClick={onView} size="sm">
            Ver Pregunta
          </Button>
        </div>
        <div className="mt-3 text-xs text-muted-foreground">
          Por {question.author} • {new Date(question.createdAt).toLocaleDateString()}
        </div>
      </CardContent>
    </Card>
  );
}
