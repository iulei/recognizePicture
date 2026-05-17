# FaceRecognizer 开发计划

## 技术栈确认

| 层级 | 技术选型 |
|------|---------|
| 前端框架 | Vue 3 + TypeScript |
| UI 组件库 | Element Plus |
| 样式方案 | Tailwind CSS |
| 状态管理 | Pinia |
| 路由 | Vue Router 4 |
| 构建工具 | Vite |
| 人脸识别 | face-api.js |
| 后端框架 | Node.js + Express |
| 数据库 | SQLite + Prisma |
| 认证 | JWT + bcrypt |

---

## 开发阶段总览

| 阶段 | 名称 | 预计步骤 |
|------|------|---------|
| Phase 1 | 后端基础设施 | 5 步 |
| Phase 2 | 前端基础搭建 | 5 步 |
| Phase 3 | 认证模块 | 3 步 |
| Phase 4 | 人脸检测核心 | 4 步 |
| Phase 5 | 人脸库管理 | 3 步 |
| Phase 6 | 主题切换 + 优化 | 2 步 |
| Phase 7 | 测试 + 部署 | 3 步 |

---

## Phase 1：后端基础设施

### 1.1 初始化后端项目

```
[ ] 创建 face-recognizer-server 目录
[ ] 初始化 npm 项目
[ ] 安装依赖：express, prisma, @prisma/client, bcrypt, jsonwebtoken, cors, dotenv
[ ] 安装开发依赖：typescript, @types/*, ts-node, nodemon
[ ] 配置 tsconfig.json
```

**验证：** `ts-node --version` 正常输出

---

### 1.2 配置 Prisma + SQLite

```
[ ] 初始化 Prisma：npx prisma init --datasource-provider sqlite
[ ] 定义 schema.prisma 数据模型（参考技术规格文档 4.1 节）
[ ] 配置 .env 文件
[ ] 执行 npx prisma db push 生成数据库
```

**关键节点：查看文档**
- 📖 `docs/技术规格文档.md` 第 4 节「数据库设计」
- 📖 `docs/产品需求文档.md` 第 3.4 节「数据存储」

**验证：** `npx prisma studio` 能打开数据库可视化

---

### 1.3 搭建 Express 基础结构

```
[ ] 创建 src/app.ts（Express 应用入口）
[ ] 配置中间件：cors, json-parser, 路由
[ ] 创建 src/server.ts（服务入口）
[ ] 配置 .env PORT=3000
```

**验证：** `npm run dev` 启动后 `curl http://localhost:3000/api` 返回 404（路由未配置，正常）

---

### 1.4 实现 JWT 认证中间件

```
[ ] 创建 src/middleware/auth.ts（JWT 验证中间件）
[ ] 创建 src/utils/jwt.ts（Token 生成/验证工具）
[ ] 创建 src/config/index.ts（配置项）
```

**关键节点：查看文档**
- 📖 `docs/技术规格文档.md` 第 7.1 节「JWT 认证中间件」

**验证：** Postman 发送无 Token 请求返回 401

---

### 1.5 错误处理中间件

```
[ ] 创建 src/middleware/errorHandler.ts
[ ] 统一错误响应格式
```

---

## Phase 2：前端基础搭建

### 2.1 初始化前端项目

```
[ ] 创建 face-recognizer-client 目录
[ ] 使用 Vite 创建 Vue 3 项目：npm create vite@latest
[ ] 选择 Vue + TypeScript
[ ] 安装依赖：element-plus, @element-plus/icons-vue, tailwindcss, postcss, autoprefixer
[ ] 安装 pinia, vue-router, axios, face-api.js
```

**验证：** `npm run dev` 启动 Vite 开发服务器

---

### 2.2 配置 Tailwind CSS

```
[ ] 初始化 Tailwind：npx tailwindcss init -p
[ ] 配置 tailwind.config.js（参考 UI 设计文档 1.1-1.6 节）
[ ] 配置 postcss.config.js
[ ] 添加全局样式入口
```

**关键节点：查看文档**
- 📖 `docs/UI设计文档.md` 第 1 节「设计规范」（色彩、字体、间距、圆角、阴影）

**验证：** 页面能显示 Tailwind 样式

---

