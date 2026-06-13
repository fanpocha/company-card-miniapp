# 微名片系统 - Docker 部署包

> **专有软件 · 非开源**  
> 使用本软件前须获得正式授权。完整条款见 [LICENSE.md](./LICENSE.md)（中文） / [LICENSE.en.md](./LICENSE.en.md)（English EULA）。  
> English documentation: [README.en.md](./README.en.md)

基于 Docker Compose 的一键部署方案，包含小程序 API、管理后台及 MySQL / Redis / MinIO 等依赖服务。

## 系统预览

![微名片系统宣传图](./img/1.png)

| 小程序名片页 | 管理后台 |
|:---:|:---:|
| ![小程序名片展示](./img/2.png) | ![微名片运营管理系统](./img/3.png) |

![微信开发者工具预览](./img/4.png)

## 系统组成

| 服务 | 容器名 | 端口 | 说明 |
|------|--------|------|------|
| miniapp-card-server | miniapp-card-server | 8081 | 小程序端 API |
| miniapp-card-plat-server | miniapp-card-plat-server | 8082 | 管理后台 |
| MySQL 8.0 | miniapp-card-mysql | 3306 | 业务数据库 |
| Redis 7 | miniapp-card-redis | 6379 | 缓存 |
| MinIO | miniapp-card-minio | 9000 / 9001 | 对象存储（API / 控制台） |

## 环境要求

- Docker 20.10+
- Docker Compose 插件（`docker compose` 命令可用）
- 可用端口：`3306`、`6379`、`8081`、`8082`、`9000`、`9001`

## 目录结构

```
company-card-deploy/
├── LICENSE.md                  # 最终用户许可协议（EULA · 中文）
├── LICENSE.en.md               # End User License Agreement (English)
├── README.md                   # 部署说明（中文）
├── README.en.md                # Deployment guide (English)
├── docker-compose.yml          # 服务编排
├── start.sh                    # Linux / macOS 启动脚本
├── start.bat                   # Windows 启动脚本
├── miniapp-card-server.tar     # 小程序 API 镜像包
├── miniapp-card-plat-server.tar # 管理后台镜像包
├── miniapp-card-front/         # 微信小程序源码
├── img/                        # 系统预览截图
├── conf/
│   └── mysql-charset.cnf       # MySQL 字符集配置
└── sql/
    └── schema.sql              # 数据库初始化脚本
```

## 授权说明

本系统采用商业软件通用的 **EULA（最终用户许可协议）**，非开源软件。使用前须：

1. 向许可方申请并获得正式授权；
2. 获取有效许可证（License Key）并完成激活；
3. 在授权范围内使用，不得复制、分发或二次开发对外提供。

完整协议见 [LICENSE.md](./LICENSE.md)（中文）或 [LICENSE.en.md](./LICENSE.en.md)（English）。

## 快速开始

### Windows

双击运行或在命令行执行：

```bat
start.bat
```

### Linux / macOS

```bash
chmod +x start.sh
./start.sh
```

脚本会自动完成以下步骤：

1. 导入 `miniapp-card-server.tar` 与 `miniapp-card-plat-server.tar`
2. 拉取 MySQL、Redis、MinIO 基础镜像
3. 启动全部容器

首次启动时，MySQL 会自动执行 `sql/schema.sql` 初始化数据库与演示数据。

## 访问地址

| 用途 | 地址 | 默认账号 |
|------|------|----------|
| 小程序 API | http://localhost:8081 | — |
| 管理后台 | http://localhost:8082 | `admin` / `admin123` |
| MinIO 控制台 | http://localhost:9001 | `minioadmin` / `minioadmin123` |
| MySQL | localhost:3306 | `root` / `root123` |
| Redis | localhost:6379 | 无密码 |

## 微信小程序源码（miniapp-card-front）

部署包内附带完整的微信小程序前端源码，使用微信原生框架开发，可直接导入 [微信开发者工具](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html) 进行调试与发布。



### 本地开发

1. **启动后端服务** — 按上文「快速开始」启动 Docker 容器，确保 API 可访问（默认 `http://localhost:8081`）。

2. **导入项目** — 打开微信开发者工具，选择「导入项目」，目录指向 `miniapp-card-front/`。

3. **配置 AppID** — 在 `project.config.json` 中填写你的小程序 AppID：

   ```json
   "appid": "your_appid_here"
   ```

   同时在 `docker-compose.yml` 或环境变量中配置对应的 `WX_APPID` 与 `WX_SECRET`。

