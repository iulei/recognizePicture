# FaceRecognizer 前端开发服务器关闭脚本
Get-Process -Name node -ErrorAction SilentlyContinue | Where-Object { $_.CommandLine -like "*vite*" } | Stop-Process -Force
Write-Host "开发服务器已关闭"
