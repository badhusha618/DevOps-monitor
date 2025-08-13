import { Link, useLocation } from "wouter";
import { 
  Settings, 
  Activity, 
  GitBranch, 
  Server, 
  FileText, 
  BarChart3,
  User
} from "lucide-react";

const navigationItems = [
  { path: "/", icon: Activity, label: "Dashboard" },
  { path: "/pipelines", icon: GitBranch, label: "Pipelines" },
  { path: "/services", icon: Server, label: "Services" },
  { path: "/configuration", icon: Settings, label: "Configuration" },
  { path: "/logs", icon: FileText, label: "Logs" },
  { path: "/monitoring", icon: BarChart3, label: "Monitoring" },
];

export default function Sidebar() {
  const [location] = useLocation();

  return (
    <div className="w-64 devops-card border-r border-gray-700 flex flex-col">
      <div className="p-6 border-b border-gray-700">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: 'hsl(207 90% 61%)' }}>
            <Settings className="text-white w-4 h-4" />
          </div>
          <div>
            <h1 className="text-lg font-semibold" style={{ color: 'hsl(0 0% 98%)' }}>SmartOutlet</h1>
            <p className="text-sm" style={{ color: 'hsl(240 4% 46%)' }}>DevOps Dashboard</p>
          </div>
        </div>
      </div>
      
      <nav className="flex-1 p-4 space-y-2">
        {navigationItems.map((item) => {
          const Icon = item.icon;
          const isActive = location === item.path;
          
          return (
            <Link
              key={item.path}
              href={item.path}
              data-testid={`nav-${item.label.toLowerCase()}`}
            >
              <div
                className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
                  isActive
                    ? "text-blue-400"
                    : "text-gray-400 hover:bg-gray-700 hover:text-gray-200"
                }`}
                style={isActive ? { backgroundColor: 'hsl(207 90% 61% / 0.2)' } : {}}
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </div>
            </Link>
          );
        })}
      </nav>
      
      <div className="p-4 border-t border-gray-700">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-gray-600 rounded-full flex items-center justify-center">
            <User className="w-4 h-4" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-gray-200">DevOps Engineer</p>
            <p className="text-xs text-gray-400">Admin</p>
          </div>
        </div>
      </div>
    </div>
  );
}
