# Digital Business Card System — Docker Deployment Package

> **Proprietary Software · Not Open Source**  
> Formal authorization is required before use. See [LICENSE.en.md](./LICENSE.en.md) (English) / [LICENSE.md](./LICENSE.md) (中文) for full terms.  
> 中文文档：[README.md](./README.md)

One-click deployment powered by Docker Compose, including the Mini Program API, admin console, and dependency services (MySQL, Redis, MinIO).

## System Preview

![Product overview](./img/1.png)

| Mini Program Card Page | Admin Console |
|:---:|:---:|
| ![Mini Program card view](./img/2.png) | ![Admin management system](./img/3.png) |

![WeChat DevTools preview](./img/4.png)

## Components

| Service | Container | Port | Description |
|---------|-----------|------|-------------|
| miniapp-card-server | miniapp-card-server | 8081 | Mini Program API |
| miniapp-card-plat-server | miniapp-card-plat-server | 8082 | Admin console |
| MySQL 8.0 | miniapp-card-mysql | 3306 | Business database |
| Redis 7 | miniapp-card-redis | 6379 | Cache |
| MinIO | miniapp-card-minio | 9000 / 9001 | Object storage (API / console) |

## Requirements

- Docker 20.10+
- Docker Compose plugin (`docker compose` command available)
- Available ports: `3306`, `6379`, `8081`, `8082`, `9000`, `9001`

## Directory Structure

```
company-card-deploy/
├── LICENSE.md                  # EULA (Chinese)
├── LICENSE.en.md               # End User License Agreement (English)
├── README.md                   # Documentation (Chinese)
├── README.en.md                # Documentation (English)
├── docker-compose.yml          # Service orchestration
├── start.sh                    # Linux / macOS startup script
├── start.bat                   # Windows startup script
├── miniapp-card-server.tar     # Mini Program API image package
├── miniapp-card-plat-server.tar # Admin console image package
├── miniapp-card-front/         # WeChat Mini Program source code
├── img/                        # System preview screenshots
├── conf/
│   └── mysql-charset.cnf       # MySQL charset configuration
└── sql/
    └── schema.sql              # Database initialization script
```

## Licensing

This system is governed by a commercial **EULA (End User License Agreement)** and is not open-source software. Before use, you must:

1. Apply for and obtain formal authorization from the licensor;
2. Acquire a valid License Key and complete activation;
3. Use the software within the authorized scope — no copying, redistribution, or derivative works offered to third parties.

See [LICENSE.en.md](./LICENSE.en.md) (English) or [LICENSE.md](./LICENSE.md) (中文) for the full agreement.

## Quick Start

### Windows

Double-click or run from the command line:

```bat
start.bat
```

### Linux / macOS

```bash
chmod +x start.sh
./start.sh
```

The script automatically:

1. Loads `miniapp-card-server.tar` and `miniapp-card-plat-server.tar`
2. Pulls MySQL, Redis, and MinIO base images
3. Starts all containers

On first startup, MySQL runs `sql/schema.sql` to initialize the database and demo data.

## Access URLs

| Purpose | URL | Default Credentials |
|---------|-----|---------------------|
| Mini Program API | http://localhost:8081 | — |
| Admin console | http://localhost:8082 | `admin` / `admin123` |
| MinIO console | http://localhost:9001 | `minioadmin` / `minioadmin123` |
| MySQL | localhost:3306 | `root` / `root123` |
| Redis | localhost:6379 | No password |

## WeChat Mini Program Source (miniapp-card-front)

The deployment package includes complete Mini Program frontend source code built with the native WeChat framework. Import it into [WeChat DevTools](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html) for debugging and release.

### Feature Overview

| Page | Path | Description |
|------|------|-------------|
| Card home | `pages/card/index` | Display employee digital business card; share, save to contacts, one-tap dial |
| Personal center | `pages/mine/index` | Login status, card review progress, rejection reason |
| Apply for card | `pages/apply/index` | Fill in profile and submit for review; avatar crop & upload |
| Login | `pages/login/index` | WeChat authorization login; silent OpenID association |
| Share page | `pages/share/index` | Standalone share landing page for friends |
| Web view | `pages/webview/index` | Load external link content |

Key capabilities: dynamic theming & i18n (admin-configurable), rich text/image/video content blocks, share cover generation, image crop/compress/upload, custom TabBar, and more.

### Source Layout

```
miniapp-card-front/
├── app.js / app.json / app.wxss   # Mini Program entry & global config
├── project.config.json            # Project config (AppID, base library version, etc.)
├── custom-tab-bar/                # Custom bottom navigation
├── pages/                         # Pages
│   ├── card/                      # Card home
│   ├── mine/                      # Personal center
│   ├── apply/                     # Apply for card
│   ├── login/                     # Login
│   ├── share/                     # Share page
│   └── webview/                   # Web view
├── assets/                        # Static assets (tab icons, share cover, etc.)
└── utils/                         # Utility modules
    ├── env.js                     # Multi-environment API base URL
    ├── request.js                 # HTTP request wrapper
    ├── auth.js                    # Login & session management
    ├── theme.js / pageTheme.js    # Theme styles
    ├── i18n.js                    # Internationalization
    ├── imageUpload.js             # Image upload
    └── shareCover.js              # Share cover generation
```