4. **配置 API 地址** — 编辑 `utils/env.js` 中的 `ENV_MAP`，将 `apiBase` 改为实际后端地址：

   ```javascript
   const ENV_MAP = {
     develop: { apiBase: 'http://localhost:8081/api/v1' },
     trial:   { apiBase: 'https://your-domain.com/api/v1' },
     release: { apiBase: 'https://your-domain.com/api/v1' }
   }
   ```

   - `develop` — 开发者工具 / 开发版
   - `trial` — 体验版
   - `release` — 正式版

5. **关闭域名校验（开发阶段）** — `project.config.json` 已设置 `"urlCheck": false`，本地调试时可请求 HTTP 接口。上线前请在[小程序后台](https://mp.weixin.qq.com/)配置 request 合法域名，并将 `urlCheck` 改为 `true`。

6. **编译预览** — 在开发者工具中点击「编译」，使用模拟器或真机预览即可访问名片页面。

### 发布上线

1. 后端部署至生产环境，配置 HTTPS 域名。
2. 在小程序后台添加 request / upload / download 合法域名。
3. 更新 `utils/env.js` 中 `release` 环境的 `apiBase`。
4. 在微信开发者工具中点击「上传」，提交审核并发布。

## 常用命令

```bash
# 启动（默认）
./start.sh
start.bat

# 停止并移除容器（数据卷保留）
./start.sh stop
start.bat stop

# 重启
./start.sh restart
start.bat restart

# 查看状态
./start.sh status
start.bat status

# 查看日志（Ctrl+C 退出）
./start.sh logs
start.bat logs
```

也可直接使用 Docker Compose：

```bash
docker compose up -d          # 启动
docker compose down           # 停止
docker compose ps             # 状态
docker compose logs -f        # 日志
```

## 配置说明

### 微信小程序

在 `docker-compose.yml` 中通过环境变量配置，或在启动前设置系统环境变量：

| 变量 | 默认值 | 说明 |
|------|--------|------|
| `WX_APPID` | `wx_demo_appid` | 小程序 AppID |
| `WX_SECRET` | `wx_demo_secret` | 小程序 AppSecret |

示例（Linux / macOS）：

```bash
export WX_APPID=your_appid
export WX_SECRET=your_secret
./start.sh
```

### 其他环境变量

主要配置均在 `docker-compose.yml` 的 `environment` 中，包括：

- `JWT_SECRET` — JWT 签名密钥
- `MYSQL_DSN` — 数据库连接串
- `STORAGE_*` — MinIO 对象存储连接信息

生产环境部署时，请务必修改默认密码与密钥。

## 数据持久化

Docker 命名卷用于持久化数据，容器删除后数据仍保留：

- `mysql_data` — 数据库文件
- `redis_data` — Redis 数据
- `minio_data` — 上传文件

如需完全清空数据并重新初始化：

```bash
docker compose down -v
./start.sh
```

> 注意：`-v` 会删除所有数据卷，数据库将重新执行 `schema.sql` 初始化。

## 演示数据

初始化脚本会创建默认租户「创意设计有限公司」，并插入：

- 管理员账号 `admin`（密码 `admin123`）
- 示例员工「张经理」及已发布名片

## 故障排查

**端口被占用**

检查 3306、6379、8081、8082、9000、9001 是否已被其他程序占用，或在 `docker-compose.yml` 中修改端口映射。

**镜像包缺失**

确认以下文件存在：

- `miniapp-card-server.tar`
- `miniapp-card-plat-server.tar`

**MySQL 未初始化**

`schema.sql` 仅在 MySQL 数据卷首次创建时执行。若需重新初始化，请使用 `docker compose down -v` 清除数据卷后重新启动。

**服务启动顺序**

应用服务依赖 MySQL 健康检查通过后才启动，首次启动 MySQL 初始化可能需要 30 秒左右，请耐心等待。

## 版本信息

- 应用镜像：`miniapp-card-server:1.0.0-SNAPSHOT` / `miniapp-card-plat-server:1.0.0-SNAPSHOT`
- MySQL：`8.0`
- Redis：`7-alpine`
- MinIO：`latest`

## 版权与许可

- 许可协议：[LICENSE.md](./LICENSE.md) · [LICENSE.en.md](./LICENSE.en.md)（EULA · All Rights Reserved）
- **Not Open Source. Proprietary and Confidential.**
