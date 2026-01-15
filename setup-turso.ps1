# Mizan Admin - Turso Quick Setup Script

Write-Host "🚀 Mizan Admin - Turso Setup" -ForegroundColor Cyan
Write-Host "=============================" -ForegroundColor Cyan
Write-Host ""

# Check if Turso CLI is installed
Write-Host "Checking for Turso CLI..." -ForegroundColor Yellow
$tursoInstalled = Get-Command turso -ErrorAction SilentlyContinue

if (-not $tursoInstalled) {
    Write-Host "❌ Turso CLI not found. Installing..." -ForegroundColor Red
    irm get.turso.tech/install.ps1 | iex
    Write-Host "✅ Turso CLI installed!" -ForegroundColor Green
    Write-Host ""
    Write-Host "⚠️  Please close and reopen PowerShell, then run this script again." -ForegroundColor Yellow
    exit
} else {
    Write-Host "✅ Turso CLI found!" -ForegroundColor Green
}

Write-Host ""

# Check if logged in
Write-Host "Checking Turso login status..." -ForegroundColor Yellow
$loginCheck = turso auth whoami 2>&1

if ($loginCheck -match "not logged in") {
    Write-Host "⚠️  Not logged in to Turso. Logging in..." -ForegroundColor Yellow
    turso auth login
} else {
    Write-Host "✅ Already logged in to Turso!" -ForegroundColor Green
}

Write-Host ""

# Ask for database name
$dbName = Read-Host "Enter database name (default: mizan-admin)"
if ([string]::IsNullOrWhiteSpace($dbName)) {
    $dbName = "mizan-admin"
}

Write-Host ""
Write-Host "Creating/checking database: $dbName" -ForegroundColor Yellow

# Check if database exists
$dbList = turso db list --json | ConvertFrom-Json
$dbExists = $dbList.databases | Where-Object { $_.Name -eq $dbName }

if ($dbExists) {
    Write-Host "✅ Database '$dbName' already exists!" -ForegroundColor Green
} else {
    Write-Host "Creating database '$dbName'..." -ForegroundColor Yellow
    turso db create $dbName
    Write-Host "✅ Database created!" -ForegroundColor Green
}

Write-Host ""

# Get database info
Write-Host "Getting database credentials..." -ForegroundColor Yellow
$dbUrl = (turso db show $dbName --url).Trim()
Write-Host "✅ Database URL: $dbUrl" -ForegroundColor Green

Write-Host ""
Write-Host "Creating auth token..." -ForegroundColor Yellow
$authToken = (turso db tokens create $dbName).Trim()
Write-Host "✅ Auth token created!" -ForegroundColor Green

Write-Host ""

# Update server .env file
Write-Host "Updating server/.env file..." -ForegroundColor Yellow
$envPath = ".\server\.env"

if (Test-Path $envPath) {
    $envContent = Get-Content $envPath -Raw
    $envContent = $envContent -replace 'TURSO_DATABASE_URL=.*', "TURSO_DATABASE_URL=$dbUrl"
    $envContent = $envContent -replace 'TURSO_AUTH_TOKEN=.*', "TURSO_AUTH_TOKEN=$authToken"
    Set-Content -Path $envPath -Value $envContent
    Write-Host "✅ server/.env updated!" -ForegroundColor Green
} else {
    Write-Host "❌ server/.env not found. Please create it manually." -ForegroundColor Red
}

Write-Host ""

# Apply database schema
Write-Host "Would you like to apply the database schema now? (y/n)" -ForegroundColor Yellow
$applySchema = Read-Host

if ($applySchema -eq "y" -or $applySchema -eq "Y") {
    Write-Host "Applying database schema..." -ForegroundColor Yellow
    Get-Content ".\server\db-setup.sql" | turso db shell $dbName
    Write-Host "✅ Database schema applied!" -ForegroundColor Green
} else {
    Write-Host "⚠️  Skipped schema application. Run manually:" -ForegroundColor Yellow
    Write-Host "   turso db shell $dbName < server\db-setup.sql" -ForegroundColor Gray
}

Write-Host ""
Write-Host "🎉 Setup complete!" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Add your CLERK_SECRET_KEY to server/.env" -ForegroundColor White
Write-Host "2. Make yourself a moderator:" -ForegroundColor White
Write-Host "   turso db shell $dbName" -ForegroundColor Gray
Write-Host "   UPDATE users SET mod_level = 10 WHERE clerk_user_id = 'your_clerk_id';" -ForegroundColor Gray
Write-Host "3. Start the server: npm run server" -ForegroundColor White
Write-Host "4. Start the frontend: npm run dev" -ForegroundColor White
Write-Host ""
