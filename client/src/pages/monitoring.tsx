import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area, BarChart, Bar } from "recharts";
import { Activity, Server, Zap, Clock, TrendingUp, AlertTriangle } from "lucide-react";
import type { Service, Activity as ActivityType } from "@shared/schema";
import Sidebar from "@/components/dashboard/sidebar";
import Header from "@/components/dashboard/header";

// Mock performance data for charts
const performanceData = [
  { time: '00:00', cpu: 45, memory: 62, responseTime: 120 },
  { time: '04:00', cpu: 52, memory: 68, responseTime: 135 },
  { time: '08:00', cpu: 78, memory: 75, responseTime: 180 },
  { time: '12:00', cpu: 85, memory: 82, responseTime: 220 },
  { time: '16:00', cpu: 72, memory: 78, responseTime: 165 },
  { time: '20:00', cpu: 58, memory: 70, responseTime: 145 },
  { time: '24:00', cpu: 48, memory: 64, responseTime: 125 },
];

const deploymentFrequency = [
  { week: 'Week 1', deployments: 12, successful: 11, failed: 1 },
  { week: 'Week 2', deployments: 15, successful: 14, failed: 1 },
  { week: 'Week 3', deployments: 18, successful: 16, failed: 2 },
  { week: 'Week 4', deployments: 14, successful: 13, failed: 1 },
];

const serviceMetrics = [
  { name: 'API Gateway', uptime: 99.9, avgResponse: 45, requests: 15420 },
  { name: 'User Service', uptime: 99.8, avgResponse: 32, requests: 8930 },
  { name: 'Product Service', uptime: 99.7, avgResponse: 28, requests: 12350 },
  { name: 'Order Service', uptime: 98.5, avgResponse: 156, requests: 5670 },
  { name: 'Frontend', uptime: 99.9, avgResponse: 12, requests: 25600 },
  { name: 'PostgreSQL', uptime: 99.9, avgResponse: 8, requests: 18900 },
];

