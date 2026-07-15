# skyboom-web · 天舶重工 企业官网

> 参照 [skyboom.cn](http://en.skyboom.cn/) 风格打造的**高空作业设备制造商企业官网**前台，
> 对接后端 [`skyboom-server`](https://github.com/xrlnewman/skyboom-server)，内容由后台 [`skyboom-admin`](https://github.com/xrlnewman/skyboom-admin) 管理。

**多语言（当前开放 中文 / English；俄语·阿拉伯语框架已就绪待译，含阿语 RTL）**、响应式、SEO，现代工程制造业视觉（工程橙 #FF6A00）。

---

## 三仓关系

| 仓库 | 职责 |
|---|---|
| [`skyboom-web`](https://github.com/xrlnewman/skyboom-web)（本仓） | 面向访客的企业官网前台，从 API 读取并展示公开内容 |
| [`skyboom-admin`](https://github.com/xrlnewman/skyboom-admin) | 运营人员使用的 CMS，通过管理 API 维护官网内容 |
| [`skyboom-server`](https://github.com/xrlnewman/skyboom-server) | Laravel API、鉴权/RBAC、数据持久化及演示数据 |

内容流向为 `skyboom-admin → skyboom-server → skyboom-web`；两个前端均只与 API 通信，彼此不直接连接。

---

## 技术栈

| 分类 | 选型 |
|---|---|
| 框架 | **Vue 3** + `<script setup>` |
| 构建 | **Vite** |
| 路由 | Vue Router（history） |
| 多语言 | **vue-i18n**（中/英/俄/阿，`?lang=` 同步后端本地化，阿语自动 `dir=rtl`） |
| 请求 | Axios（统一信封解析 + 自动注入语言） |
| 样式 | 原生 CSS + 设计令牌（工程橙主色、卡片阴影、hover 动效、响应式） |

---

## 功能模块

- **首页**：Hero 自动轮播 + 数据墙（动效数字）+ 产品分类 + 为何选我们 + 案例中心 + 新闻中心
- **产品中心**：分类筛选 + 产品卡网格 + 分页；**产品详情**（图册切换 / 规格参数表 / 富文本详情 / 相关产品 / 联系询价）
- **新闻 / 案例**：列表 + 详情（富文本 / 浏览量 / 上一篇·下一篇；案例含项目类型·地点·设备）
- **关于我们 / 服务支持**：CMS 富文本 + 数据墙 / 服务项
- **联系我们**：联系方式 + 社交 + 地图占位 + **留言表单**（校验 + 提交询盘）
- **全站**：顶部导航 + 语言切换 + 搜索、页脚（公司信息/社交/备案）、面包屑、移动端汉堡菜单、SEO 标题随路由/语言更新

---

## 功能截图

### 首页（桌面 中文 / English / العربية RTL）
| 中文 | English | العربية（RTL） |
|---|---|---|
| ![首页中文](docs/screenshots/01-home-desktop-zh.png) | ![首页英文](docs/screenshots/04-home-desktop-en.png) | ![首页阿语RTL](docs/screenshots/05-home-desktop-ar-rtl.png) |

### 内页
| 产品详情 | 新闻列表 | 案例列表 |
|---|---|---|
| ![产品详情](docs/screenshots/web-product-detail-desktop-zh.png) | ![新闻列表](docs/screenshots/web-news-list.png) | ![案例列表](docs/screenshots/web-cases-list.png) |

| 关于我们 | 联系我们 | 移动端 |
|---|---|---|
| ![关于](docs/screenshots/web-about.png) | ![联系](docs/screenshots/web-contact.png) | ![移动端首页](docs/screenshots/02-home-mobile-zh.png) |

---

## 目录结构

```
src/
├─ i18n/ + locales/{zh,en,ru,ar}.js   多语言文案（中英填满，俄阿英文占位待译）
├─ utils/request.js                   信封解析 + 自动带 ?lang=
├─ composables/useSettings.js         站点配置共享
├─ components/   AppHeader / AppFooter / LangSwitcher / StatCounter
├─ layouts/DefaultLayout.vue          Header + view + Footer
└─ views/        Home / Products / ProductDetail / News / Cases / ArticleDetail / About / Service / Contact
```

## 快速开始

```bash
pnpm install
# vite.config.js 已把 /api 代理到后端 127.0.0.1:8002
pnpm dev --port 5281
pnpm build
```

## 生产部署

### 1. 构建

```bash
pnpm install
pnpm build                 # 产物在 dist/
```

> 接口地址由 `VITE_API_BASE` 控制，未设置时回退到相对 `/api`。生产可使用同源 Nginx 反代 `/api`（见下），分域名时则在 `.env.production` 配置公开 API 地址并在后端放行 CORS。Vite 环境变量会进入前端产物，禁止写入密钥。

### 2. Nginx（**history 路由必须 try_files 兜底** + 反代 /api）

官网是 **history 路由**（`createWebHistory`），直接访问 `/products/1`、`/about` 等深链时，Nginx 必须把未命中的路径回退到 `index.html`，否则刷新/直达会 404：

```nginx
server {
    listen 80; server_name www.your-domain.com your-domain.com;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;
    server_name www.your-domain.com your-domain.com;
    root /www/wwwroot/skyboom-web/dist;
    index index.html;

    ssl_certificate     /etc/nginx/ssl/web.pem;
    ssl_certificate_key /etc/nginx/ssl/web.key;

    # ★ 关键：SPA history 路由兜底，深链/刷新不 404
    location / { try_files $uri $uri/ /index.html; }
    location /assets/ { expires 30d; access_log off; }   # 构建产物带 hash，可长缓存

    # 同源反代到后端 API + 上传图片，免跨域
    location /api/     { proxy_pass http://127.0.0.1:8002; proxy_set_header Host $host; client_max_body_size 20m; }
    location /storage/ { proxy_pass http://127.0.0.1:8002; }
}
```

### 3. 多语言上线说明

- **当前前台只开放 中文 / English**（语言切换里只有这两项）；俄语·阿拉伯语框架/RTL/messages 都已就绪但**暂未开放**。恢复方法：把 `src/i18n/index.js` 的 `SUPPORTED_LOCALES` 里 ru/ar 两行取消注释、并补 `src/locales/ru.js`、`ar.js` 真实翻译；后台 `I18nInput.vue`/`I18nRichEditor.vue` 的 `LOCALES` 同样取消注释即可恢复四语编辑。
- 内容（产品/新闻/案例文案）由后台 [`skyboom-admin`](https://github.com/xrlnewman/skyboom-admin) 维护多语言，前台按访客语言展示。
- **SEO**：当前 SPA 已做 `title` 随路由/语言更新；若需爬虫友好的服务端渲染，建议后续迁 **Nuxt 3**（Vue 同源）做 SSR/SSG。

---

## 许可证

源代码以 [MIT License](LICENSE) 开源。

“天舶重工 / Skyboom”名称、商标、徽标、产品图片及截图等品牌素材不在 MIT License 授权范围；相关权利归各自权利人所有，复用前请另行取得许可。

---

配套：[`skyboom-server`](https://github.com/xrlnewman/skyboom-server)（后端 API） · [`skyboom-admin`](https://github.com/xrlnewman/skyboom-admin)（后台 CMS）
