import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Switch } from "@/components/ui/switch";
import { Edit, Plus } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertEnvironmentVariableSchema } from "@shared/schema";
import type { z } from "zod";
import type { EnvironmentVariable } from "@shared/schema";

type FormData = z.infer<typeof insertEnvironmentVariableSchema>;

export default function EnvironmentVariables() {
  const [open, setOpen] = useState(false);
  const { data: envVars, isLoading } = useQuery<EnvironmentVariable[]>({
    queryKey: ["/api/environment/production"],
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<FormData>({
    resolver: zodResolver(insertEnvironmentVariableSchema),
    defaultValues: {
      key: "",
      value: "",
      environment: "production",
      isSecret: false,
    },
  });

  const createMutation = useMutation({
    mutationFn: (data: FormData) => apiRequest("POST", "/api/environment", data),
    onSuccess: () => {
      toast({
        title: "Environment Variable Added",
        description: "New environment variable has been created",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/environment/production"] });
      setOpen(false);
      form.reset();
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

  if (isLoading) {
    return (
      <Card className="devops-card">
        <CardHeader>
          <div className="flex items-center justify-between">
            <Skeleton className="h-6 w-36" />
            <Skeleton className="w-4 h-4" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex items-center justify-between p-2 devops-surface">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-16" />
              </div>
            ))}
          </div>
          <Skeleton className="w-full h-10 mt-4" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="devops-card" data-testid="card-environment-variables">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold text-text-primary">
            Environment Config
          </CardTitle>
          <Button variant="ghost" size="sm" className="text-accent-blue hover:text-blue-400">
            <Edit className="w-4 h-4" />
          </Button>
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="space-y-3">
          {envVars?.map((envVar) => (
            <div 
              key={envVar.id} 
              className="flex items-center justify-between p-2 devops-surface"
              data-testid={`env-var-${envVar.key.toLowerCase()}`}
            >
              <span className="font-mono text-sm text-text-primary">{envVar.key}</span>
              <span className="text-text-muted text-xs">
                {envVar.isSecret ? "••••••••" : envVar.value}
              </span>
            </div>
          ))}
        </div>
        
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button 
              className="w-full mt-4 bg-gray-600 hover:bg-gray-700" 
              data-testid="button-add-env-var"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Variable
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-dark-card border-gray-700">
            <DialogHeader>
              <DialogTitle className="text-text-primary">Add Environment Variable</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="key"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-text-primary">Key</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="VARIABLE_NAME" 
                          className="bg-dark-surface border-gray-600 text-text-primary"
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
                      <FormLabel className="text-text-primary">Value</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="variable_value" 
                          className="bg-dark-surface border-gray-600 text-text-primary"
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
                      <FormLabel className="text-sm text-text-primary">
                        Secret Variable
                      </FormLabel>
                      <FormControl>
                        <Switch 
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          data-testid="switch-is-secret"
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <div className="flex justify-end space-x-2">
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => setOpen(false)}
                    className="border-gray-600 text-text-primary"
                  >
                    Cancel
                  </Button>
                  <Button 
                    type="submit" 
                    disabled={createMutation.isPending}
                    className="bg-accent-blue hover:bg-blue-600"
                    data-testid="button-submit-env-var"
                  >
                    Add Variable
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}