function MetricCard({ title, value, change, icon: Icon, color }: {
  title: string;
  value: string;
  change: string;
  icon: any;
  color: string;
}) {
  const isPositive = change.startsWith('+');
  
  return (
    <Card className="devops-card">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-gray-400 text-sm">{title}</p>
            <p className="text-2xl font-bold text-gray-100">{value}</p>
            <p className={`text-sm ${isPositive ? 'text-green-500' : 'text-red-500'}`}>
              {change} from last week
            </p>
          </div>
          <div className={`w-12 h-12 rounded-lg flex items-center justify-center`} style={{ backgroundColor: color + '20' }}>
            <Icon className="w-6 h-6" style={{ color }} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function ServiceMetricsTable() {
  return (
    <Card className="devops-card">
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-gray-100">Service Metrics</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-700">
                <th className="text-left py-3 px-4 text-gray-300">Service</th>
                <th className="text-left py-3 px-4 text-gray-300">Uptime</th>
                <th className="text-left py-3 px-4 text-gray-300">Avg Response</th>
                <th className="text-left py-3 px-4 text-gray-300">Requests/day</th>
                <th className="text-left py-3 px-4 text-gray-300">Status</th>
              </tr>
            </thead>
            <tbody>
              {serviceMetrics.map((service) => (
                <tr key={service.name} className="border-b border-gray-800 hover:bg-gray-800/30">
                  <td className="py-3 px-4 text-gray-200 font-medium">{service.name}</td>
                  <td className="py-3 px-4">
                    <span className={`font-semibold ${
                      service.uptime >= 99.5 ? 'text-green-500' : 
                      service.uptime >= 99.0 ? 'text-yellow-500' : 'text-red-500'
                    }`}>
                      {service.uptime}%
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`${
                      service.avgResponse < 50 ? 'text-green-500' :
                      service.avgResponse < 100 ? 'text-yellow-500' : 'text-red-500'
                    }`}>
                      {service.avgResponse}ms
                    </span>
                  </td>
                  <td className="py-3 px-4 text-gray-300">
                    {service.requests.toLocaleString()}
                  </td>
                  <td className="py-3 px-4">
                    <Badge className={
                      service.uptime >= 99.5 ? 'status-healthy' : 
                      service.uptime >= 99.0 ? 'status-warning' : 'status-error'
                    }>
                      {service.uptime >= 99.5 ? 'Healthy' : 
                       service.uptime >= 99.0 ? 'Warning' : 'Critical'}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}

function AlertsPanel() {
  const alerts = [
    {
      id: 1,
      title: "High Response Time",
      description: "Order Service response time above 150ms threshold",
      severity: "warning",
      time: "5 minutes ago",
    },
    {
      id: 2,
      title: "CPU Usage Spike",
      description: "API Gateway CPU usage reached 85%",
      severity: "info",
      time: "1 hour ago",
    },
    {
      id: 3,
      title: "Deployment Success",
      description: "SmartOutlet v1.2.3 deployed successfully",
      severity: "success",
      time: "2 hours ago",
    },
  ];

  return (
    <Card className="devops-card">
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-gray-100">Recent Alerts</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {alerts.map((alert) => (
            <div key={alert.id} className="flex items-start space-x-3 p-3 rounded-lg hover:bg-gray-800/30">
              <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${
                alert.severity === 'warning' ? 'bg-yellow-500' :
                alert.severity === 'info' ? 'bg-blue-500' :
                alert.severity === 'success' ? 'bg-green-500' : 'bg-red-500'
              }`} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-200">{alert.title}</p>
                <p className="text-sm text-gray-400">{alert.description}</p>
                <p className="text-xs text-gray-500 mt-1">{alert.time}</p>
              </div>
              <Badge className={
                alert.severity === 'warning' ? 'status-warning' :
                alert.severity === 'info' ? 'status-info' :
                alert.severity === 'success' ? 'status-healthy' : 'status-error'
              }>
                {alert.severity}
              </Badge>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export default function MonitoringPage() {
  useEffect(() => {
    document.title = "Monitoring - SmartOutlet DevOps Dashboard";
  }, []);

  const { data: services } = useQuery<Service[]>({
    queryKey: ["/api/services"],
    refetchInterval: 10000,
  });

  const { data: activities } = useQuery<ActivityType[]>({
    queryKey: ["/api/activities"],
    refetchInterval: 10000,
  });

  return (
    <div className="flex h-screen overflow-hidden" style={{ backgroundColor: 'hsl(240 6% 9%)', color: 'hsl(0 0% 98%)' }}>
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        
        <main className="flex-1 overflow-auto p-6">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-gray-100">System Monitoring</h1>
            <p className="text-gray-400 mt-1">Real-time performance metrics and system health</p>
          </div>

          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <MetricCard
              title="System Uptime"
              value="99.9%"
              change="+0.1%"
              icon={Activity}
              color="#10b981"
            />
            <MetricCard
              title="Avg Response Time"
              value="145ms"
              change="-15ms"
              icon={Zap}
              color="#3b82f6"
            />
            <MetricCard
              title="Active Services"
              value={`${services?.filter(s => s.status === 'healthy').length || 5}/${services?.length || 6}`}
              change="+0"
              icon={Server}
              color="#8b5cf6"
            />
            <MetricCard
              title="Failed Deployments"
              value="2"
              change="+1"
              icon={AlertTriangle}
              color="#ef4444"
            />
          </div>

          {/* Performance Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <Card className="devops-card">
              <CardHeader>
                <CardTitle className="text-lg font-semibold text-gray-100">System Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={performanceData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis dataKey="time" stroke="#9ca3af" />
                    <YAxis stroke="#9ca3af" />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: '#1f2937', 
                        border: '1px solid #374151',
                        borderRadius: '8px',
                        color: '#f3f4f6'
                      }} 
                    />
                    <Legend />
                    <Area 
                      type="monotone" 
                      dataKey="cpu" 
                      stackId="1" 
                      stroke="#ef4444" 
                      fill="#ef4444" 
                      fillOpacity={0.3}
                      name="CPU %"
                    />
                    <Area 
                      type="monotone" 
                      dataKey="memory" 
                      stackId="2" 
                      stroke="#3b82f6" 
                      fill="#3b82f6" 
                      fillOpacity={0.3}
                      name="Memory %"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="devops-card">
              <CardHeader>
                <CardTitle className="text-lg font-semibold text-gray-100">Response Time Trend</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={performanceData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis dataKey="time" stroke="#9ca3af" />
                    <YAxis stroke="#9ca3af" />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: '#1f2937', 
                        border: '1px solid #374151',
                        borderRadius: '8px',
                        color: '#f3f4f6'
                      }} 
                    />
                    <Legend />
                    <Line 
                      type="monotone" 
                      dataKey="responseTime" 
                      stroke="#10b981" 
                      strokeWidth={2}
                      name="Response Time (ms)"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Deployment Frequency */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            <div className="lg:col-span-2">
              <Card className="devops-card">
                <CardHeader>
                  <CardTitle className="text-lg font-semibold text-gray-100">Deployment Frequency</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={deploymentFrequency}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                      <XAxis dataKey="week" stroke="#9ca3af" />
                      <YAxis stroke="#9ca3af" />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: '#1f2937', 
                          border: '1px solid #374151',
                          borderRadius: '8px',
                          color: '#f3f4f6'
                        }} 
                      />
                      <Legend />
                      <Bar dataKey="successful" stackId="a" fill="#10b981" name="Successful" />
                      <Bar dataKey="failed" stackId="a" fill="#ef4444" name="Failed" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
            <AlertsPanel />
          </div>

          {/* Service Metrics Table */}
          <ServiceMetricsTable />
        </main>
      </div>
    </div>
  );
}