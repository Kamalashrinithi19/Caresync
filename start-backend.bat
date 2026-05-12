@echo off
set JAVA_HOME=C:\Program Files\Java\jdk-17
set PATH=%JAVA_HOME%\bin;%PATH%
set DB_PASSWORD=***REDACTED***
set JWT_SECRET=***REDACTED***
set ML_SERVICE_URL=http://localhost:5000
cd /d d:\Documents\CareSync\caresync-ecosystem\backend-spring
mvnw.cmd spring-boot:run
