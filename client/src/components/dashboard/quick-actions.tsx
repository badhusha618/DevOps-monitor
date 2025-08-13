import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Rocket, RotateCcw, Pause, Maximize } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function QuickActions() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const deployMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/actions/deploy", { environment: "production" }),
    onSuccess: () => {
      toast({
        title: "Deployment Started",
        description: "Latest changes are being deployed",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
    },
  });

  const rollbackMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/actions/rollback", { environment: "production" }),
    onSuccess: () => {
      toast({
        title: "Rollback Initiated",
        description: "Rolling back to previous version",
        variant: "destructive",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
    },
  });

  const actions = [
    {
      id: "deploy",
      icon: Rocket,
      title: "Deploy",
      description: "Latest changes",
      color: "bg-accent-blue hover:bg-blue-600",
      action: () => deployMutation.mutate(),
      loading: deployMutation.isPending,
    },
    {
      id: "rollback",
      icon: RotateCcw,
      title: "Rollback",
      description: "Previous version",
      color: "bg-accent-orange hover:bg-orange-600",
      action: () => rollbackMutation.mutate(),
      loading: rollbackMutation.isPending,
    },
    {
      id: "scale-down",
      icon: Pause,
      title: "Scale Down",
      description: "Reduce instances",
      color: "bg-gray-600 hover:bg-gray-700",
      action: () => toast({ title: "Feature Coming Soon", description: "Scaling functionality will be available soon" }),
      loading: false,
    },
    {
      id: "scale-up",
      icon: Maximize,
      title: "Scale Up",
      description: "Add instances",
      color: "bg-gray-600 hover:bg-gray-700",
      action: () => toast({ title: "Feature Coming Soon", description: "Scaling functionality will be available soon" }),
      loading: false,
    },
  ];

  return (
    <Card className="devops-card" data-testid="card-quick-actions">
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-text-primary">
          Quick Actions
        </CardTitle>
      </CardHeader>
      
      <CardContent>
        <div className="grid grid-cols-2 gap-4">
          {actions.map((action) => {
            const Icon = action.icon;
            return (
              <Button
                key={action.id}
                onClick={action.action}
                disabled={action.loading}
                className={`${action.color} p-4 h-auto flex flex-col items-center text-center transition-colors`}
                data-testid={`action-${action.id}`}
              >
                <Icon className="w-6 h-6 mb-2" />
                <p className="font-medium">{action.title}</p>
                <p className="text-xs opacity-75">{action.description}</p>
              </Button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