### 2.3 配置 Element Plus

```
[ ] 在 main.ts 中引入 Element Plus
[ ] 配置自动导入（unplugin-vue-components）
[ ] 创建 auto-imports.d.ts
```

**验证：** Element Plus 组件能在页面正常渲染

---

### 2.4 配置路由 + 状态管理

```
[ ] 安装配置 vue-router
[ ] 创建 src/router/index.ts（参考技术规格文档 8.1 节）
[ ] 安装配置 pinia
[ ] 创建 src/stores/auth.ts
[ ] 创建 src/stores/face.ts
```

**关键节点：查看文档**
- 📖 `docs/技术规格文档.md` 第 8.1 节「前端路由」

**验证：** 访问 `/login`、`/` 能正常跳转

---

### 2.5 配置 API 服务

```
[ ] 创建 src/services/api.ts（Axios 封装）
[ ] 配置请求拦截器（添加 Token）
[ ] 配置响应拦截器（处理 401）
[ ] 配置 Vite 代理（开发环境）
```

**验证：** 打开浏览器 DevTools Network，API 请求代理到 localhost:3000

---

## Phase 3：认证模块

### 3.1 后端：Auth API

```
[ ] 创建 src/routes/auth.ts
[ ] POST /api/auth/register（注册接口）
[ ] POST /api/auth/login（登录接口）
```

**关键节点：查看文档**
- 📖 `docs/技术规格文档.md` 第 5.1 节「认证 API」

**验证：** Postman 测试注册/登录接口返回正确响应

---

### 3.2 前端：登录/注册页面

```
[ ] 创建 src/views/LoginView.vue
[ ] 创建 src/views/RegisterView.vue
[ ] 创建 src/components/auth/LoginForm.vue
[ ] 创建 src/components/auth/RegisterForm.vue
[ ] 创建 src/composables/useAuth.ts
```

**关键节点：查看文档**
- 📖 `docs/UI设计文档.md` 第 2.1 节「登录页」
- 📖 `docs/UI设计文档.md` 第 2.2 节「注册页」

**验证：** 能成功注册用户并登录

---

### 3.3 前端：路由守卫

```
[ ] 在 router/index.ts 添加 beforeEach 守卫
[ ] 未登录自动跳转 /login
[ ] 登录后自动跳转 /
[ ] 登出功能
```

**验证：** 手动清除 localStorage 后访问 `/` 跳转登录页

---

## Phase 4：人脸检测核心

### 4.1 face-api.js 模型加载

```
[ ] 下载 face-api.js 模型文件到 public/models/
[ ] 创建 src/composables/useFaceApi.ts（模型加载封装）
[ ] 创建 src/composables/useFaceDetector.ts
```

**关键节点：查看文档**
- 📖 `docs/产品需求文档.md` 第 3.2 节「模型选择」

**验证：** 控制台输出"Models loaded"

---

### 4.2 摄像头控制

```
[ ] 创建 src/composables/useCamera.ts
[ ] 摄像头枚举选择
[ ] 实时预览组件 src/components/face/CameraView.vue
```

**验证：** 页面显示摄像头实时画面

---

### 4.3 人脸检测 + 可视化

```
[ ] 创建 src/components/face/FaceCanvas.vue（检测 + 绘制）
[ ] 实现检测框绘制（绿色 #22C55E）
[ ] 实现关键点绘制（黄色点 + 绿色线）
[ ] 实现图片上传组件 src/components/face/ImageUploader.vue
```

**关键节点：查看文档**
- 📖 `docs/UI设计文档.md` 第 1.2 节「人脸检测专用色」

**验证：** 上传图片或开启摄像头能显示人脸框和关键点

---

### 4.4 人脸比对（前后端联调）

```
[ ] 后端：创建 src/utils/faceMatcher.ts（欧氏距离算法）
[ ] 后端：创建 src/routes/faces.ts（POST /api/faces/match）
[ ] 前端：创建 src/composables/useFaceMatcher.ts
[ ] 前端：HomeView.vue 识别模式对接后端 API
```

