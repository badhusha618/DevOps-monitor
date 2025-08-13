import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Settings, Plus, Eye, EyeOff, Edit, Trash2, MoreVertical, Key, Globe, Database, Lock } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertEnvironmentVariableSchema } from "@shared/schema";
import type { EnvironmentVariable } from "@shared/schema";
import type { z } from "zod";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import Sidebar from "@/components/dashboard/sidebar";
import Header from "@/components/dashboard/header";

type FormData = z.infer<typeof insertEnvironmentVariableSchema>;

function EnvironmentVariableItem({ envVar, environment }: { envVar: EnvironmentVariable; environment: string }) {
  const [showValue, setShowValue] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const deleteMutation = useMutation({
    mutationFn: () => apiRequest("DELETE", `/api/environment/${envVar.id}`),
    onSuccess: () => {
      toast({
        title: "Variable Deleted",
        description: "Environment variable has been deleted successfully",
      });
      queryClient.invalidateQueries({ queryKey: [`/api/environment/${environment}`] });
    },
    onError: () => {
      toast({
        title: "Delete Failed",
        description: "Failed to delete environment variable",
        variant: "destructive",
      });
    },
  });

  return (
    <Card className="devops-card" data-testid={`env-var-${envVar.key}`}>
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-3">
              {envVar.isSecret && <Lock className="w-4 h-4 text-yellow-500 flex-shrink-0" />}
              <h4 className="font-mono text-sm font-medium text-gray-200 truncate">
                {envVar.key}
              </h4>
            </div>
            <div className="flex items-center space-x-2 mt-2">
              <code className="text-xs text-gray-400 bg-gray-800 px-2 py-1 rounded">
                {envVar.isSecret ? (
                  showValue ? envVar.value : "••••••••"
                ) : (
                  envVar.value.length > 50 ? `${envVar.value.substring(0, 50)}...` : envVar.value
                )}
              </code>
              {envVar.isSecret && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setShowValue(!showValue)}
                  className="h-6 w-6 p-0 text-gray-400 hover:text-gray-200"
                >
                  {showValue ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                </Button>
              )}
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Last updated: {new Date(envVar.updatedAt!).toLocaleString()}
            </p>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button 
                variant="ghost" 
                size="sm" 
                className="text-gray-400 hover:text-gray-200"
                data-testid={`env-menu-${envVar.key}`}
              >
                <MoreVertical className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="devops-surface border-gray-600">
              <DropdownMenuItem className="text-gray-200 hover:bg-gray-700">
                <Edit className="w-4 h-4 mr-2" />
                Edit Value
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={() => deleteMutation.mutate()}
                disabled={deleteMutation.isPending}
                className="text-red-400 hover:bg-gray-700"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardContent>
    </Card>
  );
}

