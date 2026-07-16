@echo off
REM ============================================
REM  Demarre la base de donnees + le site voyage
REM ============================================
echo [1/2] Demarrage de MariaDB...
start "MariaDB" /min "%LOCALAPPDATA%\Programs\mariadb\bin\mariadbd.exe" --datadir="%LOCALAPPDATA%\Programs\mariadb\data" --port=3306 --console
timeout /t 3 /nobreak >nul

echo [2/2] Demarrage du serveur Node.js...
echo Site disponible sur http://localhost:3000
"%LOCALAPPDATA%\Programs\nodejs\node.exe" "%~dp0server.js"
