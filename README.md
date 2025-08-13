
# SmartOutlet DevOps Dashboard

A comprehensive full-stack DevOps automation dashboard for the SmartOutlet POS system, providing real-time monitoring and management capabilities for deployment pipelines, service health, environment variables, and build logs.

## 🚀 Features

### Dashboard Overview
- **Real-time Pipeline Status**: Monitor active deployment pipelines with live progress tracking
- **Service Health Monitoring**: Track the health status of all microservices with response time metrics
- **Environment Management**: Secure handling of environment variables across different deployment stages
- **Build Log Streaming**: Real-time build logs with filtering and search capabilities
- **Activity Feed**: Comprehensive activity tracking for deployments, commits, alerts, and security scans

### Key Components
- **Pipeline Visualization**: Interactive pipeline stages with progress indicators and duration tracking
- **Service Status Cards**: Visual health indicators for all services including API Gateway, microservices, and databases
- **Quick Actions Panel**: One-click deployment, rollback, and service restart capabilities
- **Environment Variable Manager**: Secure storage and management of configuration variables
- **Real-time Notifications**: Instant alerts for deployment status changes and service health issues

## 🛠 Technology Stack

### Frontend
- **React 18** with TypeScript for type-safe development
- **Vite** as the build tool for fast development and optimized builds
- **shadcn/ui** components built on Radix UI primitives for accessibility
- **Tailwind CSS** for modern, responsive styling with dark mode support
- **TanStack React Query** for efficient server state management and caching
- **Wouter** for lightweight client-side routing
- **React Hook Form** with Zod validation for robust form handling

### Backend
- **Express.js** with TypeScript for the REST API
- **In-memory storage** with interface for easy database integration
- **RESTful API design** with modular route handlers
- **Real-time monitoring** capabilities with automatic health checks

### Development Tools
- **ESBuild** for fast production builds
- **TypeScript** for type safety across the entire stack
- **Shared schemas** between frontend and backend for consistency

## 📦 Installation & Setup

### Prerequisites
- Node.js 18+ 
- npm or yarn package manager

### Getting Started

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd smartoutlet-devops-dashboard
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Access the application**
   - Frontend: http://localhost:3000 (via Vite dev server)
   - Backend API: http://localhost:5000
   - The app will automatically open in your browser

## 📱 Application Screenshots & Interface

### Main Dashboard
The dashboard provides a comprehensive overview of your DevOps pipeline:

- **Header Section**: Navigation with quick access to all major sections
- **Status Overview Cards**: Real-time metrics showing active pipelines, service health, and recent deployments
- **Pipeline Visualization**: Interactive stage-by-stage pipeline progress with time tracking
- **Service Grid**: Health status cards for all microservices with response time monitoring
- **Activity Feed**: Chronological list of recent deployments, commits, and system alerts

### Pipeline Management
- **Stage Progress**: Visual indicators showing current pipeline stage with completion percentages
- **Build Logs**: Real-time streaming logs with syntax highlighting and filtering options
- **Action Controls**: Quick deploy, rollback, and stage management buttons

### Service Monitoring
- **Health Status**: Color-coded indicators (Green: Healthy, Yellow: Warning, Red: Critical)
- **Response Time Metrics**: Real-time performance monitoring for each service
- **Service Actions**: Individual service restart and configuration options

### Environment Configuration
- **Variable Management**: Secure storage of environment variables with visibility controls
- **Environment Switching**: Easy switching between development, staging, and production environments
- **Secret Masking**: Automatic masking of sensitive configuration values

## 🔧 Configuration

### Environment Variables
The application supports multiple environments with secure variable management:

- **Production**: Live deployment configuration
- **Staging**: Pre-production testing environment
- **Development**: Local development settings

### Service Configuration
Default services monitored include:
- API Gateway (Port 8080)
- User Service (Port 8081)
- Product Service (Port 8082)
- Order Service (Port 8083)
- Frontend React App (Port 3000)
- PostgreSQL Database (Port 5432)

## 🚀 Deployment

### Development
```bash
npm run dev
```

### Production Build
```bash
npm run build
npm start
```

### Replit Deployment
This project is optimized for deployment on Replit:
1. Fork this Repl or import the repository
2. Click the "Run" button to start the development server
3. Use Replit's deployment features to publish your app

## 📝 API Endpoints

### Pipelines
- `GET /api/pipelines` - Get all pipelines
- `GET /api/pipelines/:id` - Get specific pipeline
- `GET /api/pipelines/:id/stages` - Get pipeline stages
- `GET /api/pipelines/:id/logs` - Get build logs

### Services
- `GET /api/services` - Get all services
- `POST /api/services/:id/restart` - Restart a service

### Environment Variables
- `GET /api/environment/:env` - Get environment variables
- `POST /api/environment` - Create environment variable
- `PUT /api/environment/:id` - Update environment variable
- `DELETE /api/environment/:id` - Delete environment variable

### Actions
- `POST /api/actions/deploy` - Trigger deployment
- `POST /api/actions/rollback` - Rollback deployment

## 🔒 Security Features

- **Environment Variable Encryption**: Sensitive values are masked in the UI
- **Type-safe API**: Full TypeScript coverage prevents runtime errors
- **Input Validation**: Zod schemas ensure data integrity
- **Secure Headers**: Express security middleware for production deployments

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 Project Structure

```
├── client/                 # React frontend application
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/         # Application pages/routes
│   │   ├── hooks/         # Custom React hooks
│   │   └── lib/           # Utility functions and configurations
├── server/                # Express.js backend
│   ├── index.ts          # Server entry point
│   ├── routes.ts         # API route definitions
│   └── storage.ts        # Data storage layer
├── shared/               # Shared TypeScript schemas
└── README.md            # This file
```

## 🎯 Roadmap

- [ ] Real-time WebSocket notifications
- [ ] Database integration (PostgreSQL with Drizzle ORM)
- [ ] User authentication and authorization
- [ ] Advanced pipeline configuration
- [ ] Metrics and analytics dashboard
- [ ] Integration with external CI/CD tools
- [ ] Mobile responsive improvements
- [ ] Performance optimization and caching

## 📞 Support

For support and questions:
- Create an issue in the repository
- Check the documentation in the `/docs` folder (coming soon)
- Review the code comments for implementation details

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

**Built with ❤️ using modern web technologies for efficient DevOps automation**
