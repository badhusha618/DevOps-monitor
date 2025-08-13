import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, Maximize2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useEffect, useRef } from "react";
import type { Pipeline, BuildLog } from "@shared/schema";

export default function BuildLogs() {
  const { data: pipelines } = useQuery<Pipeline[]>({
    queryKey: ["/api/pipelines"],
  });

  const { data: logs, isLoading } = useQuery<BuildLog[]>({
    queryKey: ["/api/pipelines", pipelines?.[0]?.id, "logs"],
    enabled: !!pipelines?.[0]?.id,
    refetchInterval: 2000, // Refresh every 2 seconds for real-time logs
  });

  const logsEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Auto-scroll to bottom when new logs arrive
    logsEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  const getLevelColor = (level: string) => {
    switch (level) {
      case "error":
        return "text-accent-red";
      case "warning":
        return "text-accent-orange";
      case "info":
        return "text-accent-blue";
      case "debug":
        return "text-text-muted";
      default:
        return "text-text-secondary";
    }
  };

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString();
  };

  if (isLoading) {
    return (
      <Card className="devops-card">
        <CardHeader>
          <div className="flex items-center justify-between">
            <Skeleton className="h-6 w-24" />
            <div className="flex items-center space-x-2">
              <Skeleton className="w-4 h-4" />
              <Skeleton className="w-4 h-4" />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="bg-black rounded-lg p-4 h-64">
            <div className="space-y-2">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <Skeleton key={i} className="h-4 w-full bg-gray-800" />
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="devops-card" data-testid="card-build-logs">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold text-text-primary">
            Build Logs
          </CardTitle>
          <div className="flex items-center space-x-2">
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-text-muted hover:text-text-primary"
              data-testid="button-download-logs"
            >
              <Download className="w-4 h-4" />
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-text-muted hover:text-text-primary"
              data-testid="button-expand-logs"
            >
              <Maximize2 className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="bg-black rounded-lg p-4 font-mono text-sm h-64 overflow-y-auto">
          <div className="space-y-1">
            {logs?.map((log) => (
              <div 
                key={log.id} 
                className={`${getLevelColor(log.level)}`}
                data-testid={`log-entry-${log.level}`}
              >
                <span className="text-text-muted">
                  [{formatTimestamp(log.timestamp!)}] 
                </span>
                {log.message}
              </div>
            ))}
            <div ref={logsEndRef} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
