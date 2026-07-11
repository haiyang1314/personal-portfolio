# 紫阳作品集网站

基于 Next.js 14 (App Router)、TypeScript、Tailwind CSS、Prisma + SQLite 构建的个人作品集网站。

## 技术栈

- **框架**: Next.js 14 - React 框架
- **语言**: TypeScript - 类型安全
- **样式**: Tailwind CSS - 实用优先的 CSS 框架
- **组件**: shadcn/ui - UI 组件库
- **图标**: lucide-react - 图标库
- **主题**: next-themes - 暗色/亮色模式
- **会话**: iron-session - 安全会话管理
- **Markdown**: marked - Markdown 解析
- **数据库**: SQLite - 轻量级数据库
- **ORM**: Prisma 5.x - 数据库访问层

## 功能特性

### 前台功能
- 响应式设计，支持移动端
- 暗色/亮色模式自动切换
- 个人介绍 + 技能展示
- 项目展示 + 标签筛选
- 时间轴经历展示
- 博客列表 + 详情（Markdown 渲染）
- 联系表单（留言功能）
- 天气组件（IP 自动定位）
- 一言组件（点击刷新、右键复制）
- 壁纸背景

### 后台功能
- 管理员登录（1小时自动过期）
- 个人信息管理
- 项目管理（增删改查）
- 时间线管理
- 博客管理（支持 Markdown 导入）
- 壁纸管理（URL/文件上传）
- 留言管理
- 社交链接管理
- 访问统计（搜索、时间筛选、独立访客）

## 部署指南

### 一、需要上传的文件

```
portfolio-next/
├── src/                       # 源代码目录
├── public/                    # 静态资源目录
├── prisma/                    # 数据库配置
│   ├── schema.prisma          # 数据库 Schema
│   └── migrations/            # 数据库迁移文件
├── data/                      # SQLite 数据库
│   └── dev.db                 # 数据库文件
├── package.json               # 依赖配置
├── package-lock.json          # 依赖锁定文件
├── tsconfig.json              # TypeScript 配置
├── tailwind.config.ts         # Tailwind 配置
├── next.config.js             # Next.js 配置
├── postcss.config.js          # PostCSS 配置
├── .eslintrc.json             # ESLint 配置
├── .env                       # Prisma 环境变量
└── .env.local                 # 应用环境变量
```

### 二、不需要上传的文件（自动生成）

```
├── node_modules/              # 依赖目录（npm install 自动创建）
├── .next/                     # 构建缓存（npm run build 自动创建）
├── public/uploads/            # 上传文件目录（首次上传时创建）
└── .mimocode/                 # 临时文件（可忽略）
```

### 三、首次部署步骤

#### 1. 上传文件到服务器

将上述需要上传的文件上传到服务器目录，例如：

```bash
/www/wwwroot/www.luckymeet.vip
```

#### 2. 安装依赖

```bash
cd /www/wwwroot/www.luckymeet.vip
npm install
```

#### 3. 配置环境变量

**`.env` 文件**（Prisma 数据库路径）：

```env
DATABASE_URL="file:../data/dev.db"
```

**`.env.local` 文件**（应用配置）：

```env
# 管理员密码（必填）
ADMIN_PASSWORD=your_secure_password_here

# 会话密钥（必填，至少32位）
SESSION_SECRET=your_session_secret_at_least_32_characters_long

# 外部 API 配置（可选）
NEXT_PUBLIC_APIHZ_ID=your_api_id
NEXT_PUBLIC_APIHZ_KEY=your_api_key
```

生成随机密钥：

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

#### 4. 初始化数据库

```bash
# 生成 Prisma Client
npx prisma generate

# 运行数据库迁移
npx prisma migrate deploy
 npx prisma db seed
```

#### 5. 构建生产版本

```bash
npm run build
```

#### 6. 启动服务

```bash
npm start
```

默认运行在 3000 端口，访问 `http://your-server:3000`。

### 四、使用 PM2 守护进程（推荐）

#### 安装 PM2

```bash
npm install -g pm2
```

#### 启动服务

```bash
pm2 start npm --name "portfolio" -- start
```

#### 常用命令

```bash
pm2 list                    # 查看进程列表
pm2 logs portfolio          # 查看日志
pm2 restart portfolio       # 重启服务
pm2 stop portfolio          # 停止服务
pm2 delete portfolio        # 删除进程
```

#### 设置开机自启

```bash
pm2 startup
pm2 save
```

### 五、使用 Nginx 反向代理（推荐）

创建 Nginx 配置文件：

```bash
nano /etc/nginx/sites-available/portfolio
```

