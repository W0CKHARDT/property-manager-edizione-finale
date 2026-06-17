# AVVIO E CHECK - Property Manager

## Prerequisiti

- **Docker Desktop** installato e in esecuzione (icona visibile nella system tray)
- **Node.js** v18 o superiore (`node --version` per verificare)
- **PowerShell** (gia incluso in Windows 10/11)

---

## Avvio rapido (tutto insieme)

Apri PowerShell ed esegui:

```powershell
cd C:\Users\HP\Downloads\property-manager-e14f096c007cb7dcc6dbfed0f4aa8dec54c19d66\property-manager-e14f096c007cb7dcc6dbfed0f4aa8dec54c19d66
.\setup-and-run.ps1
```

Lo script esegue in ordine:

1. Avvia PostgreSQL e Redis via Docker
2. Installa le dipendenze (pnpm)
3. Genera il client Prisma e applica le migrazioni
4. Compila il backend TypeScript
5. Avvia backend (porta 4000) e frontend (porta 3000)

Lascia questa finestra aperta finche vuoi che i servizi girino.

Parametri opzionali:

```powershell
.\setup-and-run.ps1 -NoDocker    # Salta Docker (database gia avviato)
.\setup-and-run.ps1 -NoBackend   # Salta il backend
.\setup-and-run.ps1 -NoFrontend  # Salta il frontend
```

---

## Avvio manuale (servizio per servizio)

Usa questa modalita per debug, sviluppo o quando lo script automatico fallisce.
Apri un terminale separato per ogni servizio.

### 1. Database (PostgreSQL + Redis)

```powershell
cd C:\Users\HP\Downloads\property-manager-e14f096c007cb7dcc6dbfed0f4aa8dec54c19d66\property-manager-e14f096c007cb7dcc6dbfed0f4aa8dec54c19d66
docker compose up -d
```

Verifica:
```powershell
docker compose ps
```
Entrambi i container devono mostrare `running`.

Ferma i database:
```powershell
docker compose down
```

---

### 2. Migrazioni e seed database (solo prima volta o dopo reset)

```powershell
cd C:\Users\HP\Downloads\property-manager-e14f096c007cb7dcc6dbfed0f4aa8dec54c19d66\property-manager-e14f096c007cb7dcc6dbfed0f4aa8dec54c19d66\packages\core
npx prisma migrate deploy
npx prisma db seed
cd ..\..
```

Verifica che il seed sia andato a buon fine:
```powershell
Invoke-RestMethod -Uri http://localhost:4000/api/auth/login -Method POST -ContentType "application/json" -Body '{"email":"admin@example.com","password":"Admin123!"}'
```
Deve restituire un `accessToken`.

---

### 3. Backend (API Gateway - porta 4000)

**Opzione A - Avvio da dist compilato (produzione):**
```powershell
cd C:\Users\HP\Downloads\property-manager-e14f096c007cb7dcc6dbfed0f4aa8dec54c19d66\property-manager-e14f096c007cb7dcc6dbfed0f4aa8dec54c19d66\services\api-gateway
node ./dist/index.js
```

**Opzione B - Avvio in dev mode (con hot reload, richiede ricompilazione):**
```powershell
cd C:\Users\HP\Downloads\property-manager-e14f096c007cb7dcc6dbfed0f4aa8dec54c19d66\property-manager-e14f096c007cb7dcc6dbfed0f4aa8dec54c19d66\services\api-gateway
npm run dev
```

**Ricompilare il backend dopo modifiche al codice:**
```powershell
cd C:\Users\HP\Downloads\property-manager-e14f096c007cb7dcc6dbfed0f4aa8dec54c19d66\property-manager-e14f096c007cb7dcc6dbfed0f4aa8dec54c19d66\services\api-gateway
npm run build
```

Verifica backend attivo:
```powershell
Invoke-RestMethod http://localhost:4000/health
```
Deve rispondere: `status: ok`

---

### 4. Frontend (Next.js - porta 3000)

**Opzione A - Dev mode (con hot reload, consigliato per sviluppo):**
```powershell
cd C:\Users\HP\Downloads\property-manager-e14f096c007cb7dcc6dbfed0f4aa8dec54c19d66\property-manager-e14f096c007cb7dcc6dbfed0f4aa8dec54c19d66\apps\web
npm run dev
```

**Opzione B - Build produzione + avvio:**
```powershell
cd C:\Users\HP\Downloads\property-manager-e14f096c007cb7dcc6dbfed0f4aa8dec54c19d66\property-manager-e14f096c007cb7dcc6dbfed0f4aa8dec54c19d66\apps\web
npm run build
npx next start
```

Verifica frontend aperto nel browser:
```powershell
Start-Process "http://localhost:3000"
```

---

## Verifica completa dello stato

Apri un terminale e lancia questi comandi per avere il quadro completo:

