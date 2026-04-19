# 🔧 Port Conflict Resolution Guide

## Problem Solved ✅

Your Node.js + Express backend now automatically **finds an available port** when the primary port is in use, eliminating `EADDRINUSE` errors during development.

---

## How It Works

### Auto-Incrementing Port Strategy

When you start the backend:

1. **Primary Port**: Tries `PORT` from `.env` (default: **5001**)
2. **Fallback**: If busy, automatically tries next ports in sequence
   - 5001 → 5002 → 5003 → 5004 → 5005
3. **Success**: Once an available port is found, server starts
4. **Failure**: After 5 attempts, shows helpful error messages

### Example Output

```
⚠️  Port 5001 is in use. Trying port 5002...
⚠️  Port 5002 is in use. Trying port 5003...
✅ Server running on http://localhost:5003
✅ API available at http://localhost:5003/api
✅ MongoDB Connected: cluster0.lha2inm.mongodb.net
```

---

## Configuration

### Backend (.env)
```env
PORT=5001                    # Starting port (auto-increments if busy)
NODE_ENV=development
OPENAI_API_KEY=sk-...
MONGODB_URI=mongodb+srv://...
```

### Frontend (.env)
```env
REACT_APP_API_URL=http://localhost:5001/api
```

> **⚠️ Important**: If backend auto-increments to a different port (e.g., 5003), you MUST update the frontend `.env` to match!

---

## Starting the Services

### Method 1: Sequential (Recommended for Development)

**Terminal 1 - Backend:**
```bash
cd server
npm run dev
# Note which port it's using (5001, 5002, 5003, etc.)
```

**Terminal 2 - Frontend:**
```bash
cd client
npm run dev
# Verify API URL in .env matches backend port
```

### Method 2: Automatic Port Detection (Future Enhancement)

The frontend could dynamically detect the backend port, but currently requires manual `.env` update.

---

## Manual Port Cleanup

### Option 1: Use PowerShell Script

```bash
./kill-port.ps1 5001
```

### Option 2: Manual Windows Commands

**Step 1: Find process on port**
```powershell
netstat -ano | findstr :5001
```

Output example:
```
TCP    0.0.0.0:5001    0.0.0.0:0    LISTENING    12345
```

**Step 2: Kill process**
```powershell
taskkill /PID 12345 /F
```

**Step 3: Verify port is free**
```powershell
netstat -ano | findstr :5001
# Should show no results
```

---

## Troubleshooting

### Issue: Backend starts on unexpected port

**Cause**: Another service is using the default port

**Solution**:
```bash
# Option A: Auto-increment will handle it - check output for actual port
# Option B: Manually set PORT in .env
PORT=5005
npm run dev
```

### Issue: Frontend can't connect to backend

**Cause**: `.env` files don't match

**Solution**:
1. Note which port backend is running on (e.g., 5003)
2. Update `client/.env`:
   ```env
   REACT_APP_API_URL=http://localhost:5003/api
   ```
3. Restart frontend: `npm run dev`

### Issue: Port 5001-5005 all busy

**Cause**: Multiple Node processes or other services using many ports

**Solution**:
```bash
# Kill all Node processes
Get-Process | Where-Object {$_.ProcessName -eq "node"} | Stop-Process -Force

# Or manually kill specific PIDs
netstat -ano | findstr :500[1-5]
taskkill /PID <pid> /F

# Then restart backend
npm run dev
```

---

## Port Reference

| Service | Primary Port | Alternative Ports | Config File |
|---------|------|-------------------|-------------|
| Backend API | 5001 | 5002, 5003, 5004, 5005 | `server/.env` |
| Frontend | 5173 | (not configurable) | `client/vite.config.js` |
| MongoDB | Cloud | (MongoDB Atlas) | `server/.env` |

---

## Best Practices

✅ **DO:**
- Check backend port output before starting frontend
- Update frontend `.env` to match actual backend port
- Use `kill-port.ps1` script for quick cleanup
- Keep one terminal per service during development

❌ **DON'T:**
- Force-kill all Node processes unless necessary
- Forget to update frontend `.env` after port change
- Run multiple backends on the same port

---

## Files Modified

1. **server/.env**
   - Changed: `PORT=5000` → `PORT=5001`

2. **server/server.js**
   - Added: Auto-incrementing `startServer()` function
   - Added: Graceful error handling with retry logic
   - Improved: Error messages with manual troubleshooting steps

3. **client/.env**
   - Changed: API URL to match new port `http://localhost:5001/api`

4. **kill-port.ps1** (NEW)
   - Added: PowerShell utility to kill processes on specific port

---

## Next Steps

1. **Start backend**:
   ```bash
   cd server && npm run dev
   ```

2. **Note the port** (e.g., 5001, 5002, 5003)

3. **Update frontend if needed**:
   ```bash
   # Edit client/.env to match backend port
   REACT_APP_API_URL=http://localhost:5001/api  # or 5002, 5003, etc.
   ```

4. **Start frontend**:
   ```bash
   cd client && npm run dev
   ```

5. **Test**: Open http://localhost:5173 in browser ✅

---

## Support

- Port conflict? Check output when server starts
- Firebase config needed? Check `.env` files
- MongoDB connection issues? Verify `MONGODB_URI` in `server/.env`
