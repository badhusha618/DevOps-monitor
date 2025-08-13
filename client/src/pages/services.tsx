import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Server, Play, RotateCcw, Plus, MoreVertical, Activity, ExternalLink, Trash2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertServiceSchema } from "@shared/schema";
import type { Service } from "@shared/schema";
import type { z } from "zod";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import Sidebar from "@/components/dashboard/sidebar";
import Header from "@/components/dashboard/header";

type FormData = z.infer<typeof insertServiceSchema>;

function getStatusColor(status: string) {
  switch (status) {
    case "healthy":
      return "status-healthy";
    case "warning":
      return "status-warning";
    case "error":
      return "status-error";
    default:
      return "bg-gray-600 text-gray-300";
  }
}

function getResponseTimeColor(responseTime: number) {
  if (responseTime < 100) return "text-green-500";
  if (responseTime < 500) return "text-yellow-500";
  return "text-red-500";
}

function ServiceCard({ service }: { service: Service }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const restartMutation = useMutation({
    mutationFn: () => apiRequest("POST", `/api/services/${service.id}/restart`),
    onSuccess: () => {
      toast({
        title: "Service Restarted",
        description: `${service.name} has been restarted successfully`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/services"] });
    },
    onError: () => {
      toast({
        title: "Restart Failed",
        description: "Failed to restart service",
        variant: "destructive",
      });
    },
  });

  return (
    <Card className="devops-card" data-testid={`service-${service.id}`}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className={`w-3 h-3 rounded-full ${
              service.status === "healthy" ? "bg-green-500" :
              service.status === "warning" ? "bg-yellow-500" : "bg-red-500"
            }`} />
            <CardTitle className="text-lg font-semibold text-gray-100">
              {service.name}
            </CardTitle>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button 
                variant="ghost" 
                size="sm" 
                className="text-gray-400 hover:text-gray-200"
                data-testid={`service-menu-${service.id}`}
              >
                <MoreVertical className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="devops-surface border-gray-600">
              <DropdownMenuItem 
                onClick={() => restartMutation.mutate()}
                disabled={restartMutation.isPending}
                className="text-gray-200 hover:bg-gray-700"
                data-testid={`restart-${service.id}`}
              >
                <RotateCcw className="w-4 h-4 mr-2" />
                Restart Service
              </DropdownMenuItem>
              <DropdownMenuItem className="text-gray-200 hover:bg-gray-700">
                <ExternalLink className="w-4 h-4 mr-2" />
                View Logs
              </DropdownMenuItem>
              <DropdownMenuItem className="text-gray-200 hover:bg-gray-700">
                <Activity className="w-4 h-4 mr-2" />
                Health Check
              </DropdownMenuItem>
              <DropdownMenuItem className="text-red-400 hover:bg-gray-700">
                <Trash2 className="w-4 h-4 mr-2" />
                Delete Service
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <Badge className={getStatusColor(service.status)}>
              {service.health}
            </Badge>
            <span className="text-sm text-gray-400">
              Port {service.port}
            </span>
          </div>
          
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-400">Response Time</p>
              <p className={`font-medium ${getResponseTimeColor(service.responseTime || 0)}`}>
                {service.responseTime || 0}ms
              </p>
            </div>
            <div>
              <p className="text-gray-400">Last Check</p>
              <p className="font-medium text-gray-200">
                {new Date(service.lastCheck!).toLocaleTimeString()}
              </p>
            </div>
          </div>
          
          <div className="pt-4 border-t border-gray-700">
            <div className="flex items-center justify-between">
              <div className="text-xs text-gray-400">
                Service running on port {service.port}
              </div>
              <div className="flex space-x-2">
                <Button 
                  size="sm" 
                  variant="outline" 
                  className="h-8 border-gray-600 text-gray-300"
                  onClick={() => restartMutation.mutate()}
                  disabled={restartMutation.isPending}
                >
                  <RotateCcw className="w-3 h-3 mr-1" />
                  Restart
                </Button>
                <Button size="sm" variant="outline" className="h-8 border-gray-600 text-gray-300">
                  <ExternalLink className="w-3 h-3 mr-1" />
                  View
                </Button>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function ServicesPage() {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  useEffect(() => {
    document.title = "Services - SmartOutlet DevOps Dashboard";
  }, []);

  const { data: services, isLoading } = useQuery<Service[]>({
    queryKey: ["/api/services"],
    refetchInterval: 5000, // Refresh every 5 seconds for health status
  });

  const form = useForm<FormData>({
    resolver: zodResolver(insertServiceSchema),
    defaultValues: {
      name: "",
      port: 8000,
      status: "healthy",
      health: "Healthy",
    },
  });

  const createMutation = useMutation({
    mutationFn: (data: FormData) => apiRequest("POST", "/api/services", data),
    onSuccess: () => {
      toast({
        title: "Service Added",
        description: "New service has been added successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/services"] });
      setOpen(false);
      form.reset();
    },
    onError: () => {
      toast({
        title: "Creation Failed",
        description: "Failed to add service",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: FormData) => {
    createMutation.mutate(data);
  };

  const healthyServices = services?.filter(s => s.status === "healthy").length || 0;
  const warningServices = services?.filter(s => s.status === "warning").length || 0;
  const errorServices = services?.filter(s => s.status === "error").length || 0;

  return (
    <div className="flex h-screen overflow-hidden" style={{ backgroundColor: 'hsl(240 6% 9%)', color: 'hsl(0 0% 98%)' }}>
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        
        <main className="flex-1 overflow-auto p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-100">Service Management</h1>
              <p className="text-gray-400 mt-1">Monitor and manage your microservices</p>
            </div>
            
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button 
                  className="bg-blue-600 hover:bg-blue-700"
                  data-testid="button-add-service"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Service
                </Button>
              </DialogTrigger>
              <DialogContent className="devops-card border-gray-700">
                <DialogHeader>
                  <DialogTitle className="text-gray-100">Add New Service</DialogTitle>
                </DialogHeader>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-gray-300">Service Name</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="Payment Service" 
                              className="devops-surface border-gray-600 text-gray-200"
                              data-testid="input-service-name"
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="port"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-gray-300">Port</FormLabel>
                          <FormControl>
                            <Input 
                              type="number"
                              min="1024"
                              max="65535"
                              className="devops-surface border-gray-600 text-gray-200"
                              data-testid="input-service-port"
                              {...field}
                              onChange={(e) => field.onChange(parseInt(e.target.value))}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="status"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-gray-300">Status</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger className="devops-surface border-gray-600 text-gray-200">
                                <SelectValue placeholder="Select status" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent className="devops-surface border-gray-600">
                              <SelectItem value="healthy">Healthy</SelectItem>
                              <SelectItem value="warning">Warning</SelectItem>
                              <SelectItem value="error">Error</SelectItem>
                            </SelectContent>
                          </Select>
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
                        data-testid="button-submit-service"
                      >
                        Add Service
                      </Button>
                    </div>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>

          {/* Service Overview Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card className="devops-card">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm">Total Services</p>
                    <p className="text-2xl font-bold text-gray-100">
                      {services?.length || 0}
                    </p>
                  </div>
                  <Server className="text-blue-500 w-8 h-8" />
                </div>
              </CardContent>
            </Card>
            
            <Card className="devops-card">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm">Healthy</p>
                    <p className="text-2xl font-bold text-green-500">
                      {healthyServices}
                    </p>
                  </div>
                  <div className="w-8 h-8 bg-green-500 rounded-full" />
                </div>
              </CardContent>
            </Card>
            
            <Card className="devops-card">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm">Warning</p>
                    <p className="text-2xl font-bold text-yellow-500">
                      {warningServices}
                    </p>
                  </div>
                  <div className="w-8 h-8 bg-yellow-500 rounded-full" />
                </div>
              </CardContent>
            </Card>
            
            <Card className="devops-card">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm">Error</p>
                    <p className="text-2xl font-bold text-red-500">
                      {errorServices}
                    </p>
                  </div>
                  <div className="w-8 h-8 bg-red-500 rounded-full" />
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {isLoading ? (
              <>
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <Card key={i} className="devops-card">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="w-3 h-3 rounded-full bg-gray-700 animate-pulse" />
                          <div className="h-6 w-32 bg-gray-700 rounded animate-pulse" />
                        </div>
                        <div className="w-4 h-4 bg-gray-700 rounded animate-pulse" />
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="flex justify-between">
                          <div className="h-6 w-16 bg-gray-700 rounded animate-pulse" />
                          <div className="h-4 w-12 bg-gray-700 rounded animate-pulse" />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <div className="h-4 w-20 bg-gray-700 rounded animate-pulse" />
                            <div className="h-4 w-12 bg-gray-700 rounded animate-pulse" />
                          </div>
                          <div className="space-y-2">
                            <div className="h-4 w-16 bg-gray-700 rounded animate-pulse" />
                            <div className="h-4 w-14 bg-gray-700 rounded animate-pulse" />
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </>
            ) : (
              services?.map((service) => (
                <ServiceCard key={service.id} service={service} />
              ))
            )}
          </div>

          {services && services.length === 0 && (
            <div className="text-center py-12">
              <Server className="w-12 h-12 text-gray-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-300 mb-2">No Services Yet</h3>
              <p className="text-gray-500">Add your first microservice to get started.</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}