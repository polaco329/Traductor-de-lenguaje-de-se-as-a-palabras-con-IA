# Script para configurar Supabase
Write-Host "=== Configuracion de Supabase Database ===" -ForegroundColor Green
Write-Host ""

Write-Host "📝 Pasos para configurar Supabase:" -ForegroundColor Yellow
Write-Host ""
Write-Host "1. Ve a https://supabase.com" -ForegroundColor Cyan
Write-Host "2. Crea una cuenta gratuita" -ForegroundColor Cyan
Write-Host "3. Crea un nuevo proyecto llamado 'traductor-lsa'" -ForegroundColor Cyan
Write-Host "4. Ve a Settings → Database" -ForegroundColor Cyan
Write-Host "5. Copia la Connection String" -ForegroundColor Cyan
Write-Host ""
Write-Host "La URL se ve asi:" -ForegroundColor Yellow
Write-Host "postgresql://postgres:[PASSWORD]@db.xyz.supabase.co:5432/postgres" -ForegroundColor Cyan
Write-Host ""

# Solicitar URL de Supabase
$supabaseUrl = Read-Host "Pega aqui la URL de conexion de Supabase"

if ($supabaseUrl -and $supabaseUrl -ne "") {
    Write-Host ""
    Write-Host "✅ URL recibida. Configurando..." -ForegroundColor Green
    
    # Crear archivo .env para desarrollo local
    $envContent = @"
# Base de datos Supabase
DATABASE_URL="$supabaseUrl"

# Google Gemini AI
GOOGLE_GEMINI_API_KEY="tu-api-key-aqui"

# Variables de entorno para desarrollo
NODE_ENV="development"
"@

    $envContent | Out-File -FilePath ".env" -Encoding UTF8
    Write-Host "✅ Archivo .env creado con la URL de Supabase" -ForegroundColor Green
    
    # Generar cliente Prisma
    Write-Host ""
    Write-Host "🔧 Generando cliente Prisma..." -ForegroundColor Yellow
    npx prisma generate
    Write-Host "✅ Cliente Prisma generado" -ForegroundColor Green
    
    # Crear tablas en Supabase
    Write-Host ""
    Write-Host "📊 Creando tablas en Supabase..." -ForegroundColor Yellow
    npx prisma db push
    Write-Host "✅ Tablas creadas en Supabase" -ForegroundColor Green
    
    Write-Host ""
    Write-Host "🎉 ¡Supabase configurado exitosamente!" -ForegroundColor Green
    Write-Host ""
    Write-Host "📝 Ahora configura las variables en Vercel:" -ForegroundColor Yellow
    Write-Host "1. Ve a: https://vercel.com/fran44pro-5523s-projects/traductor-lsa" -ForegroundColor Cyan
    Write-Host "2. Settings → Environment Variables" -ForegroundColor Cyan
    Write-Host "3. Agrega DATABASE_URL con esta URL:" -ForegroundColor Cyan
    Write-Host "   $supabaseUrl" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "4. Despliega: vercel --prod" -ForegroundColor Cyan
    
} else {
    Write-Host "❌ No se proporciono URL. Ejecuta el script nuevamente." -ForegroundColor Red
} 