### Local Development

1. **Start the backend** — Follow [Quick Start](#quick-start) above to launch Docker containers. Ensure the API is reachable (default: `http://localhost:8081`).

2. **Import the project** — Open WeChat DevTools, choose "Import Project", and point to the `miniapp-card-front/` directory.

3. **Configure AppID** — Set your Mini Program AppID in `project.config.json`:

   ```json
   "appid": "your_appid_here"
   ```

   Also configure the matching `WX_APPID` and `WX_SECRET` in `docker-compose.yml` or as environment variables.

4. **Configure API base URL** — Edit `ENV_MAP` in `utils/env.js`:

   ```javascript
   const ENV_MAP = {
     develop: { apiBase: 'http://localhost:8081/api/v1' },
     trial:   { apiBase: 'https://your-domain.com/api/v1' },
     release: { apiBase: 'https://your-domain.com/api/v1' }
   }
   ```

   - `develop` — DevTools / development build
   - `trial` — Trial (体验版) build
   - `release` — Production build

5. **Disable domain check (development only)** — `project.config.json` sets `"urlCheck": false` so HTTP endpoints work locally. Before going live, configure allowed request domains in the [Mini Program admin console](https://mp.weixin.qq.com/) and set `urlCheck` to `true`.

6. **Compile & preview** — Click "Compile" in DevTools and preview in the simulator or on a real device.

### Production Release

1. Deploy the backend to production with HTTPS.
2. Add allowed request / upload / download domains in the Mini Program admin console.
3. Update the `release` `apiBase` in `utils/env.js`.
4. Click "Upload" in WeChat DevTools, submit for review, and publish.

## Common Commands

```bash
# Start (default)
./start.sh
start.bat

# Stop and remove containers (volumes preserved)
./start.sh stop
start.bat stop

# Restart
./start.sh restart
start.bat restart

# Check status
./start.sh status
start.bat status

# View logs (Ctrl+C to exit)
./start.sh logs
start.bat logs
```

Or use Docker Compose directly:

```bash
docker compose up -d          # Start
docker compose down           # Stop
docker compose ps             # Status
docker compose logs -f        # Logs
```

## Configuration

### WeChat Mini Program

Configure via environment variables in `docker-compose.yml`, or set system environment variables before startup:

| Variable | Default | Description |
|----------|---------|-------------|
| `WX_APPID` | `wx_demo_appid` | Mini Program AppID |
| `WX_SECRET` | `wx_demo_secret` | Mini Program AppSecret |

Example (Linux / macOS):

```bash
export WX_APPID=your_appid
export WX_SECRET=your_secret
./start.sh
```

### Other Environment Variables

Main settings are in the `environment` section of `docker-compose.yml`, including:

- `JWT_SECRET` — JWT signing secret
- `MYSQL_DSN` — Database connection string
- `STORAGE_*` — MinIO object storage connection settings

Change all default passwords and secrets before deploying to production.

## Data Persistence

Named Docker volumes persist data after containers are removed:

- `mysql_data` — Database files
- `redis_data` — Redis data
- `minio_data` — Uploaded files

To wipe all data and re-initialize:

```bash
docker compose down -v
./start.sh
```

> **Note:** `-v` deletes all volumes. The database will be re-initialized from `schema.sql`.

## Demo Data

The initialization script creates a default tenant "创意设计有限公司" (Creative Design Co., Ltd.) with:

- Admin account `admin` (password `admin123`)
- Sample employee "张经理" (Manager Zhang) with a published business card

## Troubleshooting

**Port already in use**

Check whether ports 3306, 6379, 8081, 8082, 9000, or 9001 are occupied, or change port mappings in `docker-compose.yml`.

**Missing image packages**

Ensure these files exist:

- `miniapp-card-server.tar`
- `miniapp-card-plat-server.tar`

**MySQL not initialized**

`schema.sql` runs only when the MySQL volume is first created. To re-initialize, run `docker compose down -v` to remove volumes, then start again.

**Service startup order**

Application services wait for MySQL to pass its health check. First startup may take ~30 seconds for MySQL initialization — please wait.

## Version Information

- Application images: `miniapp-card-server:1.0.0-SNAPSHOT` / `miniapp-card-plat-server:1.0.0-SNAPSHOT`
- MySQL: `8.0`
- Redis: `7-alpine`
- MinIO: `latest`

## Copyright & License

- License: [LICENSE.en.md](./LICENSE.en.md) · [LICENSE.md](./LICENSE.md) (EULA · All Rights Reserved)
- **Not Open Source. Proprietary and Confidential.**
