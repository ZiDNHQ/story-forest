param(
  [string]$OutputDirectory = "./backups"
)

$ErrorActionPreference = "Stop"
if (-not $env:DATABASE_URL) { throw "DATABASE_URL is required" }

$uri = [Uri]$env:DATABASE_URL
$database = $uri.AbsolutePath.TrimStart('/') -replace '\?.*$', ''
$userInfo = $uri.UserInfo.Split(':', 2)
$timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
New-Item -ItemType Directory -Force -Path $OutputDirectory | Out-Null
$output = Join-Path $OutputDirectory "story-forest-$timestamp.sql"
$port = if ($uri.Port -gt 0) { $uri.Port } else { 5432 }

$env:PGPASSWORD = if ($userInfo.Length -gt 1) { $userInfo[1] } else { "" }
& pg_dump --host $uri.Host --port $port --username $userInfo[0] --dbname $database --format plain --file $output
if ($LASTEXITCODE -ne 0) { throw "pg_dump failed with exit code $LASTEXITCODE" }
Write-Host "Database backup written to $output"