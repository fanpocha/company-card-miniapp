@echo off
chcp 65001 >nul
setlocal EnableDelayedExpansion

set "SCRIPT_DIR=%~dp0"
set "COMPOSE_FILE=%SCRIPT_DIR%docker-compose.yml"
set "SERVER_TAR=%SCRIPT_DIR%miniapp-card-server.tar"
set "PLAT_TAR=%SCRIPT_DIR%miniapp-card-plat-server.tar"
set "ACTION=%~1"

if /i "%ACTION%"=="stop" goto :stop
if /i "%ACTION%"=="down" goto :stop
if /i "%ACTION%"=="restart" goto :restart
if /i "%ACTION%"=="status" goto :status
if /i "%ACTION%"=="logs" goto :logs
if not "%ACTION%"=="" if /i not "%ACTION%"=="start" (
  echo 用法: %~nx0 [start^|stop^|restart^|status^|logs]
  exit /b 1
)

echo ========================================
echo  微名片系统 - Docker 部署
echo ========================================
echo.

where docker >nul 2>&1
if errorlevel 1 (
  echo [错误] 未找到 Docker，请先安装 Docker Desktop 并启动。
  pause
  exit /b 1
)

docker compose version >nul 2>&1
if errorlevel 1 (
  echo [错误] 未找到 docker compose，请升级 Docker Desktop。
  pause
  exit /b 1
)

if not exist "%SERVER_TAR%" (
  echo [错误] 未找到镜像包: %SERVER_TAR%
  pause
  exit /b 1
)
if not exist "%PLAT_TAR%" (
  echo [错误] 未找到镜像包: %PLAT_TAR%
  pause
  exit /b 1
)
if not exist "%SCRIPT_DIR%sql\schema.sql" (
  echo [错误] 未找到数据库脚本: %SCRIPT_DIR%sql\schema.sql
  pause
  exit /b 1
)

echo [1/3] 导入应用镜像...
docker load -i "%SERVER_TAR%"
if errorlevel 1 goto :fail
docker load -i "%PLAT_TAR%"
if errorlevel 1 goto :fail

echo.
echo [2/3] 拉取基础镜像 (mysql / redis / minio)...
cd /d "%SCRIPT_DIR%"
docker compose -f "%COMPOSE_FILE%" pull mysql redis minio
if errorlevel 1 goto :fail

echo.
echo [3/3] 启动全部服务...
docker compose -f "%COMPOSE_FILE%" up -d
if errorlevel 1 goto :fail

echo.
echo [完成] 服务已启动
echo.
echo   小程序 API:     http://localhost:8081
echo   管理后台:       http://localhost:8082  (admin / admin123)
echo   MinIO 控制台:   http://localhost:9001  (minioadmin / minioadmin123)
echo   MySQL:          localhost:3306         (root / root123)
echo   Redis:          localhost:6379
echo.
docker compose -f "%COMPOSE_FILE%" ps
goto :done

:stop
cd /d "%SCRIPT_DIR%"
echo 停止并移除容器...
docker compose -f "%COMPOSE_FILE%" down
goto :done

:restart
cd /d "%SCRIPT_DIR%"
echo 重启服务...
docker compose -f "%COMPOSE_FILE%" restart
docker compose -f "%COMPOSE_FILE%" ps
goto :done

:status
cd /d "%SCRIPT_DIR%"
docker compose -f "%COMPOSE_FILE%" ps
goto :done

:logs
cd /d "%SCRIPT_DIR%"
docker compose -f "%COMPOSE_FILE%" logs -f --tail=100
goto :done

:fail
echo.
echo [错误] 部署失败，请检查上方日志。
pause
exit /b 1

:done
endlocal
exit /b 0
