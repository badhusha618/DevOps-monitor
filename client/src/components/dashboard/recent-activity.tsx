import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle, GitBranch, AlertTriangle, Shield, ExternalLink } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import type { Activity } from "@shared/schema";

function getActivityIcon(type: string) {
  switch (type) {
    case "deployment":
      return CheckCircle;
    case "commit":
      return GitBranch;
    case "alert":
      return AlertTriangle;
    case "security":
      return Shield;
    default:
      return CheckCircle;
  }
}

function getActivityColor(status: string) {
  switch (status) {
    case "success":
      return "bg-accent-green/20 text-accent-green";
    case "warning":
      return "bg-accent-orange/20 text-accent-orange";
    case "error":
      return "bg-accent-red/20 text-accent-red";
    default:
      return "bg-accent-blue/20 text-accent-blue";
  }
}

function formatTimeAgo(timestamp: string) {
  const now = new Date();
  const time = new Date(timestamp);
  const diff = Math.floor((now.getTime() - time.getTime()) / 1000);

  if (diff < 60) return `${diff} seconds ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)} minutes ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} hours ago`;
  return `${Math.floor(diff / 86400)} days ago`;
}

export default function RecentActivity() {
  const { data: activities, isLoading } = useQuery<Activity[]>({
    queryKey: ["/api/activities"],
  });

  if (isLoading) {
    return (
      <Card className="devops-card">
        <CardHeader>
          <div className="flex items-center justify-between">
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-4 w-16" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-start space-x-4 p-3 hover:bg-dark-surface rounded-lg">
                <Skeleton className="w-8 h-8 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-48" />
                  <Skeleton className="h-3 w-32" />
                  <Skeleton className="h-3 w-20" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="devops-card" data-testid="card-recent-activity">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold text-text-primary">
            Recent Activity
          </CardTitle>
          <Button variant="ghost" size="sm" className="text-accent-blue hover:text-blue-400">
            <ExternalLink className="w-4 h-4 mr-1" />
            View All
          </Button>
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="space-y-4">
          {activities?.map((activity) => {
            const Icon = getActivityIcon(activity.type);
            const colorClass = getActivityColor(activity.status);
            
            return (
              <div 
                key={activity.id} 
                className="flex items-start space-x-4 p-3 hover:bg-dark-surface rounded-lg transition-colors"
                data-testid={`activity-${activity.type}`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${colorClass}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-text-primary">{activity.title}</p>
                  <p className="text-text-muted text-sm">{activity.description}</p>
                  <p className="text-text-muted text-xs mt-1">
                    {formatTimeAgo(activity.timestamp!)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
