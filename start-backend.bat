@echo off
if exist "%~dp0.env" (
    for /f "usebackq eol=# tokens=1,* delims==" %%A in ("%~dp0.env") do (
        if not "%%A"=="" set "%%A=%%B"
    )
)
if not defined DB_PASSWORD (
    echo DB_PASSWORD must be set in the environment.
    exit /b 1
)
if not defined JWT_SECRET (
    echo JWT_SECRET must be set in the environment.
    exit /b 1
)
set "JAVA_HOME=C:\Program Files\Java\jdk-17"
set "PATH=%JAVA_HOME%\bin;%PATH%"
cd /d "%~dp0caresync-ecosystem\backend-spring"
call mvnw.cmd spring-boot:run