**关键节点：查看文档**
- 📖 `docs/技术规格文档.md` 第 5.2 节「人脸 API」
- 📖 `docs/技术规格文档.md` 第 7.2 节「人脸比对服务」
- 📖 `docs/技术规格文档.md` 第 7.3 节「人脸比对算法」
- 📖 `docs/产品需求文档.md` 第 2.2.4 节「人脸识别」（阈值 0.6）

**验证：** 上传人脸图片能返回识别结果

---

## Phase 5：人脸库管理

### 5.1 后端：Faces CRUD

```
[ ] GET /api/faces（获取列表）
[ ] POST /api/faces（注册新人脸）
[ ] DELETE /api/faces/:id（删除人脸）
```

**验证：** Postman 测试 CRUD 接口正常

---

### 5.2 前端：注册模式

```
[ ] HomeView.vue 注册 Tab
[ ] src/components/face/FaceRegister.vue（注册表单）
[ ] 对接 POST /api/faces
[ ] 验证人脸库上限 100 人
```

**关键节点：查看文档**
- 📖 `docs/UI设计文档.md` 第 2.4 节「注册模式」

**验证：** 能成功注册人脸并显示在列表中

---

### 5.3 前端：人脸库管理页

```
[ ] 创建 src/views/GalleryView.vue
[ ] 创建 src/components/gallery/FaceList.vue
[ ] 创建 src/components/gallery/FaceCard.vue
[ ] 创建 src/components/gallery/FaceSearch.vue
[ ] 实现删除、搜索功能
```

**关键节点：查看文档**
- 📖 `docs/UI设计文档.md` 第 2.6 节「人脸库管理页」

**验证：** 列表显示正常，搜索/删除功能正常

---

## Phase 6：主题切换 + 优化

### 6.1 深色模式支持

```
[ ] 创建 src/stores/theme.ts（Pinia 主题状态）
[ ] 配置 Element Plus 深色模式变量
[ ] 配置 Tailwind CSS 深色模式
[ ] 添加深浅切换按钮到 Header
[ ] 持久化主题选择（localStorage）
```

**关键节点：查看文档**
- 📖 `docs/UI设计文档.md` 第 1.1 节「设计理念」

**验证：** 点击切换按钮主题变化，刷新后保持

---

### 6.2 UI 细节优化

```
[ ] 检查所有组件状态样式（按钮、输入框、卡片）
[ ] 添加过渡动画
[ ] 优化 FPS 显示
[ ] 添加加载状态
```

**关键节点：查看文档**
- 📖 `docs/UI设计文档.md` 第 2.7 节「组件状态设计」

---

## Phase 7：测试 + 部署

### 7.1 测试

```
[ ] 后端接口测试（使用 Postman）
[ ] 前端功能测试（登录、注册、检测、识别、注册、删除）
[ ] 边界测试（无摄像头、无网络、超时）
```

---

### 7.2 构建 + 部署准备

```
[ ] 后端：npm run build
[ ] 前端：npm run build
[ ] 编写 Nginx 配置文件（参考技术规格文档 10.3 节）
[ ] 编写部署文档
```

**关键节点：查看文档**
- 📖 `docs/技术规格文档.md` 第 10 节「部署方案」

---

### 7.3 项目文档整理

```
[ ] 更新 README.md
[ ] 更新 docs/ 技术规格文档（标记完成状态）
[ ] 添加 .gitignore
```

---

## 总结

| 阶段 | 步骤数 | 关键文档 |
|------|--------|---------|
| Phase 1 | 5 步 | 技术规格文档 4-5 节 |
| Phase 2 | 5 步 | UI设计文档 1 节、技术规格文档 8.1 节 |
| Phase 3 | 3 步 | UI设计文档 2.1-2.2 节、技术规格文档 5.1 节 |
| Phase 4 | 4 步 | 产品需求文档 3.2 节、技术规格文档 5.2/7.2/7.3 节 |
| Phase 5 | 3 步 | UI设计文档 2.4/2.6 节、技术规格文档 5.2 节 |
| Phase 6 | 2 步 | UI设计文档 1.1/2.7 节 |
| Phase 7 | 3 步 | 技术规格文档 10 节 |

**总计：25 个步骤**

---

*计划版本: v1.0*
*创建日期: 2026-05-17*
*技术栈：Vue 3 + Element Plus + Tailwind CSS | Node.js + Express + Prisma + SQLite*
