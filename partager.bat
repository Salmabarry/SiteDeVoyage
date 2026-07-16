@echo off
REM ============================================
REM  Genere un lien public temporaire vers le site
REM  (le site doit deja tourner : lancer demarrer.bat avant)
REM ============================================
echo Creation du lien public... (l URL https://....trycloudflare.com va s afficher ci-dessous)
echo Laissez cette fenetre OUVERTE tant que vous partagez le lien.
echo.
"%LOCALAPPDATA%\Programs\cloudflared.exe" tunnel --url http://localhost:3000
