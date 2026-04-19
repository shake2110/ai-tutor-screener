#!/usr/bin/env pwsh
<#
.SYNOPSIS
Start both backend and frontend servers with auto-port fallback

.DESCRIPTION
Starts backend on 5001 (auto-increments if busy) and frontend on 5173
Opens browser to http://localhost:5173 automatically

.EXAMPLE
./start-all.ps1
#>

Write-Host "🚀 Starting Cuemath Interview System..." -ForegroundColor Cyan
Write-Host ""

# Step 1: Kill existing processes
Write-Host "🔄 Cleaning up old processes..." -ForegroundColor Yellow
Get-Process -ErrorAction SilentlyContinue | Where-Object {$_.ProcessName -eq "node"} | Stop-Process -Force
Start-Sleep -Seconds 2

# Step 2: Start Backend
Write-Host "📦 Starting Backend on Port 5001..." -ForegroundColor Green
$backendDir = "$PSScriptRoot\server"
$backendProcess = Start-Process -FilePath "cmd.exe" -ArgumentList "/k cd /d $backendDir && npm run dev" -PassThru -WindowStyle Normal
Start-Sleep -Seconds 3

# Step 3: Start Frontend
Write-Host "⚛️  Starting Frontend on Port 5173..." -ForegroundColor Green
$frontendDir = "$PSScriptRoot\client"
$frontendProcess = Start-Process -FilePath "cmd.exe" -ArgumentList "/k cd /d $frontendDir && npm run dev" -PassThru -WindowStyle Normal
Start-Sleep -Seconds 3

# Step 4: Open Browser
Write-Host "🌐 Opening Browser..." -ForegroundColor Blue
Start-Process "http://localhost:5173"

Write-Host ""
Write-Host "✅ System Started!" -ForegroundColor Green
Write-Host ""
Write-Host "📍 Access Points:" -ForegroundColor Cyan
Write-Host "   Frontend:  http://localhost:5173" -ForegroundColor White
Write-Host "   Backend:   http://localhost:5001/api" -ForegroundColor White
Write-Host "   MongoDB:   MongoDB Atlas (Cloud)" -ForegroundColor White
Write-Host ""
Write-Host "🛑 To stop: Close the terminal windows or press Ctrl+C in each" -ForegroundColor Yellow
Write-Host ""
