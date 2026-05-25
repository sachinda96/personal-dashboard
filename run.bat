@echo off
title Personal Dashboard
echo Starting Personal Dashboard...
cd /d "c:\Users\sachindapc\IdeaProjects\personal-dashboard"
start "" "http://localhost:3000"
npm run dev
pause