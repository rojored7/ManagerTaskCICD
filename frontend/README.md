# Task Manager Frontend - Wave 1b Foundation Setup

## Overview

This is the React frontend application for the Task Manager MVP, built with modern web technologies following Clean Architecture principles.

## Tech Stack

- **React 18** with TypeScript
- **Vite** for fast development and optimized builds
- **Tailwind CSS** for styling with custom design system
- **React Router v6** for navigation
- **Axios** with interceptors for API communication
- **React Hook Form + Zod** for form management and validation
- **Zustand** for state management
- **React Query** for server state management

## Project Structure

```
frontend/
├── src/
│   ├── components/           # Reusable UI components
│   │   ├── ui/              # Base design system components
│   │   ├── forms/           # Form components
│   │   └── layouts/         # Layout components
│   │
│   ├── pages/               # Route pages
│   │   ├── auth/           # Authentication pages (Login, Register, etc.)
│   │   └── dashboard/      # Protected dashboard pages
│   │
│   ├── hooks/              # Custom React hooks
│   ├── contexts/           # React contexts (AuthContext)
│   ├── services/           # API services and external integrations
│   ├── types/              # TypeScript type definitions
│   ├── utils/              # Utility functions
│   ├── config/             # Configuration files (runtime, env)
│   └── styles/             # Global styles
│
├── public/                 # Static assets
├── .env                    # Environment variables (local)
├── .env.example            # Environment template
├── vite.config.ts          # Vite configuration
├── tailwind.config.js      # Tailwind CSS configuration
├── tsconfig.json           # TypeScript configuration
└── package.json            # Dependencies and scripts
```

## Available Scripts

```bash
# Start development server on port 3010
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run type checking
npm run type-check

# Run linting
npm run lint

# Format code with Prettier
npm run format

# Run tests
npm run test

# Run tests with UI
npm run test:ui

# Run tests with coverage
npm run test:coverage
```

## Environment Configuration

The application uses environment variables for configuration. Copy `.env.example` to `.env` and update the values:

```bash
cp .env.example .env
```

### Required Environment Variables

- `VITE_API_URL` - Backend API URL (default: http://localhost:8010/api)
- `VITE_WS_URL` - WebSocket URL (default: ws://localhost:8010)
- `VITE_APP_NAME` - Application name
- `VITE_APP_VERSION` - Application version

## Port Configuration

The frontend is configured to run on port **3010** as defined in the infrastructure configuration. This port is centrally managed in `.project-orchestration/runtime-infrastructure.json`.

## API Integration

The application includes a centralized API service with:

- **Automatic token attachment** to requests
- **Token refresh logic** for expired tokens
- **Request/response interceptors** for error handling
- **Centralized error messages**
- **Loading states management**

API configuration is located in `src/services/api.ts`.

## Routing

The application uses React Router v6 with:

- **Public routes**: Landing, Login, Register, Email Verification, Password Reset
- **Protected routes**: Dashboard and authenticated pages
- **Route guards**: Automatic redirect to login for unauthenticated users
- **404 handling**: Custom not found page

## Authentication

Authentication is managed through:

- **AuthContext**: Global authentication state
- **JWT tokens**: Access and refresh token management
- **Protected routes**: Automatic authentication checks
- **Persistent sessions**: Token storage in localStorage
- **Auto-refresh**: Token refresh before expiration

## Design System

The application uses Tailwind CSS with a custom design system including:

### Color Palette
- **Primary**: Blue shades for main actions
- **Secondary**: Purple shades for secondary actions
- **Danger**: Red shades for destructive actions
- **Success**: Green shades for success states
- **Warning**: Yellow shades for warnings

### Components
- Button variants (primary, secondary, danger)
- Form inputs with error states
- Cards and containers
- Loading spinners and skeletons
- Toast notifications

## TypeScript Configuration

The project uses strict TypeScript configuration with:

- **Strict mode** enabled
- **Path aliases** for clean imports (@components, @pages, etc.)
- **No implicit any** types
- **Null checks** enabled

## Code Quality

The project includes:

- **ESLint** for code quality
- **Prettier** for code formatting
- **TypeScript** strict mode for type safety
- **Vitest** for testing

## Running the Application

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Open your browser and navigate to:
```
http://localhost:3010
```

## Building for Production

1. Create production build:
```bash
npm run build
```

2. Preview the production build:
```bash
npm run preview
```

## Integration with Backend

The frontend is configured to proxy API requests to the backend running on port 8010. This is configured in `vite.config.ts`:

```typescript
proxy: {
  '/api': {
    target: 'http://localhost:8010',
    changeOrigin: true
  }
}
```

## Docker Support

The frontend includes a Dockerfile for containerization. It can be run as part of the docker-compose setup defined in the project root.

## Next Steps

After Wave 1b completion, the next phases will include:

- **Wave 2**: Design System Components (Button, Input, Card components)
- **Wave 3**: Authentication Pages Implementation
- **Wave 4**: Form Validation and Error Handling
- **Wave 5**: Testing and Polish

## Troubleshooting

### Port Already in Use
If port 3010 is already in use, check the `.project-orchestration/runtime-infrastructure.json` for the configured port.

### API Connection Issues
Ensure the backend is running on port 8010. Check the console for CORS or connection errors.

### TypeScript Errors
Run `npm run type-check` to identify TypeScript issues.

### Build Failures
Clear the cache and reinstall dependencies:
```bash
rm -rf node_modules package-lock.json
npm install
```

## Documentation

- [React Documentation](https://react.dev/)
- [Vite Documentation](https://vitejs.dev/)
- [Tailwind CSS Documentation](https://tailwindcss.com/)
- [React Router Documentation](https://reactrouter.com/)
- [TypeScript Documentation](https://www.typescriptlang.org/)

---

**Sprint 1 - Wave 1b Implementation**
*Task Manager MVP - Frontend Foundation*
