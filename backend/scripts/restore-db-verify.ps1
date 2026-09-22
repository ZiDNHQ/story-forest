param(
  [Parameter(Mandatory = $true)]
  [string]$BackupFile,
  [string]$DatabaseUrl = $env:DATABASE_URL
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

& psql --host $uri.Host --port $port --username $userInfo[0] --dbname $database --single-transaction --file $BackupFile
if ($LASTEXITCODE -ne 0) { throw "psql restore failed with exit code $LASTEXITCODE" }

$result = & psql --host $uri.Host --port $port --username $userInfo[0] --dbname $database --tuples-only --no-align --command "SELECT COUNT(*) FROM \"Story\";"
if ($LASTEXITCODE -ne 0) { throw "Restore verification query failed with exit code $LASTEXITCODE" }
Write-Host "Restore completed. Story rows: $($result.Trim())"