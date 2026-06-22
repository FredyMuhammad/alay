# Stop any existing processes on port 8080 to avoid conflicts
$ports = Get-NetTCPConnection -LocalPort 8080 -ErrorAction SilentlyContinue
foreach ($port in $ports) {
    Stop-Process -Id $port.OwningProcess -Force -ErrorAction SilentlyContinue
}

# Clear old log files
if (Test-Path "C:\Users\ASUS\apology-web\tunnel.log") { Remove-Item "C:\Users\ASUS\apology-web\tunnel.log" -Force }
if (Test-Path "C:\Users\ASUS\apology-web\tunnel_err.log") { Remove-Item "C:\Users\ASUS\apology-web\tunnel_err.log" -Force }

Write-Output "Memulai server lokal di background..."
# Start the local server in a hidden window
Start-Process powershell -ArgumentList "-NoProfile -ExecutionPolicy Bypass -File C:\Users\ASUS\apology-web\server.ps1" -WindowStyle Hidden

# Wait a moment for the server to bind to port 8080
Start-Sleep -Seconds 2

Write-Output "Membuat tunnel SSH ke internet..."
# Start SSH tunnel and log the output to find the public link
# We use localhost.run which provides a clean public HTTPS URL
Start-Process ssh -ArgumentList "-o StrictHostKeyChecking=no -o ServerAliveInterval=30 -R 80:localhost:8080 localhost.run" -RedirectStandardOutput "C:\Users\ASUS\apology-web\tunnel.log" -RedirectStandardError "C:\Users\ASUS\apology-web\tunnel_err.log" -WindowStyle Hidden

# Wait for the tunnel connection to establish and print URL
Start-Sleep -Seconds 5
