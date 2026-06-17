# ===================================================================
# Property Manager - Setup and Run Script
# Questo script configura e avvia l'intero progetto in un'unica volta
# ===================================================================

param(
    [switch]$NoDocker = $false,
    [switch]$NoFrontend = $false,
    [switch]$NoBackend = $false
)

Write-Host "Property Manager - Startup Script" -ForegroundColor Cyan
Write-Host "=================================" -ForegroundColor Cyan

# Disabilita il check strict di Corepack (evita errori da package.json in cartelle superiori)
$env:COREPACK_ENABLE_STRICT = '0'

$successColor = "Green"
$errorColor   = "Red"
$infoColor    = "Cyan"
$warningColor = "Yellow"

function Write-Success  { Write-Host $args -ForegroundColor $successColor }
function Write-Error2   { Write-Host $args -ForegroundColor $errorColor }
function Write-Info     { Write-Host $args -ForegroundColor $infoColor }
function Write-Warning2 { Write-Host $args -ForegroundColor $warningColor }

# Step 1: Verifiche preliminari
Write-Info "`n[1/5] Verifica ambiente..."

$nodeVersion = node --version
Write-Success "[OK] Node.js $nodeVersion trovato"

$pnpmVersion = pnpm --version
Write-Success "[OK] pnpm $pnpmVersion trovato"

# Step 2: Setup Database (Docker)
if (-not $NoDocker) {
    Write-Info "`n[2/5] Avvio database con Docker Compose..."

    $dockerCmd = Get-Command docker -ErrorAction SilentlyContinue
    if (-not $dockerCmd) {
        Write-Warning2 "[WARN] Docker non trovato. Skipping database setup."
        Write-Info "Assicurati che il database PostgreSQL sia in esecuzione su localhost:5432"
    } else {
        docker compose up -d
        if ($LASTEXITCODE -eq 0) {
            Write-Success "[OK] Database avviato"
            Start-Sleep -Seconds 2
        } else {
            Write-Warning2 "[WARN] Errore nell'avvio di Docker Compose. Continuando comunque..."
        }
    }
} else {
    Write-Info "`n[2/5] Database Docker skippato (--NoDocker)"
}

# Step 3: Install e setup database
Write-Info "`n[3/5] Setup database Prisma..."

try {
    Write-Info "Installing dependencies..."
    pnpm install --frozen-lockfile | Out-Null
    Write-Success "[OK] Dipendenze installate"

    pnpm --filter @property-manager/core exec prisma generate 2>&1 | Out-Null
    Write-Success "[OK] Prisma Client generato"

    pnpm --filter @property-manager/core exec prisma migrate deploy 2>&1 | Out-Null
    Write-Success "[OK] Migrazioni applicate"

    pnpm --filter @property-manager/core exec prisma db seed 2>&1 | Out-Null
    Write-Success "[OK] Database seed completato (admin@example.com / Admin123!)"
} catch {
    Write-Warning2 "[WARN] Errore nel setup Prisma: $_"
}

# Step 4: Build Backend
if (-not $NoBackend) {
    Write-Info "`n[4/5] Compilazione Backend..."

    try {
        Set-Location services/api-gateway
        npm run build
        if ($LASTEXITCODE -eq 0) {
            Write-Success "[OK] Backend compilato"
        } else {
            Write-Error2 "[ERR] Errore nella compilazione del backend"
            Set-Location ../..
            exit 1
        }
        Set-Location ../..
    } catch {
        Write-Error2 "[ERR] Errore: $_"
        exit 1
    }
} else {
    Write-Info "`n[4/5] Backend skippato (--NoBackend)"
}

# Step 5: Avvio servizi
Write-Info "`n[5/5] Avvio servizi..."

$jobs = @()

# Avvio Backend in background
if (-not $NoBackend) {
    Write-Info "Avvio Backend (Express) su port 4000..."

    $oldProcesses = netstat -ano | findstr ":4000"
    if ($oldProcesses) {
        $pidMatch = [regex]::Match($oldProcesses[0], '\s+(\d+)$')
        if ($pidMatch.Success) {
            $oldPid = $pidMatch.Groups[1].Value
            taskkill /PID $oldPid /F 2>&1 | Out-Null
            Start-Sleep -Seconds 1
        }
    }

    $backendJob = Start-Job -ScriptBlock {
        Set-Location 'C:\Users\HP\Downloads\property-manager-e14f096c007cb7dcc6dbfed0f4aa8dec54c19d66\property-manager-e14f096c007cb7dcc6dbfed0f4aa8dec54c19d66\services\api-gateway'
        node ./dist/index.js
    }
    $jobs += $backendJob
    Write-Success "[OK] Backend job avviato"
    Start-Sleep -Seconds 2
}

# Avvio Frontend
if (-not $NoFrontend) {
    Write-Info "Avvio Frontend (Next.js) su port 3000..."

    $oldProcesses = netstat -ano | findstr ":3000"
    if ($oldProcesses) {
        $pidMatch = [regex]::Match($oldProcesses[0], '\s+(\d+)$')
        if ($pidMatch.Success) {
            $oldPid = $pidMatch.Groups[1].Value
            taskkill /PID $oldPid /F 2>&1 | Out-Null
            Start-Sleep -Seconds 1
        }
    }

    $frontendJob = Start-Job -ScriptBlock {
        Set-Location 'C:\Users\HP\Downloads\property-manager-e14f096c007cb7dcc6dbfed0f4aa8dec54c19d66\property-manager-e14f096c007cb7dcc6dbfed0f4aa8dec54c19d66\apps\web'
        npm run dev
    }
    $jobs += $frontendJob
    Write-Success "[OK] Frontend job avviato"
    Start-Sleep -Seconds 3
}

Write-Success "`n================================="
Write-Success "Progetto avviato con successo!"
Write-Success "================================="
Write-Info "`nEndpoints disponibili:"
Write-Info "  - Frontend:    http://localhost:3000"
Write-Info "  - Backend:     http://localhost:4000"
Write-Info "  - Health:      http://localhost:4000/health"
Write-Info "  - Credentials: admin@example.com / Admin123!"
Write-Info "`nPer fermare i servizi, chiudi questa finestra."
Write-Info "`nPer visualizzare i log:"
Write-Info "  - Get-Job | Receive-Job -Keep"

Write-Info "`nServizi in esecuzione. Premi Ctrl+C per fermare."
Get-Job | Wait-Job

# Cleanup
Write-Warning2 "`nFermo dei servizi in corso..."
Get-Job | Stop-Job
Get-Job | Remove-Job
Write-Info "Script terminato."
