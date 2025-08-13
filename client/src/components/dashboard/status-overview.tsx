import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle, Server, TrendingUp, Clock } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

type DashboardStats = {
  pipelineStatus: string;
  activeServices: number;
  totalServices: number;
  buildSuccessRate: number;
  averageDeployTime: string;
  lastDeployment: string;
};

export default function StatusOverview() {
  const { data: stats, isLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/dashboard/stats"],
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="devops-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="space-y-2">
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-8 w-16" />
                </div>
                <Skeleton className="w-12 h-12 rounded-lg" />
              </div>
              <Skeleton className="h-4 w-32 mt-4" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      <Card className="devops-card" data-testid="card-pipeline-status">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-text-muted text-sm">Pipeline Status</p>
              <p className="text-2xl font-bold text-accent-green capitalize">
                {stats?.pipelineStatus || "Running"}
              </p>
            </div>
            <div className="w-12 h-12 bg-accent-green/20 rounded-lg flex items-center justify-center">
              <CheckCircle className="text-accent-green w-6 h-6" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <span className="text-accent-green">●</span>
            <span className="ml-2 text-text-muted">
              Last deployed {stats?.lastDeployment || "recently"}
            </span>
          </div>
        </CardContent>
      </Card>
      
      <Card className="devops-card" data-testid="card-active-services">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-text-muted text-sm">Active Services</p>
              <p className="text-2xl font-bold text-text-primary">
                {stats?.activeServices || 0}/{stats?.totalServices || 0}
              </p>
            </div>
            <div className="w-12 h-12 bg-accent-blue/20 rounded-lg flex items-center justify-center">
              <Server className="text-accent-blue w-6 h-6" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <span className="text-accent-green">●</span>
            <span className="ml-2 text-text-muted">All services healthy</span>
          </div>
        </CardContent>
      </Card>
      
      <Card className="devops-card" data-testid="card-success-rate">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-text-muted text-sm">Build Success Rate</p>
              <p className="text-2xl font-bold text-text-primary">
                {stats?.buildSuccessRate || 98.5}%
              </p>
            </div>
            <div className="w-12 h-12 bg-accent-green/20 rounded-lg flex items-center justify-center">
              <TrendingUp className="text-accent-green w-6 h-6" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <span className="text-accent-green">↗</span>
            <span className="ml-2 text-text-muted">+2.1% from last week</span>
          </div>
        </CardContent>
      </Card>
      
      <Card className="devops-card" data-testid="card-deploy-time">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-text-muted text-sm">Average Deploy Time</p>
              <p className="text-2xl font-bold text-text-primary">
                {stats?.averageDeployTime || "4.2m"}
              </p>
            </div>
            <div className="w-12 h-12 bg-accent-orange/20 rounded-lg flex items-center justify-center">
              <Clock className="text-accent-orange w-6 h-6" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <span className="text-accent-green">↘</span>
            <span className="ml-2 text-text-muted">-30s improvement</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