添加以下配置：

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        
        # 禁用代理缓存（确保数据实时更新）
        add_header Cache-Control "no-cache, no-store, must-revalidate";
        add_header Pragma "no-cache";
        add_header Expires 0;
    }

    # 上传文件大小限制
    client_max_body_size 10M;
}
```

启用配置：

```bash
ln -s /etc/nginx/sites-available/portfolio /etc/nginx/sites-enabled/
nginx -t
systemctl reload nginx
```

#### 刷新 Nginx 缓存

如果网站更新后发现页面没有变化，可能需要刷新 Nginx 缓存：

```bash
rm -rf /www/server/nginx/proxy_cache_dir/*
```

### 六、HTTPS 配置（可选）

使用 Certbot 获取免费 SSL 证书：

```bash
apt install certbot python3-certbot-nginx
certbot --nginx -d your-domain.com
```

## 项目结构

```
portfolio-next/
├── data/                      # SQLite 数据库
│   └── dev.db                 # 数据库文件
├── prisma/                    # Prisma 配置
│   ├── schema.prisma          # 数据库 Schema
│   ├── migrations/            # 数据库迁移
│   └── seed.ts                # 数据种子脚本
├── public/                    # 静态资源
│   └── uploads/               # 上传文件目录
├── src/
│   ├── app/                   # 页面和 API 路由
│   │   ├── about/             # 关于页面
│   │   ├── projects/          # 项目页面
│   │   ├── experience/        # 经历页面
│   │   ├── blog/              # 博客页面
│   │   ├── contact/           # 联系页面
│   │   ├── admin/             # 管理后台
│   │   └── api/               # API 接口
│   ├── components/            # React 组件
│   │   ├── admin/             # 后台管理组件
│   │   ├── layout/            # 布局组件
│   │   ├── sections/          # 页面区块组件
│   │   └── ui/                # 通用 UI 组件
│   ├── lib/                   # 工具函数
│   │   ├── data.ts            # 数据服务（Prisma）
│   │   ├── visits.ts          # 访问统计服务
│   │   ├── auth.ts            # 认证服务
│   │   └── logger.ts          # 日志服务
│   ├── types/                 # TypeScript 类型
│   └── contexts/              # React Context
├── .env                       # Prisma 环境变量
├── .env.local                 # 应用环境变量
└── package.json
```

## 数据库 Schema

### 数据模型

| 模型 | 说明 |
|------|------|
| `About` | 个人信息（单例） |
| `Project` | 项目展示 |
| `TimelineEntry` | 时间线经历 |
| `Blog` | 博客文章 |
| `Message` | 留言消息 |
| `Wallpaper` | 壁纸管理 |
| `SocialLink` | 社交链接 |
| `Visit` | 访问记录 |

### 数据库命令

```bash
npx prisma studio              # 打开数据库管理界面
npx prisma migrate dev         # 开发环境迁移
npx prisma migrate deploy      # 生产环境迁移
npx prisma db seed             # 运行数据种子
npx prisma db reset            # 重置数据库
```

## 页面路由

| 路由 | 页面 | 说明 |
|------|------|------|
| `/` | 首页 | Hero + 天气 + 一言 |
| `/about` | 关于 | 个人信息 + 技能 |
| `/projects` | 项目 | 项目展示 + 筛选 |
| `/experience` | 经历 | 时间轴 |
| `/blog` | 博客 | 博客列表 |
| `/blog/[id]` | 博客详情 | Markdown 渲染 |
| `/contact` | 联系 | 联系表单 |
| `/admin` | 管理后台 | 登录页 |
| `/admin/dashboard` | 仪表板 | 内容管理 |

## API 接口

### 公开接口

- `GET /api/about` - 获取个人信息
- `GET /api/projects` - 获取项目列表
- `GET /api/timeline` - 获取时间线
- `GET /api/social` - 获取社交链接
- `GET /api/blogs` - 获取已发布博客
- `GET /api/blogs/[id]` - 获取博客详情
- `GET /api/wallpaper-active` - 获取当前壁纸
- `GET /api/weather` - 获取天气信息
- `GET /api/quote` - 获取一言
- `POST /api/visitor` - 设置访客 Cookie
- `POST /api/track` - 访客追踪

### 需要登录的接口

- `POST /api/login` - 管理员登录
- `POST /api/logout` - 管理员登出
- `GET /api/auth/check` - 检查登录状态
- `PUT /api/about` - 更新个人信息
- `POST /api/projects` - 添加项目
- `PUT /api/projects/[id]` - 更新项目
- `DELETE /api/projects/[id]` - 删除项目
- `POST /api/timeline` - 添加时间线条目
- `PUT /api/timeline/[id]` - 更新时间线条目
- `DELETE /api/timeline/[id]` - 删除时间线条目
- `PUT /api/social` - 更新社交链接
- `POST /api/blogs` - 添加博客
- `PUT /api/blogs/[id]` - 更新博客
- `DELETE /api/blogs/[id]` - 删除博客
- `GET /api/wallpapers` - 获取壁纸列表
- `POST /api/wallpapers` - 添加壁纸
- `PUT /api/wallpapers/[id]` - 更新壁纸
- `DELETE /api/wallpapers/[id]` - 删除壁纸
- `POST /api/upload` - 上传文件
- `GET /api/visits` - 获取访问记录（支持搜索、时间筛选）
- `GET /api/stats` - 获取统计数据
- `GET /api/stats?type=visitors` - 获取独立访客列表
- `DELETE /api/visits` - 清空访问记录（支持按时间范围）

## 环境变量说明

| 变量名 | 必填 | 说明 |
|--------|------|------|
| `DATABASE_URL` | 是 | SQLite 数据库路径 |
| `ADMIN_PASSWORD` | 是 | 管理员登录密码 |
| `SESSION_SECRET` | 是 | 会话加密密钥（至少32位） |
| `NEXT_PUBLIC_APIHZ_ID` | 否 | 天气/一言 API ID |
| `NEXT_PUBLIC_APIHZ_KEY` | 否 | 天气/一言 API Key |

## 许可证

MIT
