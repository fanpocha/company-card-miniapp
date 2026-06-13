SET NAMES utf8mb4;
SET CHARACTER SET utf8mb4;

CREATE DATABASE IF NOT EXISTS miniapp_card DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE miniapp_card;

-- 租户
CREATE TABLE IF NOT EXISTS tenant (
    id          BIGINT PRIMARY KEY AUTO_INCREMENT,
    name        VARCHAR(100) NOT NULL,
    status      TINYINT      NOT NULL DEFAULT 1,
    created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 组织架构
CREATE TABLE IF NOT EXISTS org_unit (
    id          BIGINT PRIMARY KEY AUTO_INCREMENT,
    tenant_id   BIGINT       NOT NULL,
    parent_id   BIGINT       DEFAULT NULL,
    name        VARCHAR(100) NOT NULL,
    sort_order  INT          NOT NULL DEFAULT 0,
    created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_tenant (tenant_id)
) ENGINE=InnoDB;

-- 员工
CREATE TABLE IF NOT EXISTS employee (
    id           BIGINT PRIMARY KEY AUTO_INCREMENT,
    tenant_id    BIGINT       NOT NULL,
    org_unit_id  BIGINT       DEFAULT NULL,
    wx_openid    VARCHAR(64)  DEFAULT NULL,
    name         VARCHAR(50)  NOT NULL,
    job_title    VARCHAR(40)  DEFAULT NULL,
    department   VARCHAR(100) DEFAULT NULL,
    mobile       VARCHAR(20)  DEFAULT NULL,
    email        VARCHAR(100) DEFAULT NULL,
    wechat       VARCHAR(50)  DEFAULT NULL,
    bio          VARCHAR(500) DEFAULT NULL,
    avatar_url   VARCHAR(500) DEFAULT NULL,
    status       TINYINT      NOT NULL DEFAULT 1,
    created_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_openid (wx_openid),
    INDEX idx_tenant (tenant_id)
) ENGINE=InnoDB;

-- 管理员
CREATE TABLE IF NOT EXISTS admin_user (
    id            BIGINT PRIMARY KEY AUTO_INCREMENT,
    tenant_id     BIGINT       NOT NULL,
    username      VARCHAR(50)  NOT NULL,
    password_hash VARCHAR(100) NOT NULL,
    display_name  VARCHAR(50)  DEFAULT NULL,
    role          VARCHAR(30)  NOT NULL DEFAULT 'ADMIN',
    status        TINYINT      NOT NULL DEFAULT 1,
    created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_username (username),
    INDEX idx_tenant (tenant_id)
) ENGINE=InnoDB;

-- 名片主表
CREATE TABLE IF NOT EXISTS business_card (
    id               BIGINT PRIMARY KEY AUTO_INCREMENT,
    tenant_id        BIGINT       NOT NULL,
    employee_id      BIGINT       DEFAULT NULL,
    status           VARCHAR(20)  NOT NULL DEFAULT 'DRAFT',
    content_version  INT          NOT NULL DEFAULT 1,
    published_at     DATETIME     DEFAULT NULL,
    created_at       DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at       DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_tenant (tenant_id),
    INDEX idx_employee (employee_id)
) ENGINE=InnoDB;

-- 名片基础信息
CREATE TABLE IF NOT EXISTS card_profile (
    card_id     BIGINT PRIMARY KEY,
    name        VARCHAR(20)  NOT NULL DEFAULT '',
    job_title   VARCHAR(40)  NOT NULL DEFAULT '',
    department  VARCHAR(100) NOT NULL DEFAULT '',
    phone       VARCHAR(20)  NOT NULL DEFAULT '',
    email       VARCHAR(100) NOT NULL DEFAULT '',
    wechat      VARCHAR(50)  NOT NULL DEFAULT '',
    bio         VARCHAR(500) NOT NULL DEFAULT '',
    company     VARCHAR(100) NOT NULL DEFAULT '',
    address     VARCHAR(200) NOT NULL DEFAULT '',
    extra_json  JSON         NULL,
    avatar_url  VARCHAR(500) DEFAULT NULL,
    logo_url    VARCHAR(500) DEFAULT NULL
) ENGINE=InnoDB;

-- 动态卡片块
CREATE TABLE IF NOT EXISTS card_block (
    id          BIGINT PRIMARY KEY AUTO_INCREMENT,
    card_id     BIGINT       NOT NULL,
    type        VARCHAR(10)  NOT NULL,
    content     TEXT         NOT NULL,
    sort_order  INT          NOT NULL DEFAULT 0,
    created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_card (card_id)
) ENGINE=InnoDB;

-- 名片内容版本快照
CREATE TABLE IF NOT EXISTS card_version_snapshot (
    id               BIGINT PRIMARY KEY AUTO_INCREMENT,
    card_id          BIGINT       NOT NULL,
    content_version  INT          NOT NULL,
    snapshot_json    JSON         NOT NULL,
    created_at       DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_card_version (card_id, content_version),
    INDEX idx_card (card_id)
) ENGINE=InnoDB;

-- 修改申请
CREATE TABLE IF NOT EXISTS card_change_request (
    id            BIGINT PRIMARY KEY AUTO_INCREMENT,
    card_id       BIGINT       NOT NULL,
    snapshot_json JSON         NOT NULL,
    status        VARCHAR(20)  NOT NULL DEFAULT 'PENDING',
    reject_reason VARCHAR(500) DEFAULT NULL,
    auditor_id    BIGINT       DEFAULT NULL,
    audited_at    DATETIME     DEFAULT NULL,
    created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_card (card_id),
    INDEX idx_status (status)
) ENGINE=InnoDB;

-- OAuth2 登录配置
CREATE TABLE IF NOT EXISTS oauth2_config (
    tenant_id   BIGINT PRIMARY KEY,
    config_json JSON NOT NULL,
    updated_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 租户基础配置（小程序密钥、对象存储）
CREATE TABLE IF NOT EXISTS tenant_basic_config (
    tenant_id   BIGINT PRIMARY KEY,
    config_json JSON NOT NULL,
    updated_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 系统安装授权（指纹 + 许可证）
CREATE TABLE IF NOT EXISTS system_license (
    id               BIGINT PRIMARY KEY AUTO_INCREMENT,
    fingerprint_id   VARCHAR(64)  NOT NULL,
    license_key      TEXT         NOT NULL,
    license_type     VARCHAR(20)  NOT NULL,
    expires_at       DATETIME     NOT NULL,
    activated_at     DATETIME     NOT NULL,
    created_at       DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_fingerprint (fingerprint_id)
) ENGINE=InnoDB;

-- 安装指纹持久化（首次生成后写入，后续启动直接复用）
CREATE TABLE IF NOT EXISTS installation_fingerprint (
    id               BIGINT PRIMARY KEY AUTO_INCREMENT,
    fingerprint_id   VARCHAR(64)  NOT NULL,
    created_at       DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 全局样式配置
CREATE TABLE IF NOT EXISTS global_style_config (
    tenant_id   BIGINT PRIMARY KEY,
    config_json JSON NOT NULL,
    updated_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 浏览日志
CREATE TABLE IF NOT EXISTS card_view_log (
    id             BIGINT PRIMARY KEY AUTO_INCREMENT,
    card_id        BIGINT      NOT NULL,
    viewer_openid  VARCHAR(64) DEFAULT NULL,
    source         VARCHAR(30) DEFAULT NULL,
    created_at     DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_card (card_id)
) ENGINE=InnoDB;

-- 分享日志
CREATE TABLE IF NOT EXISTS card_share_log (
    id            BIGINT PRIMARY KEY AUTO_INCREMENT,
    card_id       BIGINT      NOT NULL,
    sharer_openid VARCHAR(64) DEFAULT NULL,
    created_at    DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_card (card_id)
) ENGINE=InnoDB;

-- 日聚合统计
CREATE TABLE IF NOT EXISTS card_metrics_daily (
    id              BIGINT PRIMARY KEY AUTO_INCREMENT,
    card_id         BIGINT        NOT NULL,
    stat_date       DATE          NOT NULL,
    view_count      INT           NOT NULL DEFAULT 0,
    share_count     INT           NOT NULL DEFAULT 0,
    retention_rate  DECIMAL(5,2)  DEFAULT 0,
    UNIQUE KEY uk_card_date (card_id, stat_date)
) ENGINE=InnoDB;

-- 初始化数据
INSERT INTO tenant (id, name) VALUES (1, '创意设计有限公司') ON DUPLICATE KEY UPDATE name=VALUES(name);

INSERT INTO admin_user (tenant_id, username, password_hash, display_name, role)
VALUES (1, 'admin', '$2a$10$IcgDB0pV2XmtiC6hn60h7eoFeqcPy050O1Yuv9qeBsdgM10Ungne6', '系统管理员', 'SUPER_ADMIN')
ON DUPLICATE KEY UPDATE
  password_hash = VALUES(password_hash),
  display_name = VALUES(display_name),
  role = VALUES(role);
-- 密码: admin123

INSERT INTO employee (id, tenant_id, name, job_title, department, mobile, email, wechat, bio, wx_openid)
VALUES (1, 1, '张经理', '品牌策划总监', '品牌策划部', '18888888888', '1210267298@qq.com', 'zhang_mgr', '专注品牌视觉设计与策划，10年行业经验。', 'demo_openid_001')
ON DUPLICATE KEY UPDATE name=VALUES(name), job_title=VALUES(job_title), department=VALUES(department),
    mobile=VALUES(mobile), email=VALUES(email), wechat=VALUES(wechat), bio=VALUES(bio);

INSERT INTO business_card (id, tenant_id, employee_id, status, content_version, published_at)
VALUES (1, 1, 1, 'PUBLISHED', 1, NOW())
ON DUPLICATE KEY UPDATE status=VALUES(status);

INSERT INTO card_profile (card_id, name, job_title, department, phone, email, wechat, bio, company, address, avatar_url)
VALUES (1, '张经理', '品牌策划总监', '品牌策划部', '18888888888', '1210267298@qq.com', 'zhang_mgr', '专注品牌视觉设计与策划，10年行业经验。', '创意设计有限公司', '上海市浦东新区', 'https://picsum.photos/200/200')
ON DUPLICATE KEY UPDATE name=VALUES(name), job_title=VALUES(job_title), department=VALUES(department),
    phone=VALUES(phone), email=VALUES(email), wechat=VALUES(wechat), bio=VALUES(bio);

INSERT INTO card_block (card_id, type, content, sort_order) VALUES
(1, 'TEXT', '【公司简介】我们是一家专注品牌视觉设计、H5开发、视觉包装的综合设计公司，深耕行业10年，服务上千家企业客户，用心打造每一份作品。', 0),
(1, 'IMAGE', 'https://picsum.photos/800/400', 1),
(1, 'VIDEO', 'https://www.w3school.com.cn/i/movie.mp4', 2)
ON DUPLICATE KEY UPDATE content=VALUES(content);

INSERT INTO global_style_config (tenant_id, config_json) VALUES (1, '{"headerGradientStart":"#165DFF","headerGradientEnd":"#4080FF","blocks":[{"type":"text","content":"【公司简介】我们是一家专注品牌视觉设计、H5开发、视觉包装的综合设计公司，深耕行业10年，服务上千家企业客户，用心打造每一份作品。","sortOrder":0},{"type":"image","content":"https://picsum.photos/800/400","sortOrder":1},{"type":"video","content":"https://www.w3school.com.cn/i/movie.mp4","sortOrder":2}]}')
ON DUPLICATE KEY UPDATE config_json=VALUES(config_json);
