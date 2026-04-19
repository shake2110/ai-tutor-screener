# AI Tutor Screener

A comprehensive MERN stack application for AI tutor screening with video interviews, automated evaluation, and admin dashboard.

## Project Structure

```
ai-tutor-screener/
├── client/                 # React + Vite frontend (Candidate Interface)
├── server/                 # Node.js + Express backend (API & Database)
├── admin-panel/           # React + Vite admin dashboard
├── .gitignore            # Git ignore rules
└── README.md
```

## Quick Start

### Prerequisites
- Node.js 16+
- MongoDB (local or Atlas)
- npm or yarn

### 1. Clone Repository
```bash
git clone https://github.com/YOUR_USERNAME/ai-tutor-screener.git
cd ai-tutor-screener
```

### 2. Install Dependencies
```bash
# Install all dependencies
npm run install:all

# Or install manually:
npm install          # Root dependencies
cd client && npm install && cd ..
cd server && npm install && cd ..
cd admin-panel && npm install && cd ..
```

### 3. Environment Setup
Create `.env` files in each directory using the provided `.env.example` files:

**server/.env:**
```env
PORT=5001
MONGODB_URI=your_mongodb_uri
OPENROUTER_API_KEY=your_api_key
```

**client/.env:**
```env
VITE_API_URL=http://localhost:5001/api
```

**admin-panel/.env:**
```env
VITE_API_URL=http://localhost:5001/api
```

### 4. Run Applications

**Terminal 1 - Backend:**
```bash
cd server
npm run dev
```
Server runs on `http://localhost:5001`

**Terminal 2 - Client (Candidate Interface):**
```bash
cd client
npm run dev
```
Client runs on `http://localhost:5174`

**Terminal 3 - Admin Panel:**
```bash
cd admin-panel
npm run dev
```
Admin panel runs on `http://localhost:5176`

## Features

- ✅ **Candidate Registration** - Email collection and basic info
- ✅ **Video Interview Recording** - Browser-based video capture
- ✅ **AI-Powered Evaluation** - Automated scoring and feedback
- ✅ **Interview Summary** - Generated reports with key insights
- ✅ **Admin Dashboard** - Review and manage all interviews
- ✅ **PDF Reports** - Download professional interview reports
- ✅ **MongoDB Integration** - Persistent data storage
- ✅ **Responsive Design** - Works on desktop and mobile

## Available Scripts

### Root Level
- `npm run install:all` - Install dependencies for all projects
- `npm run dev:all` - Start all development servers
- `npm run build:all` - Build all projects for production

### Client
- `npm run dev` - Start Vite development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

### Server
- `npm run dev` - Start server with nodemon
- `npm start` - Start server in production mode

### Admin Panel
- `npm run dev` - Start Vite development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

## API Endpoints

### Interviews
- `POST /api/interviews` - Create new interview
- `GET /api/interviews` - Get all interviews
- `GET /api/interviews/:id` - Get specific interview
- `PUT /api/interviews/:id` - Update interview

### Video Upload
- `POST /api/upload/video` - Upload interview video

### Health Check
- `GET /api/health` - Server health status

## Technology Stack

### Frontend (Client & Admin)
- React 18 with Hooks
- Vite for fast development
- Axios for API calls
- CSS for styling
- MediaRecorder API for video

### Backend
- Node.js with Express
- MongoDB with Mongoose
- Multer for file uploads
- CORS enabled
- dotenv for configuration

### AI Integration
- OpenRouter API for AI evaluation
- Automated scoring algorithms
- Natural language processing

## Development Guidelines

1. **Environment Variables** - Never commit `.env` files
2. **Video Storage** - Videos are stored in `server/uploads/`
3. **Database** - Uses MongoDB for data persistence
4. **API URLs** - Configure via environment variables
5. **Ports** - Backend: 5001, Client: 5174, Admin: 5176

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Environment Variables

### Server (.env)
```
PORT=3000
NODE_ENV=development
```

Copy `.env.example` in the server directory and customize as needed.

## Contributing

1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Submit a pull request

## License

MIT
