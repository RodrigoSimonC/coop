
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ThumbsUp, ThumbsDown, MessageSquare, ExternalLink, FileText, Video, Image, Code } from 'lucide-react';
import { Resource } from '@/types/learning';

interface ResourceCardProps {
  resource: Resource;
  onUpvote: () => void;
  onDownvote: () => void;
  onComment: () => void;
  onView: () => void;
}

const typeIcons: Record<string, any> = {
  link: ExternalLink,
  document: FileText,
  video: Video,
  image: Image,
  code: Code,
};

export default function ResourceCard({ resource, onUpvote, onDownvote, onComment, onView }: ResourceCardProps) {
  const TypeIcon = typeIcons[resource.type] || FileText;

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <TypeIcon className="w-4 h-4 text-muted-foreground" />
              <CardTitle className="text-lg">{resource.title}</CardTitle>
            </div>
            <CardDescription>{resource.description}</CardDescription>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 mt-3">
          {resource.tags.map((tag) => (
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
              <span>{resource.upvotes}</span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={onDownvote}
              className="flex items-center gap-1"
            >
              <ThumbsDown className="w-4 h-4" />
              <span>{resource.downvotes}</span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={onComment}
              className="flex items-center gap-1"
            >
              <MessageSquare className="w-4 h-4" />
              <span>{resource.comments.length}</span>
            </Button>
          </div>
          <Button onClick={onView} size="sm">
            Ver Detalles
          </Button>
        </div>
        <div className="mt-3 text-xs text-muted-foreground">
          Por {resource.author} • {new Date(resource.createdAt).toLocaleDateString()}
        </div>
      </CardContent>
    </Card>
  );
}
