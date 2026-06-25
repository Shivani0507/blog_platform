@echo off
echo ================================
echo   Inkwell Blog Platform Setup
echo ================================
echo.
echo Installing backend dependencies...
cd backend
call npm install
echo.
echo Installing frontend dependencies...
cd ..\frontend
call npm install
cd ..
echo.
echo ================================
echo Setup complete!
echo.
echo To start the app:
echo   1. Open a terminal in 'backend' folder and run: npm start
echo   2. Open another terminal in 'frontend' folder and run: npm start
echo   3. Visit http://localhost:3000
echo ================================
pause
