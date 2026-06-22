$Port = 8080
$Folder = "C:\Users\ASUS\apology-web"

# Detect local IP address automatically
$LocalIP = (Get-NetIPAddress -AddressFamily IPv4 | Where-Object { 
    $_.IPAddress -notlike "127.*" -and 
    $_.IPAddress -notlike "169.254.*" -and 
    $_.InterfaceAlias -notlike "*Loopback*" 
} | Select-Object -First 1).IPAddress

if (-not $LocalIP) { $LocalIP = "127.0.0.1" }

$Listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Any, $Port)

try {
    $Listener.Start()
    Write-Output "=================================================="
    Write-Output " SERVER BERJALAN DAN BISA DIBUKA DI SEMUA DEVICE!"
    Write-Output "=================================================="
    Write-Output "Komputer lokal:   http://localhost:$Port/"
    Write-Output "HP/Device lain:   http://$LocalIP`:$Port/"
    Write-Output "*(Pastikan HP/Device terhubung ke Wi-Fi yang sama)*"
    Write-Output "Tekan Ctrl+C untuk menghentikan server."
    Write-Output "=================================================="

    while ($Listener.Server.IsBound) {
        # Accept client connections
        $Client = $Listener.AcceptTcpClient()
        $Stream = $Client.GetStream()
        $Reader = [System.IO.StreamReader]::new($Stream)
        
        $RequestLine = $Reader.ReadLine()
        if ($RequestLine) {
            $Parts = $RequestLine -split ' '
            if ($Parts.Length -ge 2) {
                $UrlPath = $Parts[1]
                if ($UrlPath -eq "/") { $UrlPath = "/index.html" }

                # Sanitize path to prevent directory traversal
                $CleanPath = $UrlPath.TrimStart('/')
                $LocalFile = [System.IO.Path]::Combine($Folder, $CleanPath)

                if (Test-Path $LocalFile -PathType Leaf) {
                    $Extension = [System.IO.Path]::GetExtension($LocalFile).ToLower()
                    $ContentType = switch ($Extension) {
                        ".html" { "text/html; charset=utf-8" }
                        ".css"  { "text/css" }
                        ".js"   { "text/javascript" }
                        ".jpg"  { "image/jpeg" }
                        ".jpeg" { "image/jpeg" }
                        ".png"  { "image/png" }
                        ".svg"  { "image/svg+xml" }
                        default { "application/octet-stream" }
                    }

                    try {
                        $Bytes = [System.IO.File]::ReadAllBytes($LocalFile)
                        
                        # Write HTTP 200 OK headers
                        $Header = "HTTP/1.1 200 OK`r`n" +
                                  "Content-Type: $ContentType`r`n" +
                                  "Content-Length: $($Bytes.Length)`r`n" +
                                  "Access-Control-Allow-Origin: *`r`n" +
                                  "Connection: close`r`n`r`n"
                        $HeaderBytes = [System.Text.Encoding]::UTF8.GetBytes($Header)
                        $Stream.Write($HeaderBytes, 0, $HeaderBytes.Length)
                        $Stream.Write($Bytes, 0, $Bytes.Length)
                    } catch {
                        $Header = "HTTP/1.1 500 Internal Server Error`r`nContent-Length: 0`r`nConnection: close`r`n`r`n"
                        $HeaderBytes = [System.Text.Encoding]::UTF8.GetBytes($Header)
                        $Stream.Write($HeaderBytes, 0, $HeaderBytes.Length)
                    }
                } else {
                    $Header = "HTTP/1.1 404 Not Found`r`nContent-Length: 0`r`nConnection: close`r`n`r`n"
                    $HeaderBytes = [System.Text.Encoding]::UTF8.GetBytes($Header)
                    $Stream.Write($HeaderBytes, 0, $HeaderBytes.Length)
                }
            }
        }
        
        $Stream.Close()
        $Client.Close()
    }
} catch {
    Write-Error $_.Exception.Message
} finally {
    $Listener.Stop()
}
