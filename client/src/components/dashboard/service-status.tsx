import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MoreVertical, ExternalLink, RotateCcw } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Service } from "@shared/schema";

export default function ServiceStatus() {
  const { data: services, isLoading } = useQuery<Service[]>({
    queryKey: ["/api/services"],
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const restartMutation = useMutation({
    mutationFn: (serviceId: string) => apiRequest("POST", `/api/services/${serviceId}/restart`),
    onSuccess: (_, serviceId) => {
      const service = services?.find(s => s.id === serviceId);
      toast({
        title: "Service Restarted",
        description: `${service?.name} has been restarted successfully`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/services"] });
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
    },
    onError: () => {
      toast({
        title: "Restart Failed",
        description: "Failed to restart service",
        variant: "destructive",
      });
    },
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
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="flex items-center justify-between p-3 devops-surface">
                <div className="flex items-center space-x-3">
                  <Skeleton className="w-3 h-3 rounded-full" />
                  <div className="space-y-1">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-3 w-16" />
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Skeleton className="h-6 w-16" />
                  <Skeleton className="w-4 h-4" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="devops-card" data-testid="card-service-status">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold text-text-primary">
            Service Health
          </CardTitle>
          <Button variant="ghost" size="sm" className="text-accent-blue hover:text-blue-400">
            <ExternalLink className="w-4 h-4 mr-1" />
            View All
          </Button>
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="space-y-4">
          {services?.map((service) => (
            <div 
              key={service.id} 
              className="flex items-center justify-between p-3 devops-surface"
              data-testid={`service-${service.name.toLowerCase().replace(/\s+/g, "-")}`}
            >
              <div className="flex items-center space-x-3">
                <div className={`w-3 h-3 rounded-full ${
                  service.status === "healthy" 
                    ? "bg-accent-green" 
                    : service.status === "warning" 
                      ? "bg-accent-orange" 
                      : "bg-accent-red"
                }`} />
                <div>
                  <p className="font-medium text-text-primary">{service.name}</p>
                  <p className="text-text-muted text-sm">Port {service.port}</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Badge className={`status-${service.status}`}>
                  {service.health}
                </Badge>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="text-text-muted hover:text-text-primary"
                      data-testid={`service-menu-${service.name.toLowerCase().replace(/\s+/g, "-")}`}
                    >
                      <MoreVertical className="w-4 h-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="bg-dark-surface border-gray-600">
                    <DropdownMenuItem 
                      onClick={() => restartMutation.mutate(service.id)}
                      disabled={restartMutation.isPending}
                      className="text-text-primary hover:bg-gray-700"
                      data-testid={`restart-${service.name.toLowerCase().replace(/\s+/g, "-")}`}
                    >
                      <RotateCcw className="w-4 h-4 mr-2" />
                      Restart Service
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
