#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
COMPOSE_FILE="${SCRIPT_DIR}/docker-compose.yml"
SERVER_TAR="${SCRIPT_DIR}/miniapp-card-server.tar"
PLAT_TAR="${SCRIPT_DIR}/miniapp-card-plat-server.tar"
ACTION="${1:-start}"

usage() {
  echo "用法: $(basename "$0") [start|stop|restart|status|logs]"
}

require_docker() {
  if ! command -v docker >/dev/null 2>&1; then
    echo "[错误] 未找到 docker，请先安装 Docker 并启动服务。"
    exit 1
  fi
  if ! docker compose version >/dev/null 2>&1; then
    echo "[错误] 未找到 docker compose，请安装 Docker Compose 插件。"
    exit 1
  fi
}

load_images() {
  for tar in "$SERVER_TAR" "$PLAT_TAR"; do
    if [[ ! -f "$tar" ]]; then
      echo "[错误] 未找到镜像包: $tar"
      exit 1
    fi
  done
  if [[ ! -f "${SCRIPT_DIR}/sql/schema.sql" ]]; then
    echo "[错误] 未找到数据库脚本: ${SCRIPT_DIR}/sql/schema.sql"
    exit 1
  fi

  echo "[1/3] 导入应用镜像..."
  docker load -i "$SERVER_TAR"
  docker load -i "$PLAT_TAR"
}

case "$ACTION" in
  start)
    echo "========================================"
    echo " 微名片系统 - Docker 部署"
    echo "========================================"
    echo
    require_docker
    load_images

    echo
    echo "[2/3] 拉取基础镜像 (mysql / redis / minio)..."
    cd "$SCRIPT_DIR"
    docker compose -f "$COMPOSE_FILE" pull mysql redis minio

    echo
    echo "[3/3] 启动全部服务..."
    docker compose -f "$COMPOSE_FILE" up -d

    echo
    echo "[完成] 服务已启动"
    echo
    echo "  小程序 API:     http://localhost:8081"
    echo "  管理后台:       http://localhost:8082  (admin / admin123)"
    echo "  MinIO 控制台:   http://localhost:9001  (minioadmin / minioadmin123)"
    echo "  MySQL:          localhost:3306         (root / root123)"
    echo "  Redis:          localhost:6379"
    echo
    docker compose -f "$COMPOSE_FILE" ps
    ;;
  stop|down)
    require_docker
    cd "$SCRIPT_DIR"
    echo "停止并移除容器..."
    docker compose -f "$COMPOSE_FILE" down
    ;;
  restart)
    require_docker
    cd "$SCRIPT_DIR"
    echo "重启服务..."
    docker compose -f "$COMPOSE_FILE" restart
    docker compose -f "$COMPOSE_FILE" ps
    ;;
  status)
    require_docker
    cd "$SCRIPT_DIR"
    docker compose -f "$COMPOSE_FILE" ps
    ;;
  logs)
    require_docker
    cd "$SCRIPT_DIR"
    docker compose -f "$COMPOSE_FILE" logs -f --tail=100
    ;;
  -h|--help|help)
    usage
    ;;
  *)
    echo "[错误] 未知命令: $ACTION"
    usage
    exit 1
    ;;
esac
