import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Play, RotateCcw } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function Header() {
  const [environment, setEnvironment] = useState("production");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const deployMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/actions/deploy", { environment }),
    onSuccess: () => {
      toast({
        title: "Deployment Initiated",
        description: `Starting deployment to ${environment}`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
      queryClient.invalidateQueries({ queryKey: ["/api/pipelines"] });
    },
    onError: () => {
      toast({
        title: "Deployment Failed",
        description: "Failed to initiate deployment",
        variant: "destructive",
      });
    },
  });

  const refreshMutation = useMutation({
    mutationFn: () => apiRequest("GET", "/api/dashboard/stats"),
    onSuccess: () => {
      toast({
        title: "Dashboard Refreshed",
        description: "All data has been updated",
      });
      queryClient.invalidateQueries();
    },
  });

  return (
    <header className="devops-card border-b border-gray-700 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-100">DevOps Dashboard</h2>
          <p className="text-gray-400">Monitor and manage your SmartOutlet deployment pipeline</p>
        </div>
        <div className="flex items-center space-x-4">
          <Select value={environment} onValueChange={setEnvironment}>
            <SelectTrigger 
              className="w-32 border-gray-600 text-gray-200"
              style={{ backgroundColor: 'hsl(240 10% 14%)' }}
              data-testid="environment-selector"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="border-gray-600" style={{ backgroundColor: 'hsl(240 10% 14%)' }}>
              <SelectItem value="production">Production</SelectItem>
              <SelectItem value="staging">Staging</SelectItem>
              <SelectItem value="development">Development</SelectItem>
            </SelectContent>
          </Select>
          
          <Button
            onClick={() => deployMutation.mutate()}
            disabled={deployMutation.isPending}
            className="bg-blue-600 hover:bg-blue-700"
            data-testid="button-deploy"
          >
            <Play className="w-4 h-4 mr-2" />
            Deploy
          </Button>
          
          <Button
            onClick={() => refreshMutation.mutate()}
            disabled={refreshMutation.isPending}
            variant="secondary"
            className="bg-gray-600 hover:bg-gray-700"
            data-testid="button-refresh"
          >
            <RotateCcw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>
    </header>
  );
}
