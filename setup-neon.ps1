# Script para configurar Neon con Vercel
Write-Host "=== Configuracion de Neon Database ===" -ForegroundColor Green
Write-Host ""

Write-Host "📝 Pasos para configurar Neon:" -ForegroundColor Yellow
Write-Host ""
Write-Host "1. Ve a https://neon.tech" -ForegroundColor Cyan
Write-Host "2. Crea una cuenta gratuita" -ForegroundColor Cyan
Write-Host "3. Crea un nuevo proyecto" -ForegroundColor Cyan
Write-Host "4. Copia la URL de conexion" -ForegroundColor Cyan
Write-Host ""
Write-Host "La URL se ve asi:" -ForegroundColor Yellow
Write-Host "postgresql://usuario:contraseña@ep-xyz.us-east-1.aws.neon.tech/traductor_lsa?sslmode=require" -ForegroundColor Cyan
Write-Host ""

# Solicitar URL de Neon
$neonUrl = Read-Host "Pega aqui la URL de conexion de Neon"

if ($neonUrl -and $neonUrl -ne "") {
    Write-Host ""
    Write-Host "✅ URL recibida. Configurando..." -ForegroundColor Green
    
    # Crear archivo .env para desarrollo local
    $envContent = @"
# Base de datos Neon
DATABASE_URL="$neonUrl"

# Google Gemini AI
GOOGLE_GEMINI_API_KEY="tu-api-key-aqui"

# Variables de entorno para desarrollo
NODE_ENV="development"
"@

    $envContent | Out-File -FilePath ".env" -Encoding UTF8
    Write-Host "✅ Archivo .env creado con la URL de Neon" -ForegroundColor Green
    
    # Generar cliente Prisma
    Write-Host ""
    Write-Host "🔧 Generando cliente Prisma..." -ForegroundColor Yellow
    npx prisma generate
    Write-Host "✅ Cliente Prisma generado" -ForegroundColor Green
    
    # Crear tablas en Neon
    Write-Host ""
    Write-Host "📊 Creando tablas en Neon..." -ForegroundColor Yellow
    npx prisma db push
    Write-Host "✅ Tablas creadas en Neon" -ForegroundColor Green
    
    Write-Host ""
    Write-Host "🎉 ¡Neon configurado exitosamente!" -ForegroundColor Green
    Write-Host ""
    Write-Host "📝 Ahora configura las variables en Vercel:" -ForegroundColor Yellow
    Write-Host "1. Ve a: https://vercel.com/fran44pro-5523s-projects/traductor-lsa" -ForegroundColor Cyan
    Write-Host "2. Settings → Environment Variables" -ForegroundColor Cyan
    Write-Host "3. Agrega DATABASE_URL con esta URL:" -ForegroundColor Cyan
    Write-Host "   $neonUrl" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "4. Despliega: vercel --prod" -ForegroundColor Cyan
    
} else {
    Write-Host "❌ No se proporciono URL. Ejecuta el script nuevamente." -ForegroundColor Red
} 