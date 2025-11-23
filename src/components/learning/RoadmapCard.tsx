
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Map, CheckCircle2 } from 'lucide-react';
import { Roadmap } from '@/types/learning';
import { useUserProgress } from '@/hooks/useUserProgress';
import { useRoadmapFollowers } from '@/hooks/useRoadmapFollowers';
import { getCurrentUser } from '@/lib/auth-service';

interface RoadmapCardProps {
  roadmap: Roadmap;
  progress?: number;
  onView: () => void;
  onFollow?: () => void; // Deprecated - ahora se maneja internamente
}

export default function RoadmapCard({ roadmap, progress = 0, onView, onFollow }: RoadmapCardProps) {
  const currentUser = getCurrentUser();
  const userProgress = useUserProgress(currentUser?.id || null, roadmap.id);
  
  const milestones = roadmap.milestones || [];
  const totalMilestones = milestones.length;
  const completedMilestones = userProgress.getCompletedCount();
  const completionPercentage = userProgress.getCompletionPercentage(totalMilestones);

  const roadmapFollowers = useRoadmapFollowers(
    currentUser?.id || null,
    roadmap.id,
    totalMilestones
  );

  const handleFollow = async () => {
    if (!currentUser) return;
    await roadmapFollowers.toggleFollow(currentUser.username);
  };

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
              <span className="text-muted-foreground">Tu progreso</span>
              <span className="font-medium">
                {completedMilestones}/{totalMilestones} completados
              </span>
            </div>
            <Progress value={completionPercentage} />
          </div>
          <div className="flex items-center justify-between">
            <div className="text-xs text-muted-foreground">
              Por {roadmap.author} • {new Date(roadmap.createdAt).toLocaleDateString()}
            </div>
            <div className="flex gap-2">
              <Button 
                onClick={handleFollow} 
                size="sm" 
                variant={roadmapFollowers.isFollowing ? "secondary" : "outline"}
                disabled={!currentUser}
              >
                {roadmapFollowers.isFollowing ? '✓ Siguiendo' : 'Seguir'}
              </Button>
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
