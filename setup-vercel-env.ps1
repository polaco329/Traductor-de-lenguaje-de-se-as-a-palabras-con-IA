# Script para configurar variables de entorno en Vercel
Write-Host "=== Configuracion de Variables de Entorno en Vercel ===" -ForegroundColor Green
Write-Host ""

Write-Host "📝 Para configurar la base de datos en Vercel:" -ForegroundColor Yellow
Write-Host ""
Write-Host "1. Ve a tu proyecto en Vercel:" -ForegroundColor Cyan
Write-Host "   https://vercel.com/fran44pro-5523s-projects/traductor-lsa" -ForegroundColor Cyan
Write-Host ""
Write-Host "2. Ve a Settings → Environment Variables" -ForegroundColor Cyan
Write-Host ""
Write-Host "3. Agrega las siguientes variables:" -ForegroundColor Cyan
Write-Host ""
Write-Host "   Nombre: DATABASE_URL" -ForegroundColor Yellow
Write-Host "   Valor: postgresql://usuario:contraseña@host:puerto/nombre_db" -ForegroundColor Yellow
Write-Host "   Entornos: Production, Preview, Development" -ForegroundColor Yellow
Write-Host ""
Write-Host "   Nombre: GOOGLE_GEMINI_API_KEY" -ForegroundColor Yellow
Write-Host "   Valor: tu-api-key-de-gemini" -ForegroundColor Yellow
Write-Host "   Entornos: Production, Preview, Development" -ForegroundColor Yellow
Write-Host ""
Write-Host "4. Haz clic en Save" -ForegroundColor Cyan
Write-Host ""
Write-Host "5. Despliega nuevamente:" -ForegroundColor Cyan
Write-Host "   vercel --prod" -ForegroundColor Cyan
Write-Host ""
Write-Host "🎯 Opciones de base de datos gratuitas:" -ForegroundColor Green
Write-Host "   • Neon: https://neon.tech" -ForegroundColor Cyan
Write-Host "   • Supabase: https://supabase.com" -ForegroundColor Cyan
Write-Host "   • Railway: https://railway.app" -ForegroundColor Cyan 