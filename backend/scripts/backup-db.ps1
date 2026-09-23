param(
  [string]$OutputDirectory = "./backups",
  [string]$RemoteUri = $env:BACKUP_REMOTE_URI,
  [string]$AlertWebhook = $env:BACKUP_ALERT_WEBHOOK
)

$ErrorActionPreference = "Stop"
if (-not $env:DATABASE_URL) { throw "DATABASE_URL is required" }

$uri = [Uri]$env:DATABASE_URL
$database = $uri.AbsolutePath.TrimStart('/') -replace '\?.*$', ''
$userInfo = $uri.UserInfo.Split(':', 2)
$timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
New-Item -ItemType Directory -Force -Path $OutputDirectory | Out-Null
$output = Join-Path $OutputDirectory "story-forest-$timestamp.dump"
$port = if ($uri.Port -gt 0) { $uri.Port } else { 5432 }
$started = Get-Date

function Send-Alert([string]$Message) {
  if ($AlertWebhook) {
    try { Invoke-RestMethod -Uri $AlertWebhook -Method Post -ContentType "application/json" -Body (@{ text = $Message } | ConvertTo-Json) | Out-Null } catch { Write-Warning "Backup alert failed: $($_.Exception.Message)" }
  }
}

$env:PGPASSWORD = if ($userInfo.Length -gt 1) { $userInfo[1] } else { "" }
try {
  & pg_dump --host $uri.Host --port $port --username $userInfo[0] --dbname $database --format custom --file $output
  if ($LASTEXITCODE -ne 0) { throw "pg_dump failed with exit code $LASTEXITCODE" }
  if ($RemoteUri) {
    if (Get-Command aws -ErrorAction SilentlyContinue) { & aws s3 cp $output "$RemoteUri/$(Split-Path $output -Leaf)" --sse AES256 }
    elseif (Get-Command rclone -ErrorAction SilentlyContinue) { & rclone copyto $output "$RemoteUri/$(Split-Path $output -Leaf)" }
    else { throw "BACKUP_REMOTE_URI requires aws or rclone CLI" }
    if ($LASTEXITCODE -ne 0) { throw "Remote backup upload failed with exit code $LASTEXITCODE" }
  }
  $elapsed = ((Get-Date) - $started).TotalSeconds
  Write-Host "Database backup written to $output in $([Math]::Round($elapsed, 2))s"
} catch {
  Send-Alert "story-forest database backup failed: $($_.Exception.Message)"
  throw
}