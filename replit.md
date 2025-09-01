# Overview

Berry p-AI Laboratory System is a smart apparatus management and detection system built for educational laboratories. The system uses YOLO (You Only Look Once) computer vision technology to automatically detect laboratory equipment through a camera feed, while providing a comprehensive web interface for managing student records, borrowing transactions, and detection logs. The application is designed to run on Raspberry Pi hardware with camera integration for real-time apparatus detection.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query for server state management and caching
- **UI Framework**: Radix UI components with shadcn/ui styling system
- **Styling**: Tailwind CSS with CSS variables for theming
- **Build Tool**: Vite for fast development and optimized production builds

## Backend Architecture
- **Runtime**: Node.js with Express.js REST API
- **Language**: TypeScript with ES modules
- **Database ORM**: Drizzle ORM for type-safe database operations
- **Database**: PostgreSQL (configured for Neon Database serverless)
- **Session Management**: Express sessions with PostgreSQL storage
- **File Processing**: ExcelJS for spreadsheet export functionality

## Data Storage Solutions
- **Primary Database**: PostgreSQL with three main tables:
  - `students`: Student records with LRN, name, borrowing status, and timestamps
  - `detection_logs`: YOLO detection results with apparatus type, confidence levels, and image data
  - `transactions`: Borrowing/returning transaction history linking students to apparatus
- **Schema Management**: Drizzle Kit for database migrations and schema evolution
- **Validation**: Zod schemas for runtime type validation integrated with Drizzle

## Computer Vision Integration
- **Detection Engine**: YOLO v8 model for real-time apparatus recognition
- **Supported Apparatus**: Microscopes, test tubes, beakers, flasks, thermometers, pipettes, petri dishes, graduated cylinders, bunsen burners, and voltmeters
- **Image Processing**: Python script (`yolo-detection.py`) handles camera input and returns detection results
- **Hardware Interface**: Raspberry Pi camera integration with configurable confidence thresholds

## Authentication and Authorization
- **Session-based Authentication**: Uses express-session with PostgreSQL storage
- **No Complex Auth**: Simple session management without JWT or OAuth complexity
- **CSRF Protection**: Built into form handling and API requests

## API Architecture
- **REST Endpoints**:
  - `/api/students` - CRUD operations for student management
  - `/api/detection-logs` - Detection history and real-time results
  - `/api/transactions` - Borrowing/returning transaction records
  - `/api/detect` - Triggers YOLO detection with confidence parameters
  - `/api/export/*` - Excel export functionality for data analysis
  - `/api/stats` - System statistics and dashboard metrics

# External Dependencies

## Database Services
- **Neon Database**: Serverless PostgreSQL hosting with connection pooling
- **Connection Management**: `@neondatabase/serverless` for optimized serverless connections

## UI Component Libraries
- **Radix UI**: Comprehensive set of accessible, unstyled UI primitives
- **shadcn/ui**: Pre-built component system built on Radix UI with consistent styling
- **Lucide React**: Icon library for consistent iconography throughout the interface

## Development Tools
- **TypeScript**: Full type safety across frontend, backend, and shared code
- **Vite**: Fast development server with HMR and optimized production builds
- **Drizzle Kit**: Database schema management and migration tools
- **ESBuild**: Fast JavaScript bundling for server-side code

## Computer Vision Dependencies
- **Ultralytics YOLO**: Python library for object detection model inference
- **OpenCV**: Computer vision library for image processing and camera interface
- **NumPy**: Numerical computing for image data manipulation

## Data Export and Processing
- **ExcelJS**: Server-side Excel file generation for data exports
- **Date-fns**: Date manipulation and formatting utilities

## Replit Integration
- **Replit Vite Plugins**: Development environment integration with error overlays and cartographer
- **Development Banner**: Replit development environment detection and branding