function EnvironmentTab({ environment }: { environment: string }) {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: envVars, isLoading } = useQuery<EnvironmentVariable[]>({
    queryKey: [`/api/environment/${environment}`],
  });

  const form = useForm<FormData>({
    resolver: zodResolver(insertEnvironmentVariableSchema),
    defaultValues: {
      key: "",
      value: "",
      environment,
      isSecret: false,
    },
  });

  const createMutation = useMutation({
    mutationFn: (data: FormData) => apiRequest("POST", "/api/environment", data),
    onSuccess: () => {
      toast({
        title: "Variable Added",
        description: "Environment variable has been added successfully",
      });
      queryClient.invalidateQueries({ queryKey: [`/api/environment/${environment}`] });
      setOpen(false);
      form.reset({ key: "", value: "", environment, isSecret: false });
    },
    onError: () => {
      toast({
        title: "Creation Failed",
        description: "Failed to create environment variable",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: FormData) => {
    createMutation.mutate(data);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-100 capitalize">
            {environment} Environment
          </h3>
          <p className="text-sm text-gray-400">
            Manage environment variables for {environment}
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button 
              className="bg-blue-600 hover:bg-blue-700"
              data-testid={`button-add-${environment}-var`}
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Variable
            </Button>
          </DialogTrigger>
          <DialogContent className="devops-card border-gray-700">
            <DialogHeader>
              <DialogTitle className="text-gray-100">
                Add {environment.charAt(0).toUpperCase() + environment.slice(1)} Variable
              </DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="key"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-300">Variable Name</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="DATABASE_URL" 
                          className="devops-surface border-gray-600 text-gray-200 font-mono"
                          data-testid="input-env-key"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="value"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-300">Value</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="postgresql://user:pass@host:5432/db" 
                          className="devops-surface border-gray-600 text-gray-200"
                          data-testid="input-env-value"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="isSecret"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border border-gray-600 p-3">
                      <div className="space-y-0.5">
                        <FormLabel className="text-sm text-gray-300">
                          Secret Variable
                        </FormLabel>
                        <p className="text-xs text-gray-500">
                          Hide variable value by default
                        </p>
                      </div>
                      <FormControl>
                        <Switch 
                          checked={field.value || false}
                          onCheckedChange={field.onChange}
                          data-testid="switch-is-secret"
                        />
                      </FormControl>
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
                    data-testid="button-submit-env-var"
                  >
                    Add Variable
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {isLoading ? (
          <>
            {[1, 2, 3, 4, 5].map((i) => (
              <Card key={i} className="devops-card">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1 space-y-2">
                      <div className="h-4 w-32 bg-gray-700 rounded animate-pulse" />
                      <div className="h-6 w-64 bg-gray-700 rounded animate-pulse" />
                      <div className="h-3 w-40 bg-gray-700 rounded animate-pulse" />
                    </div>
                    <div className="w-4 h-4 bg-gray-700 rounded animate-pulse" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </>
        ) : envVars && envVars.length > 0 ? (
          envVars.map((envVar) => (
            <EnvironmentVariableItem 
              key={envVar.id} 
              envVar={envVar} 
              environment={environment}
            />
          ))
        ) : (
          <div className="text-center py-12 border-2 border-dashed border-gray-700 rounded-lg">
            <Key className="w-8 h-8 text-gray-500 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-300 mb-2">No Variables Yet</h3>
            <p className="text-gray-500">Add your first environment variable to get started.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ConfigurationPage() {
  useEffect(() => {
    document.title = "Configuration - SmartOutlet DevOps Dashboard";
  }, []);

  return (
    <div className="flex h-screen overflow-hidden" style={{ backgroundColor: 'hsl(240 6% 9%)', color: 'hsl(0 0% 98%)' }}>
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        
        <main className="flex-1 overflow-auto p-6">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-gray-100">Configuration Management</h1>
            <p className="text-gray-400 mt-1">Manage environment variables and application settings</p>
          </div>

          {/* Configuration Overview */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card className="devops-card">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm">Production Vars</p>
                    <p className="text-2xl font-bold text-gray-100">5</p>
                  </div>
                  <Database className="text-green-500 w-8 h-8" />
                </div>
              </CardContent>
            </Card>
            
            <Card className="devops-card">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm">Staging Vars</p>
                    <p className="text-2xl font-bold text-gray-100">3</p>
                  </div>
                  <Globe className="text-blue-500 w-8 h-8" />
                </div>
              </CardContent>
            </Card>
            
            <Card className="devops-card">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm">Development Vars</p>
                    <p className="text-2xl font-bold text-gray-100">8</p>
                  </div>
                  <Settings className="text-orange-500 w-8 h-8" />
                </div>
              </CardContent>
            </Card>
            
            <Card className="devops-card">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm">Secret Vars</p>
                    <p className="text-2xl font-bold text-gray-100">3</p>
                  </div>
                  <Lock className="text-red-500 w-8 h-8" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Environment Tabs */}
          <Tabs defaultValue="production" className="w-full">
            <TabsList className="grid w-full grid-cols-3 devops-surface">
              <TabsTrigger 
                value="production" 
                className="data-[state=active]:bg-green-600 data-[state=active]:text-white"
                data-testid="tab-production"
              >
                Production
              </TabsTrigger>
              <TabsTrigger 
                value="staging"
                className="data-[state=active]:bg-blue-600 data-[state=active]:text-white"
                data-testid="tab-staging"
              >
                Staging
              </TabsTrigger>
              <TabsTrigger 
                value="development"
                className="data-[state=active]:bg-orange-600 data-[state=active]:text-white"
                data-testid="tab-development"
              >
                Development
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="production" className="mt-6">
              <EnvironmentTab environment="production" />
            </TabsContent>
            
            <TabsContent value="staging" className="mt-6">
              <EnvironmentTab environment="staging" />
            </TabsContent>
            
            <TabsContent value="development" className="mt-6">
              <EnvironmentTab environment="development" />
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  );
}