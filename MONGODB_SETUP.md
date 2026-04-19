# ⚡ MongoDB Installation - Quick Guide

## For Windows Users

### Method 1: Installer (Recommended)

1. **Download**
   - Go to https://www.mongodb.com/try/download/community
   - Select Windows
   - Download the `.msi` installer

2. **Install**
   - Run the installer
   - Click Next → Accept Terms → Next → Install
   - Recommended: Install as Windows Service (checked by default)
   - Complete installation

3. **Verify Installation**
   ```bash
   # Open Command Prompt or PowerShell
   mongod --version
   # Should show: mongod version v5.0.x or higher
   ```

4. **Start MongoDB**
   ```bash
   # Method A: Using Services (if installed as service)
   net start MongoDB
   
   # Method B: Start manually
   mongod
   # Should show: waiting for connections on port 27017
   ```

5. **Test Connection**
   ```bash
   # Open new Command Prompt
   mongo
   # Should show: MongoDB shell version ...
   # Type: exit (to quit)
   ```

### Method 2: Homebrew (Windows subsystem/WSL)

```bash
# If using Windows Subsystem for Linux
brew install mongodb-community
brew services start mongodb-community
```

---

## For Mac Users

### Using Homebrew (Easiest)

```bash
# 1. Install
brew tap mongodb/brew
brew install mongodb-community

# 2. Start
brew services start mongodb-community

# 3. Verify
mongo --version

# 4. Connect
mongo
# Type: exit (to quit)

# Stop (when done)
brew services stop mongodb-community
```

---

## For Linux Users (Ubuntu)

```bash
# 1. Import GPG key
wget -qO - https://www.mongodb.org/static/pgp/server-5.0.asc | sudo apt-key add -

# 2. Add repository
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/5.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-5.0.list

# 3. Install
sudo apt-get update
sudo apt-get install -y mongodb-org

# 4. Start
sudo systemctl start mongod

# 5. Verify
mongo --version

# 6. Connect
mongo
```

---

## For All Users: MongoDB Atlas (Cloud)

**No installation needed - use cloud database**

1. **Go to** https://www.mongodb.com/cloud/atlas
2. **Sign Up** (free tier available)
3. **Create Cluster**
   - Project: Create if needed
   - Cluster: Create new cluster
   - Cloud Provider: AWS (default)
   - Region: Choose closest to you
   - Tier: M0 (free 512MB)
4. **Get Connection String**
   - Click "Connect"
   - Choose "Connect your application"
   - Copy connection string
5. **Update server/.env**
   ```
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/ai-tutor-screener
   ```

---

## Verify MongoDB is Running

### Option 1: Command Line

```bash
# Try connecting
mongo

# If connected, you'll see:
# MongoDB shell version ...
# connecting to: mongodb://127.0.0.1:27017
# ...
```

### Option 2: Check Database

```bash
# Start MongoDB first, then:
mongo
use ai-tutor-screener
db.version()
# Should return: X.X.X (version number)
```

### Option 3: Check Service Status

**Windows:**
```bash
# Check if service running
Get-Service MongoDB
# Should show: Running

# Or manually start
net start MongoDB
```

**Mac/Linux:**
```bash
# Check status
brew services list
# Should show: mongodb-community started

# Or for Linux
sudo systemctl status mongod
```

---

## Common MongoDB Commands

```bash
# Connect to MongoDB
mongo

# Inside MongoDB shell (after connecting):

# List databases
show dbs

# Use a database
use ai-tutor-screener

# List collections
show collections

# Count documents
db.interviews.count()

# Find first document
db.interviews.findOne()

# Find with formatting
db.interviews.findOne().pretty()

# Find all
db.interviews.find()

# Find with filter
db.interviews.find({ name: "John" })

# Delete all
db.interviews.deleteMany({})

# Exit
exit
```

---

## Troubleshooting MongoDB

### "MongoDB connection refused"

**Issue:** `MongoNetworkError: connect ECONNREFUSED`

**Solution:**
1. Start MongoDB
   ```bash
   # Windows: net start MongoDB
   # Mac: brew services start mongodb-community
   # Linux: sudo systemctl start mongod
   ```
2. Verify it's running:
   ```bash
   mongo --version
   mongod (should run without error)
   ```

### "MongoDB not found"

**Issue:** Command `mongo` not found

**Solution:**
1. Add to PATH:
   ```bash
   # Windows (in .env or System Vars):
   C:\Program Files\MongoDB\Server\5.0\bin
   ```

2. Or use full path:
   ```bash
   "C:\Program Files\MongoDB\Server\5.0\bin\mongo"
   ```

3. Or reinstall via Homebrew:
   ```bash
   brew install mongodb-community
   ```

### "Port 27017 already in use"

**Issue:** MongoDB won't start on default port

**Solution:**
1. Find what's using port:
   ```bash
   # Windows
   netstat -ano | findstr :27017
   
   # Mac/Linux
   lsof -i :27017
   ```

2. Kill the process:
   ```bash
   # Windows (if PID is 1234)
   taskkill /PID 1234 /F
   
   # Mac/Linux
   kill -9 <PID>
   ```

3. Start MongoDB again

---

## Next Steps

After MongoDB is installed and running:

1. **Install Mongoose in server:**
   ```bash
   cd server
   npm install mongoose
   ```

2. **Configure server/.env:**
   ```
   MONGODB_URI=mongodb://localhost:27017/ai-tutor-screener
   ```
   (or use Atlas connection string)

3. **Start Backend:**
   ```bash
   npm run dev
   # Should show: ✓ MongoDB Connected: localhost
   ```

4. **Start Frontend:**
   ```bash
   cd client
   npm run dev
   ```

5. **Complete an interview**

6. **Verify data saved:**
   ```bash
   mongo
   use ai-tutor-screener
   db.interviews.findOne().pretty()
   ```

---

## Quick Check

Run this to verify everything:

```bash
# Check 1: MongoDB installed
mongod --version

# Check 2: MongoDB running
mongo
# (type: exit to quit)

# Check 3: Server dependencies installed
cd server
npm list mongoose

# Check 4: Server starts
npm run dev
# Should show: ✓ MongoDB Connected
# (use Ctrl+C to stop)

# Check 5: Backend responds
# In another terminal:
curl http://localhost:3000/health

# Check 6: Frontend starts
cd client
npm run dev
# Should show: ✓ ready in Xms
```

---

## Success Indicators ✓

- [ ] `mongod --version` returns version number
- [ ] `mongo` connects and shows shell
- [ ] `db.version()` returns MongoDB version
- [ ] Backend shows `✓ MongoDB Connected`
- [ ] `http://localhost:3000/health` responds
- [ ] Frontend running on `localhost:5173`
- [ ] Interview data saves after completion
- [ ] PDF downloads to Downloads folder

---

**You're ready to go! Start with: `npm install mongoose` in the server folder.**
