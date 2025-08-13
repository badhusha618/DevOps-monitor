import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { CheckCircle, Clock, Loader2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import type { Pipeline, PipelineStage } from "@shared/schema";

function formatDuration(seconds: number) {
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes}m ${remainingSeconds}s`;
}

export default function PipelineVisualization() {
  const { data: pipelines, isLoading } = useQuery<Pipeline[]>({
    queryKey: ["/api/pipelines"],
  });

  const { data: stages, isLoading: stagesLoading } = useQuery<PipelineStage[]>({
    queryKey: ["/api/pipelines", pipelines?.[0]?.id, "stages"],
    enabled: !!pipelines?.[0]?.id,
  });

  const currentPipeline = pipelines?.[0];

  if (isLoading || stagesLoading) {
    return (
      <Card className="devops-card">
        <CardHeader>
          <div className="flex items-center justify-between">
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-6 w-20" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex items-center space-x-4">
                <Skeleton className="w-8 h-8 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="h-3 w-24" />
                </div>
                <Skeleton className="w-4 h-4" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="devops-card" data-testid="card-pipeline-visualization">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold text-text-primary">
            Current Pipeline
          </CardTitle>
          <Badge 
            className={`status-${currentPipeline?.status === "running" ? "info" : "healthy"}`}
            data-testid="pipeline-status-badge"
          >
            {currentPipeline?.status === "running" && <Loader2 className="w-3 h-3 mr-1 animate-spin" />}
            {currentPipeline?.status || "Idle"}
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="space-y-4">
          {stages?.map((stage, index) => {
            const StageIcon = stage.status === "completed" 
              ? CheckCircle 
              : stage.status === "running" 
                ? Loader2 
                : Clock;
            
            return (
              <div 
                key={stage.id} 
                className="flex items-center space-x-4"
                data-testid={`stage-${stage.name.toLowerCase().replace(/\s+/g, "-")}`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  stage.status === "completed" 
                    ? "bg-accent-green" 
                    : stage.status === "running" 
                      ? "bg-accent-blue" 
                      : "bg-gray-600"
                }`}>
                  <StageIcon className={`text-white w-4 h-4 ${
                    stage.status === "running" ? "animate-spin" : ""
                  }`} />
                </div>
                <div className="flex-1">
                  <p className={`font-medium ${
                    stage.status === "pending" ? "text-text-muted" : "text-text-primary"
                  }`}>
                    {stage.name}
                  </p>
                  <p className="text-text-muted text-sm">
                    {stage.status === "completed" 
                      ? `Completed in ${formatDuration(stage.duration || 0)}`
                      : stage.status === "running" 
                        ? `Running... ${formatDuration(stage.duration || 0)} elapsed`
                        : "Waiting..."
                    }
                  </p>
                  {stage.status === "running" && stage.progress > 0 && (
                    <Progress 
                      value={stage.progress} 
                      className="w-full mt-2 h-2"
                    />
                  )}
                </div>
                <span className={`text-sm ${
                  stage.status === "completed" 
                    ? "text-accent-green" 
                    : stage.status === "running" 
                      ? "text-accent-blue" 
                      : "text-gray-400"
                }`}>
                  {stage.status === "completed" ? "✓" : stage.status === "running" ? "⏳" : "⏳"}
                </span>
              </div>
            );
          })}
        </div>
        
        {currentPipeline && (
          <div className="mt-6 pt-4 border-t border-gray-700">
            <div className="flex justify-between text-sm">
              <span className="text-text-muted">Total Duration</span>
              <span className="font-medium text-text-primary">
                {formatDuration(currentPipeline.duration || 0)}
              </span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
