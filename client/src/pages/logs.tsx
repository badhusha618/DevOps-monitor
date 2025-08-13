import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Download, Filter, Search, RefreshCw, Maximize2 } from "lucide-react";
import type { BuildLog, Pipeline } from "@shared/schema";
import { useRef } from "react";
import Sidebar from "@/components/dashboard/sidebar";
import Header from "@/components/dashboard/header";

function LogEntry({ log }: { log: BuildLog }) {
  const getLevelColor = (level: string) => {
    switch (level) {
      case "error":
        return "text-red-400";
      case "warning":
        return "text-yellow-400";
      case "info":
        return "text-blue-400";
      case "debug":
        return "text-gray-400";
      default:
        return "text-gray-300";
    }
  };

  const getLevelBadgeColor = (level: string) => {
    switch (level) {
      case "error":
        return "status-error";
      case "warning":
        return "status-warning";
      case "info":
        return "status-info";
      case "debug":
        return "bg-gray-600 text-gray-300";
      default:
        return "bg-gray-600 text-gray-300";
    }
  };

  return (
    <div className="flex items-start space-x-4 p-4 hover:bg-gray-800/50 rounded-lg transition-colors font-mono text-sm">
      <div className="flex-shrink-0 w-20 text-xs text-gray-400">
        {new Date(log.timestamp!).toLocaleTimeString()}
      </div>
      <Badge className={`${getLevelBadgeColor(log.level)} text-xs`}>
        {log.level.toUpperCase()}
      </Badge>
      <div className="flex-shrink-0 w-24 text-xs text-gray-500">
        {log.source}
      </div>
      <div className={`flex-1 ${getLevelColor(log.level)}`}>
        {log.message}
      </div>
    </div>
  );
}

export default function LogsPage() {
  const [selectedPipeline, setSelectedPipeline] = useState<string>("");
  const [filterLevel, setFilterLevel] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const logsEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.title = "Logs - SmartOutlet DevOps Dashboard";
  }, []);

  const { data: pipelines } = useQuery<Pipeline[]>({
    queryKey: ["/api/pipelines"],
  });

  const { data: logs, isLoading } = useQuery<BuildLog[]>({
    queryKey: ["/api/pipelines", selectedPipeline || pipelines?.[0]?.id, "logs"],
    enabled: !!selectedPipeline || !!pipelines?.[0]?.id,
    refetchInterval: 2000,
  });

  // Auto-scroll to bottom when new logs arrive
  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  // Set default pipeline when pipelines load
  useEffect(() => {
    if (pipelines && pipelines.length > 0 && !selectedPipeline) {
      setSelectedPipeline(pipelines[0].id);
    }
  }, [pipelines, selectedPipeline]);

  // Filter logs based on level and search query
  const filteredLogs = logs?.filter(log => {
    const matchesLevel = filterLevel === "all" || log.level === filterLevel;
    const matchesSearch = searchQuery === "" || 
      log.message.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.source?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesLevel && matchesSearch;
  }) || [];

  const logCounts = logs?.reduce((acc, log) => {
    acc[log.level] = (acc[log.level] || 0) + 1;
    return acc;
  }, {} as Record<string, number>) || {};

  return (
    <div className="flex h-screen overflow-hidden" style={{ backgroundColor: 'hsl(240 6% 9%)', color: 'hsl(0 0% 98%)' }}>
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        
        <main className="flex-1 overflow-auto p-6">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-gray-100">Build Logs</h1>
            <p className="text-gray-400 mt-1">View and analyze deployment logs</p>
          </div>

          {/* Log Stats */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
            <Card className="devops-card">
              <CardContent className="p-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-gray-100">
                    {logs?.length || 0}
                  </p>
                  <p className="text-sm text-gray-400">Total Logs</p>
                </div>
              </CardContent>
            </Card>
            <Card className="devops-card">
              <CardContent className="p-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-red-400">
                    {logCounts.error || 0}
                  </p>
                  <p className="text-sm text-gray-400">Errors</p>
                </div>
              </CardContent>
            </Card>
            <Card className="devops-card">
              <CardContent className="p-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-yellow-400">
                    {logCounts.warning || 0}
                  </p>
                  <p className="text-sm text-gray-400">Warnings</p>
                </div>
              </CardContent>
            </Card>
            <Card className="devops-card">
              <CardContent className="p-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-blue-400">
                    {logCounts.info || 0}
                  </p>
                  <p className="text-sm text-gray-400">Info</p>
                </div>
              </CardContent>
            </Card>
            <Card className="devops-card">
              <CardContent className="p-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-gray-400">
                    {logCounts.debug || 0}
                  </p>
                  <p className="text-sm text-gray-400">Debug</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Controls */}
          <Card className="devops-card mb-6">
            <CardContent className="p-4">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <Select 
                    value={selectedPipeline} 
                    onValueChange={setSelectedPipeline}
                  >
                    <SelectTrigger className="devops-surface border-gray-600 text-gray-200">
                      <SelectValue placeholder="Select pipeline" />
                    </SelectTrigger>
                    <SelectContent className="devops-surface border-gray-600">
                      {pipelines?.map((pipeline) => (
                        <SelectItem key={pipeline.id} value={pipeline.id}>
                          {pipeline.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex-1">
                  <Select value={filterLevel} onValueChange={setFilterLevel}>
                    <SelectTrigger className="devops-surface border-gray-600 text-gray-200">
                      <SelectValue placeholder="Filter by level" />
                    </SelectTrigger>
                    <SelectContent className="devops-surface border-gray-600">
                      <SelectItem value="all">All Levels</SelectItem>
                      <SelectItem value="error">Error</SelectItem>
                      <SelectItem value="warning">Warning</SelectItem>
                      <SelectItem value="info">Info</SelectItem>
                      <SelectItem value="debug">Debug</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <Input
                      placeholder="Search logs..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10 devops-surface border-gray-600 text-gray-200"
                    />
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    size="sm"
                    className="border-gray-600 text-gray-300"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Export
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    className="border-gray-600 text-gray-300"
                  >
                    <Maximize2 className="w-4 h-4 mr-2" />
                    Expand
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Logs Display */}
          <Card className="devops-card">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg font-semibold text-gray-100">
                  Build Logs
                  {filteredLogs.length !== logs?.length && (
                    <span className="text-sm font-normal text-gray-400 ml-2">
                      ({filteredLogs.length} of {logs?.length} shown)
                    </span>
                  )}
                </CardTitle>
                <Button 
                  variant="outline" 
                  size="sm"
                  className="border-gray-600 text-gray-300"
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Refresh
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div 
                className="max-h-96 overflow-y-auto bg-black/50"
                style={{ minHeight: '400px' }}
              >
                {isLoading ? (
                  <div className="p-8 text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-4"></div>
                    <p className="text-gray-400">Loading logs...</p>
                  </div>
                ) : filteredLogs.length > 0 ? (
                  <div className="divide-y divide-gray-700">
                    {filteredLogs.map((log) => (
                      <LogEntry key={log.id} log={log} />
                    ))}
                    <div ref={logsEndRef} />
                  </div>
                ) : (
                  <div className="p-8 text-center">
                    <Filter className="w-12 h-12 text-gray-500 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-300 mb-2">No Logs Found</h3>
                    <p className="text-gray-500">
                      {searchQuery || filterLevel !== "all" 
                        ? "No logs match your current filters."
                        : "No logs available for the selected pipeline."
                      }
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  );
}