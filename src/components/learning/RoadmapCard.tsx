
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Map, CheckCircle2 } from 'lucide-react';
import { Roadmap } from '@/types/learning';

interface RoadmapCardProps {
  roadmap: Roadmap;
  progress?: number;
  onView: () => void;
  onFollow?: () => void;
}

export default function RoadmapCard({ roadmap, progress = 0, onView, onFollow }: RoadmapCardProps) {
  const milestones = roadmap.milestones || [];
  const completedMilestones = milestones.filter(m => m.completed).length;
  const totalMilestones = milestones.length;

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <Map className="w-5 h-5 text-primary" />
              <CardTitle className="text-lg">{roadmap.title}</CardTitle>
            </div>
            <CardDescription>{roadmap.description}</CardDescription>
          </div>
        </div>
        <div className="flex items-center gap-2 mt-3">
          <Badge variant="secondary">
            {totalMilestones} hitos
          </Badge>
          {roadmap.isPublic && (
            <Badge variant="outline">Público</Badge>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div>
            <div className="flex items-center justify-between text-sm mb-2">
              <span className="text-muted-foreground">Progreso</span>
              <span className="font-medium">
                {completedMilestones}/{totalMilestones} completados
              </span>
            </div>
            <Progress value={(completedMilestones / totalMilestones) * 100} />
          </div>
          <div className="flex items-center justify-between">
            <div className="text-xs text-muted-foreground">
              Por {roadmap.author} • {new Date(roadmap.createdAt).toLocaleDateString()}
            </div>
            <div className="flex gap-2">
              {onFollow && (
                <Button onClick={onFollow} size="sm" variant="outline">
                  Seguir
                </Button>
              )}
              <Button onClick={onView} size="sm">
                Ver Roadmap
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
