# Script para configurar PostgreSQL local
Write-Host "=== Configuracion de PostgreSQL Local ===" -ForegroundColor Green
Write-Host ""

# Verificar si PostgreSQL está instalado
try {
    $psqlPath = Get-Command psql -ErrorAction Stop
    Write-Host "✅ PostgreSQL encontrado en: $($psqlPath.Source)" -ForegroundColor Green
} catch {
    Write-Host "❌ PostgreSQL no está instalado" -ForegroundColor Red
    Write-Host ""
    Write-Host "📥 Para instalar PostgreSQL:" -ForegroundColor Yellow
    Write-Host "1. Ve a: https://www.postgresql.org/download/windows/" -ForegroundColor Cyan
    Write-Host "2. Descarga el instalador oficial" -ForegroundColor Cyan
    Write-Host "3. Ejecuta como administrador" -ForegroundColor Cyan
    Write-Host "4. Anota la contraseña del usuario 'postgres'" -ForegroundColor Cyan
    Write-Host ""
    exit 1
}

# Solicitar información de configuración
Write-Host "📝 Configuracion de la base de datos:" -ForegroundColor Yellow
$password = Read-Host "Ingresa la contraseña del usuario 'postgres'"
$dbName = Read-Host "Nombre de la base de datos (por defecto: traductor_lsa)" 
if ([string]::IsNullOrEmpty($dbName)) { $dbName = "traductor_lsa" }

# Crear archivo .env
$envContent = @"
# Base de datos PostgreSQL Local
DATABASE_URL="postgresql://postgres:$password@localhost:5432/$dbName"

# Google Gemini AI
GOOGLE_GEMINI_API_KEY="tu-api-key-aqui"

# Variables de entorno para desarrollo
NODE_ENV="development"
"@

$envContent | Out-File -FilePath ".env" -Encoding UTF8
Write-Host "✅ Archivo .env creado" -ForegroundColor Green

# Crear base de datos
Write-Host ""
Write-Host "🗄️ Creando base de datos..." -ForegroundColor Yellow
try {
    $createDbCommand = "CREATE DATABASE $dbName;"
    echo $createDbCommand | psql -U postgres -h localhost
    Write-Host "✅ Base de datos '$dbName' creada" -ForegroundColor Green
} catch {
    Write-Host "⚠️ Error al crear la base de datos. Puede que ya exista." -ForegroundColor Yellow
}

# Generar cliente Prisma
Write-Host ""
Write-Host "🔧 Generando cliente Prisma..." -ForegroundColor Yellow
npx prisma generate
Write-Host "✅ Cliente Prisma generado" -ForegroundColor Green

# Crear tablas
Write-Host ""
Write-Host "📊 Creando tablas..." -ForegroundColor Yellow
npx prisma db push
Write-Host "✅ Tablas creadas" -ForegroundColor Green

Write-Host ""
Write-Host "🎉 ¡Configuracion completada!" -ForegroundColor Green
Write-Host "📊 Para ver la base de datos: npx prisma studio" -ForegroundColor Cyan
Write-Host "🚀 Para ejecutar la app: npm run dev" -ForegroundColor Cyan 