# AI Tutor Screener Server

Node.js + Express backend API for the AI Tutor Screener application.

## Installation

```bash
cd server
npm install
```

## Development

```bash
npm run dev
```

The server will start on `http://localhost:3000`

## Production

```bash
npm start
```

## API Endpoints

### Health Check
- `GET /health` - Server health status

### Screening
- `GET /api/status` - Get service status
- `POST /api/screen` - Screen a candidate
- `GET /api/results/:id` - Get screening results

## Environment Variables

Copy `.env.example` to `.env` and configure:

```
PORT=3000
NODE_ENV=development
```

## Technologies

- Express.js - Web framework
- CORS - Cross-origin resource sharing
- dotenv - Environment variables management
