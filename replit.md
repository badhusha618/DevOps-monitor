# SmartOutlet DevOps Dashboard

## Overview

This is a full-stack DevOps automation dashboard for the SmartOutlet POS system. It provides monitoring and management capabilities for deployment pipelines, service health, environment variables, and build logs. The application consists of a React frontend with a modern UI using shadcn/ui components and an Express.js backend that manages deployment data and provides real-time monitoring capabilities.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript, using Vite as the build tool
- **UI Library**: shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with a custom DevOps-themed dark mode design
- **State Management**: TanStack React Query for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **API Design**: RESTful API structure with modular route handlers
- **Data Layer**: In-memory storage implementation with interface for future database integration
- **Real-time Features**: Built-in logging and monitoring capabilities
- **Development Setup**: Vite middleware integration for seamless development experience

### Data Storage Strategy
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Connection**: Neon Database serverless PostgreSQL instance
- **Schema Design**: Comprehensive schema covering pipelines, services, deployments, environment variables, activities, and build logs
- **Migrations**: Drizzle Kit for database migrations and schema management

### Authentication & Security
- **Session Management**: Prepared for PostgreSQL session storage with connect-pg-simple
- **Environment Variables**: Secure handling of sensitive configuration data
- **API Security**: CORS and request validation patterns established

### Development Workflow
- **Build System**: ESBuild for production backend bundling, Vite for frontend
- **Type Safety**: Shared TypeScript schemas between frontend and backend
- **Development Server**: Hot reload with Vite middleware integration
- **Code Quality**: Consistent TypeScript configuration across the entire monorepo

## External Dependencies

### Core Dependencies
- **@tanstack/react-query**: Server state management and caching
- **@radix-ui/***: Comprehensive set of accessible UI primitives
- **drizzle-orm** & **drizzle-kit**: Type-safe ORM and database toolkit
- **@neondatabase/serverless**: PostgreSQL serverless driver for Neon
- **react-hook-form**: Performant form handling with minimal re-renders
- **zod**: Runtime type validation and schema definition

### UI & Styling
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Type-safe variant management for components
- **lucide-react**: Modern icon library
- **wouter**: Minimalist routing library

### Development Tools
- **vite**: Fast build tool and development server
- **esbuild**: Fast JavaScript bundler for production builds
- **tsx**: TypeScript execution environment for development
- **@replit/vite-plugin-runtime-error-modal**: Development error handling

### Database & Session Management
- **connect-pg-simple**: PostgreSQL session store for Express sessions
- **drizzle-zod**: Integration between Drizzle and Zod for validation

The architecture prioritizes type safety, developer experience, and scalability while maintaining a clean separation between frontend and backend concerns through shared TypeScript interfaces and schemas.