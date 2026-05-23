# Meetify Frontend

A modern, production-grade frontend application for the Meetify video conferencing platform built with React, TypeScript, and Tailwind CSS.

## 🚀 Features

- **Modern Tech Stack**: React 19, TypeScript, Vite, Tailwind CSS
- **Real-time Communication**: Socket.IO integration for live meetings
- **Authentication**: JWT-based auth with Google OAuth support
- **Video Conferencing**: WebRTC-powered video/audio meetings
- **Responsive Design**: Mobile-first design with Tailwind CSS
- **State Management**: Zustand for efficient state management
- **Form Handling**: React Hook Form with validation
- **API Integration**: Axios with React Query for data fetching
- **Toast Notifications**: React Hot Toast for user feedback
- **Type Safety**: Full TypeScript implementation

## 🛠️ Tech Stack

### Core Framework
- **React 19** - UI framework with hooks and concurrent features
- **TypeScript** - Type safety and better development experience
- **Vite** - Fast build tool and development server

### Styling & UI
- **Tailwind CSS** - Utility-first CSS framework
- **Lucide React** - Beautiful icon library
- **Headless UI** - Accessible UI components

### State & Data Management
- **Zustand** - Lightweight state management
- **React Query** - Server state management and caching
- **React Hook Form** - Form handling with validation

### Communication
- **Socket.IO Client** - Real-time WebSocket communication
- **Axios** - HTTP client with interceptors

### Development Tools
- **ESLint** - Code linting and formatting
- **PostCSS** - CSS processing
- **Autoprefixer** - CSS vendor prefixes

## 📁 Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── ui/             # Base UI components (Button, Input, Card)
│   ├── layout/         # Layout components (Header)
│   ├── forms/          # Form components
│   └── meeting/        # Meeting-specific components
├── pages/              # Page components
│   ├── LoginPage.tsx
│   ├── RegisterPage.tsx
│   ├── DashboardPage.tsx
│   ├── MeetingsPage.tsx
│   ├── JoinMeetingPage.tsx
│   └── MeetingRoomPage.tsx
├── services/           # API and external services
│   ├── api.ts         # Axios configuration
│   ├── authService.ts  # Authentication API
│   ├── meetingService.ts # Meeting API
│   └── socketService.ts # WebSocket service
├── store/              # State management
│   ├── authStore.ts   # Authentication state
│   └── meetingStore.ts # Meeting state
├── types/              # TypeScript type definitions
│   └── index.ts
├── utils/              # Utility functions
│   └── cn.ts          # Tailwind class utility
├── hooks/              # Custom React hooks
├── App.tsx            # Main App component
├── main.tsx           # Application entry point
└── index.css          # Global styles
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Backend API server running

### Installation

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Update `.env` with your configuration:
   ```bash
   VITE_API_URL=http://localhost:4000
   VITE_CLIENT_URL=http://localhost:3000
   VITE_SOCKET_URL=http://localhost:4000
   VITE_GOOGLE_CLIENT_ID=your_google_client_id_here
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to `http://localhost:3000`

### Environment Variables

See [ENV_DOCUMENTATION.md](./ENV_DOCUMENTATION.md) for detailed configuration instructions.

## 📱 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run type-check` - Run TypeScript type checking

## 🎯 Core Features

### Authentication
- Email/password authentication
- Google OAuth integration
- JWT token management
- Protected routes
- Automatic token refresh

### Meeting Management
- Create scheduled meetings
- Join meetings with code
- Real-time participant management
- Meeting recording
- Screen sharing
- In-meeting chat

### User Interface
- Responsive dashboard
- Meeting history
- Real-time updates
- Toast notifications
- Loading states
- Error handling

## 🔧 Configuration

### Development
```bash
# Development URLs
VITE_API_URL=http://localhost:4000
VITE_CLIENT_URL=http://localhost:3000
VITE_SOCKET_URL=http://localhost:4000
```

### Production
```bash
# Production URLs
VITE_API_URL=https://api.meetify.com
VITE_CLIENT_URL=https://meetify.com
VITE_SOCKET_URL=https://api.meetify.com
```

## 🚀 Deployment

### Build for Production
```bash
npm run build
```

### Deploy to Vercel
```bash
npm install -g vercel
vercel --prod
```

### Deploy to Netlify
1. Connect your repository
2. Set environment variables
3. Deploy automatically on push

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📝 API Integration

The frontend integrates with the following backend APIs:

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `GET /api/auth/me` - Get current user
- `GET /api/auth/logout` - User logout

### Meetings
- `GET /api/meetings` - Get user meetings
- `POST /api/meetings/create` - Create meeting
- `POST /api/meetings/join/:code` - Join meeting
- `GET /api/meetings/:id` - Get meeting details

### Real-time Events
- `user:joined` - User joined meeting
- `user:left` - User left meeting
- `message:new` - New chat message
- `meeting:started` - Meeting started

## 🔒 Security Features

- JWT token authentication
- Automatic token refresh
- CORS protection
- Input validation
- XSS protection
- Secure cookie handling

## 🎨 Design System

### Colors
- Primary: Blue (#3b82f6)
- Secondary: Gray (#6b7280)
- Success: Green (#10b981)
- Warning: Yellow (#f59e0b)
- Error: Red (#ef4444)

### Typography
- Font: Inter
- Weights: 300, 400, 500, 600, 700
- Responsive scaling

### Components
- Consistent spacing (4px base unit)
- Rounded corners (8px default)
- Shadow system
- Hover states

## 📊 Performance

- Code splitting with React.lazy
- Image optimization
- Bundle size optimization
- Lazy loading
- Caching strategies

## 🐛 Troubleshooting

### Common Issues

1. **CORS Errors**
   - Check `VITE_CLIENT_URL` matches backend CORS
   - Ensure backend allows frontend origin

2. **Authentication Issues**
   - Verify JWT secrets match backend
   - Check token expiration

3. **Socket Connection Issues**
   - Verify `VITE_SOCKET_URL` is correct
   - Check backend Socket.IO configuration

4. **Build Errors**
   - Run `npm run type-check`
   - Check for missing dependencies

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
1. Check the documentation
2. Review the troubleshooting section
3. Create an issue in the repository
