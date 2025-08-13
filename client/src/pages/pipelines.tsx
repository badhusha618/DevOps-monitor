import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Play, Square, RotateCcw, Plus, Clock, CheckCircle, Loader2, AlertTriangle } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertPipelineSchema } from "@shared/schema";
import type { Pipeline, PipelineStage } from "@shared/schema";
import type { z } from "zod";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import Sidebar from "@/components/dashboard/sidebar";
import Header from "@/components/dashboard/header";

type FormData = z.infer<typeof insertPipelineSchema>;

function formatDuration(seconds: number) {
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes}m ${remainingSeconds}s`;
}

function getStatusColor(status: string) {
  switch (status) {
    case "completed":
      return "status-healthy";
    case "running":
      return "status-info";
    case "failed":
      return "status-error";
    case "pending":
      return "bg-gray-600 text-gray-300";
    default:
      return "bg-gray-600 text-gray-300";
  }
}

function getStatusIcon(status: string) {
  switch (status) {
    case "completed":
      return CheckCircle;
    case "running":
      return Loader2;
    case "failed":
      return AlertTriangle;
    case "pending":
      return Clock;
    default:
      return Clock;
  }
}

function PipelineCard({ pipeline }: { pipeline: Pipeline }) {
  const { data: stages } = useQuery<PipelineStage[]>({
    queryKey: ["/api/pipelines", pipeline.id, "stages"],
  });

  const StatusIcon = getStatusIcon(pipeline.status);

  return (
    <Card className="devops-card" data-testid={`pipeline-${pipeline.id}`}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold text-gray-100">
            {pipeline.name}
          </CardTitle>
          <div className="flex items-center space-x-2">
            <Badge className={getStatusColor(pipeline.status)}>
              {pipeline.status === "running" && <Loader2 className="w-3 h-3 mr-1 animate-spin" />}
              {pipeline.status}
            </Badge>
            <StatusIcon className={`w-4 h-4 ${
              pipeline.status === "completed" ? "text-green-500" :
              pipeline.status === "running" ? "text-blue-500" :
              pipeline.status === "failed" ? "text-red-500" : "text-gray-500"
            } ${pipeline.status === "running" ? "animate-spin" : ""}`} />
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div>
              <p className="text-gray-400">Environment</p>
              <p className="font-medium text-gray-200 capitalize">{pipeline.environment}</p>
            </div>
            <div>
              <p className="text-gray-400">Duration</p>
              <p className="font-medium text-gray-200">
                {formatDuration(pipeline.duration || 0)}
              </p>
            </div>
            <div>
              <p className="text-gray-400">Progress</p>
              <p className="font-medium text-gray-200">
                {pipeline.currentStage || 0}/{pipeline.totalStages}
              </p>
            </div>
          </div>
          
          {stages && (
            <div className="mt-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-medium text-gray-300">Pipeline Stages</p>
                <p className="text-xs text-gray-500">
                  {stages.filter(s => s.status === "completed").length} of {stages.length} completed
                </p>
              </div>
              <Progress 
                value={(stages.filter(s => s.status === "completed").length / stages.length) * 100}
                className="h-2"
              />
            </div>
          )}
          
          <div className="flex items-center justify-between pt-4 border-t border-gray-700">
            <div className="text-xs text-gray-400">
              Started {new Date(pipeline.startTime!).toLocaleString()}
            </div>
            <div className="flex space-x-2">
              <Button size="sm" variant="outline" className="h-8 border-gray-600 text-gray-300">
                <Play className="w-3 h-3 mr-1" />
                Restart
              </Button>
              {pipeline.status === "running" && (
                <Button size="sm" variant="outline" className="h-8 border-gray-600 text-gray-300">
                  <Square className="w-3 h-3 mr-1" />
                  Stop
                </Button>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function PipelinesPage() {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  useEffect(() => {
    document.title = "Pipelines - SmartOutlet DevOps Dashboard";
  }, []);

  const { data: pipelines, isLoading } = useQuery<Pipeline[]>({
    queryKey: ["/api/pipelines"],
  });

  const form = useForm<FormData>({
    resolver: zodResolver(insertPipelineSchema),
    defaultValues: {
      name: "",
      status: "pending",
      currentStage: 0,
      totalStages: 5,
      environment: "staging",
    },
  });

  const createMutation = useMutation({
    mutationFn: (data: FormData) => apiRequest("POST", "/api/pipelines", data),
    onSuccess: () => {
      toast({
        title: "Pipeline Created",
        description: "New pipeline has been created successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/pipelines"] });
      setOpen(false);
      form.reset();
    },
    onError: () => {
      toast({
        title: "Creation Failed",
        description: "Failed to create pipeline",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: FormData) => {
    createMutation.mutate(data);
  };

  return (
    <div className="flex h-screen overflow-hidden" style={{ backgroundColor: 'hsl(240 6% 9%)', color: 'hsl(0 0% 98%)' }}>
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        
        <main className="flex-1 overflow-auto p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-100">Deployment Pipelines</h1>
              <p className="text-gray-400 mt-1">Manage and monitor your deployment pipelines</p>
            </div>
            
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button 
                  className="bg-blue-600 hover:bg-blue-700"
                  data-testid="button-create-pipeline"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  New Pipeline
                </Button>
              </DialogTrigger>
              <DialogContent className="devops-card border-gray-700">
                <DialogHeader>
                  <DialogTitle className="text-gray-100">Create New Pipeline</DialogTitle>
                </DialogHeader>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-gray-300">Pipeline Name</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="SmartOutlet v2.0 Deployment" 
                              className="devops-surface border-gray-600 text-gray-200"
                              data-testid="input-pipeline-name"
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="environment"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-gray-300">Environment</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger className="devops-surface border-gray-600 text-gray-200">
                                <SelectValue placeholder="Select environment" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent className="devops-surface border-gray-600">
                              <SelectItem value="development">Development</SelectItem>
                              <SelectItem value="staging">Staging</SelectItem>
                              <SelectItem value="production">Production</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="totalStages"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-gray-300">Total Stages</FormLabel>
                          <FormControl>
                            <Input 
                              type="number"
                              min="1"
                              max="10"
                              className="devops-surface border-gray-600 text-gray-200"
                              data-testid="input-total-stages"
                              {...field}
                              onChange={(e) => field.onChange(parseInt(e.target.value))}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <div className="flex justify-end space-x-2 pt-4">
                      <Button 
                        type="button" 
                        variant="outline" 
                        onClick={() => setOpen(false)}
                        className="border-gray-600 text-gray-300"
                      >
                        Cancel
                      </Button>
                      <Button 
                        type="submit" 
                        disabled={createMutation.isPending}
                        className="bg-blue-600 hover:bg-blue-700"
                        data-testid="button-submit-pipeline"
                      >
                        Create Pipeline
                      </Button>
                    </div>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {isLoading ? (
              <>
                {[1, 2, 3].map((i) => (
                  <Card key={i} className="devops-card">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <div className="h-6 w-48 bg-gray-700 rounded animate-pulse" />
                        <div className="h-6 w-20 bg-gray-700 rounded animate-pulse" />
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="grid grid-cols-3 gap-4">
                          {[1, 2, 3].map((j) => (
                            <div key={j} className="space-y-2">
                              <div className="h-4 w-16 bg-gray-700 rounded animate-pulse" />
                              <div className="h-4 w-12 bg-gray-700 rounded animate-pulse" />
                            </div>
                          ))}
                        </div>
                        <div className="h-2 w-full bg-gray-700 rounded animate-pulse" />
                        <div className="flex justify-between">
                          <div className="h-4 w-32 bg-gray-700 rounded animate-pulse" />
                          <div className="h-8 w-20 bg-gray-700 rounded animate-pulse" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </>
            ) : (
              pipelines?.map((pipeline) => (
                <PipelineCard key={pipeline.id} pipeline={pipeline} />
              ))
            )}
          </div>

          {pipelines && pipelines.length === 0 && (
            <div className="text-center py-12">
              <Clock className="w-12 h-12 text-gray-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-300 mb-2">No Pipelines Yet</h3>
              <p className="text-gray-500">Create your first deployment pipeline to get started.</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}