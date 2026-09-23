param(
  [Parameter(Mandatory = $true)]
  [string]$BackupFile,
  [string]$DatabaseUrl = $env:DATABASE_URL,
  [string]$AlertWebhook = $env:BACKUP_ALERT_WEBHOOK
)

$ErrorActionPreference = "Stop"
if (-not (Test-Path $BackupFile)) { throw "Backup file not found: $BackupFile" }
if (-not $DatabaseUrl) { throw "DATABASE_URL or -DatabaseUrl is required" }
if ($env:CONFIRM_RESTORE -ne "YES") { throw "Set CONFIRM_RESTORE=YES before restoring a backup" }

$uri = [Uri]$DatabaseUrl
$database = $uri.AbsolutePath.TrimStart('/') -replace '\?.*$', ''
$userInfo = $uri.UserInfo.Split(':', 2)
$port = if ($uri.Port -gt 0) { $uri.Port } else { 5432 }
$env:PGPASSWORD = if ($userInfo.Length -gt 1) { $userInfo[1] } else { "" }
$started = Get-Date

function Send-Alert([string]$Message) {
  if ($AlertWebhook) {
    try { Invoke-RestMethod -Uri $AlertWebhook -Method Post -ContentType "application/json" -Body (@{ text = $Message } | ConvertTo-Json) | Out-Null } catch { Write-Warning "Restore alert failed: $($_.Exception.Message)" }
  }
}

try {
  if ([IO.Path]::GetExtension($BackupFile) -eq ".dump") {
    & pg_restore --host $uri.Host --port $port --username $userInfo[0] --dbname $database --clean --if-exists --single-transaction $BackupFile
    if ($LASTEXITCODE -ne 0) { throw "pg_restore failed with exit code $LASTEXITCODE" }
  } else {
    & psql --host $uri.Host --port $port --username $userInfo[0] --dbname $database --single-transaction --file $BackupFile
    if ($LASTEXITCODE -ne 0) { throw "psql restore failed with exit code $LASTEXITCODE" }
  }

  $result = & psql --host $uri.Host --port $port --username $userInfo[0] --dbname $database --tuples-only --no-align --command "SELECT COUNT(*) FROM \"Story\";"
  if ($LASTEXITCODE -ne 0) { throw "Restore verification query failed with exit code $LASTEXITCODE" }
  $elapsed = ((Get-Date) - $started).TotalSeconds
  Write-Host "Restore completed in $([Math]::Round($elapsed, 2))s. Story rows: $($result.Trim())"
} catch {
  Send-Alert "story-forest isolated database restore failed: $($_.Exception.Message)"
  throw
}