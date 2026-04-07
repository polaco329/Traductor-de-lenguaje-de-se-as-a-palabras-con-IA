@echo off
echo ========================================
echo   Traductor de Lenguaje de Señas
echo   Creando acceso directo...
echo ========================================
echo.

powershell -ExecutionPolicy Bypass -File "crear-acceso-directo.ps1"

echo.
echo Presiona cualquier tecla para cerrar...
pause >nul 