```powershell
# 1. Container Docker
docker compose ps

# 2. Backend
Invoke-RestMethod http://localhost:4000/health

# 3. Login API (verifica database + backend)
Invoke-RestMethod -Uri http://localhost:4000/api/auth/login -Method POST -ContentType "application/json" -Body '{"email":"admin@example.com","password":"Admin123!"}'

# 4. Frontend
Start-Process "http://localhost:3000"
```

### Cosa aspettarsi

| Servizio    | Porta | Segnale OK                           |
|-------------|-------|--------------------------------------|
| PostgreSQL  | 5432  | `docker compose ps` mostra "running" |
| Redis       | 6379  | `docker compose ps` mostra "running" |
| Backend API | 4000  | `/health` risponde `status: ok`      |
| Frontend    | 3000  | Pagina di login visibile             |

---

## Credenziali di default

- **Email:** admin@example.com
- **Password:** Admin123!

---

## Fermare i servizi

```powershell
# Ferma frontend e backend (Ctrl+C nei rispettivi terminali), poi:
docker compose down
```

---

## Troubleshooting

### Lo script non parte / errore "esecuzione script disabilitata"

```powershell
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
```

---

### Porta gia in uso (4000 o 3000)

```powershell
# Trova il processo sulla porta
netstat -ano | findstr ":4000"
# Copia il numero PID dalla colonna finale e termina il processo
taskkill /PID <numero> /F
```

---

### Docker non si avvia / container in errore

```powershell
# Controlla lo stato dei container
docker compose ps

# Leggi i log del container in errore
docker compose logs postgres
docker compose logs redis

# Riavvio forzato
docker compose down
docker compose up -d
```

Se Docker Desktop non risponde: chiudilo dalla system tray, riaprilo e attendi che l'icona smetta di girare.

---

### Errore "Credenziali non valide" al login

Il seed non e stato eseguito o il database e stato resettato. Riesegui:

```powershell
cd C:\Users\HP\Downloads\property-manager-e14f096c007cb7dcc6dbfed0f4aa8dec54c19d66\property-manager-e14f096c007cb7dcc6dbfed0f4aa8dec54c19d66\packages\core
npx prisma db seed
```

---

### Errore "Impossibile contattare il server API"

Il frontend non riesce a raggiungere il backend. Verifiche in ordine:

```powershell
# 1. Il backend e in ascolto?
Invoke-RestMethod http://localhost:4000/health

# 2. I database sono attivi?
docker compose ps

# 3. Variabili d'ambiente presenti?
Get-Content services\api-gateway\.env
```

Se il file `.env` manca, ricrealo con:
```
DATABASE_URL="postgresql://admin:changeme@localhost:5432/propertymanager?schema=public"
REDIS_URL="redis://localhost:6379"
PORT=4000
ACCESS_TOKEN_SECRET="dev-secret-change-in-production-min-32-chars"
```

---

### Errore migrazioni Prisma

```powershell
cd C:\Users\HP\Downloads\property-manager-e14f096c007cb7dcc6dbfed0f4aa8dec54c19d66\property-manager-e14f096c007cb7dcc6dbfed0f4aa8dec54c19d66\packages\core

# Verifica connessione al database
npx prisma db pull

# Applica migrazioni
npx prisma migrate deploy

# Seed
npx prisma db seed

# Se tutto e bloccato: reset completo (ATTENZIONE: cancella tutti i dati)
npx prisma migrate reset
```

---

### Il frontend non aggiorna dopo modifiche al codice

In dev mode (`npm run dev`) le modifiche ai file `.tsx` vengono applicate in automatico.
Se qualcosa non si aggiorna, forza un riavvio:

```powershell
# Ferma il processo (Ctrl+C) e riavvia
cd apps\web
npm run dev
```

Se hai modificato file `.ts` del backend:

```powershell
# Ferma il backend (Ctrl+C), ricompila e riavvia
cd services\api-gateway
npm run build
node ./dist/index.js
```

---

### Reset completo (ricomincia da zero)

```powershell
# 1. Ferma tutto
docker compose down

# 2. Elimina i dati del database
docker compose down -v

# 3. Riavvia i container
docker compose up -d

# 4. Riesegui migrazioni e seed
cd packages\core
npx prisma migrate deploy
npx prisma db seed
cd ..\..

# 5. Riavvia i servizi
.\setup-and-run.ps1 -NoDocker
```

---

### Errore pnpm / "Invalid package manager specification"

E un conflitto con un package.json nella cartella utente. Lo script lo gestisce automaticamente con `COREPACK_ENABLE_STRICT=0`. Se esegui comandi pnpm manualmente, aggiungi prima:

```powershell
$env:COREPACK_ENABLE_STRICT = '0'
pnpm install
```

---

### Errore build frontend "path too long"

Windows ha un limite di lunghezza per i percorsi file. Assicurati di usare sempre il flag `--webpack`:

```powershell
cd apps\web
npx next build --webpack
```

Il file `package.json` e gia configurato con questo flag per il comando `npm run build`.
