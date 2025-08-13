import { useEffect } from "react";
import Sidebar from "@/components/dashboard/sidebar";
import Header from "@/components/dashboard/header";
import StatusOverview from "@/components/dashboard/status-overview";
import PipelineVisualization from "@/components/dashboard/pipeline-visualization";
import ServiceStatus from "@/components/dashboard/service-status";
import RecentActivity from "@/components/dashboard/recent-activity";
import EnvironmentVariables from "@/components/dashboard/environment-variables";
import QuickActions from "@/components/dashboard/quick-actions";
import BuildLogs from "@/components/dashboard/build-logs";

export default function Dashboard() {
  useEffect(() => {
    document.title = "SmartOutlet DevOps Dashboard - Monitor and Manage Deployments";
  }, []);

  return (
    <div className="flex h-screen overflow-hidden" style={{ backgroundColor: 'hsl(240 6% 9%)', color: 'hsl(0 0% 98%)' }}>
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        
        <main className="flex-1 overflow-auto p-6">
          <StatusOverview />
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <PipelineVisualization />
            <ServiceStatus />
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-8">
            <div className="lg:col-span-2">
              <RecentActivity />
            </div>
            <EnvironmentVariables />
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
            <QuickActions />
            <BuildLogs />
          </div>
        </main>
      </div>
    </div>
  );
}
