#!/usr/bin/env pwsh
<#
.SYNOPSIS
Kill process using a specific port on Windows

.DESCRIPTION
Finds and kills any process listening on a specified port.
Usage: ./kill-port.ps1 5000
#>

param(
    [Parameter(Mandatory=$true)]
    [int]$Port
)

Write-Host "🔍 Searching for process on port $Port..." -ForegroundColor Cyan

try {
    $result = netstat -ano | Select-String ":$Port.*LISTENING"
    
    if ($result) {
        $pattern = '\s+(\d+)\s*$'
        $matches = [regex]::Matches($result, $pattern)
        
        if ($matches.Count -gt 0) {
            $pid = $matches[0].Groups[1].Value
            Write-Host "✓ Found process PID: $pid" -ForegroundColor Green
            
            Write-Host "🛑 Killing process..." -ForegroundColor Yellow
            taskkill /PID $pid /F
            
            Write-Host "✓ Process killed successfully!" -ForegroundColor Green
            Start-Sleep -Seconds 1
            Write-Host "✓ Port $Port is now available" -ForegroundColor Green
        }
    } else {
        Write-Host "✓ No process found on port $Port" -ForegroundColor Green
    }
}
catch {
    Write-Host "❌ Error: $_" -ForegroundColor Red
}
