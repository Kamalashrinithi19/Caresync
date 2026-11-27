@echo off
if not defined PGPASSWORD (
    echo Set PGPASSWORD in the environment before running this script.
    exit /b 1
)
"C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -h 127.0.0.1 -p 5432 -c "\l"
