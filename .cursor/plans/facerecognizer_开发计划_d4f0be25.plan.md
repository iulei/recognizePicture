---
name: FaceRecognizer 开发计划
overview: 从零开始开发 FaceRecognizer 浏览器端人脸识别应用，包含项目初始化、组件开发、核心功能实现等阶段
todos:
  - id: phase1-init
    content: 阶段一：项目初始化（Vite + React + TypeScript + Tailwind + shadcn/ui）
    status: pending
  - id: phase2-infrastructure
    content: 阶段二：核心基础设施（工具函数、类型定义、数据库、认证服务）
    status: pending
  - id: phase3-services
    content: 阶段三：核心服务（face-api.js 封装 + Hooks + Store）
    status: pending
  - id: phase4-components
    content: 阶段四：UI组件开发（shadcn/ui 组件 + 布局 + 业务组件）
    status: pending
  - id: phase5-pages
    content: 阶段五：页面开发（路由配置 + 4个页面组件）
    status: pending
  - id: phase6-deploy
    content: 阶段六：测试与部署
    status: pending
isProject: false
---

# FaceRecognizer 开发计划

## 阶段一：项目初始化

### 1.1 创建 Vite + React + TypeScript 项目
- 创建 `face-recognizer` 目录
- 初始化 Vite 项目：`npm create vite@latest face-recognizer -- --template react-ts`
- 安装核心依赖

**参考文档**：[技术规格文档.md - 第2章 依赖包清单](docs/技术规格文档.md#2-依赖包清单)

### 1.2 配置 Tailwind CSS + shadcn/ui
- 安装 Tailwind CSS 相关包
- 配置 `tailwind.config.ts` 深色模式
- 配置 `components.json`（shadcn/ui 配置）
- 安装 shadcn/ui CLI

**参考文档**：[技术规格文档.md - 第5章 组件库配置](docs/技术规格文档.md#5-组件库配置-shadcnui)

### 1.3 安装 face-api.js 模型
- 下载 face-api.js 模型文件到 `public/models/`
- 模型列表：tiny_face_detector、face_landmark_68_tiny、face_recognition

**参考文档**：[技术规格文档.md - 第10章 模型文件说明](docs/技术规格文档.md#10-模型文件说明)

---

## 阶段二：核心基础设施

### 2.1 工具函数库
- `src/lib/utils.ts` - cn 函数、Tailwind 类名合并
- `src/lib/crypto.ts` - SHA-256 密码加密

**参考文档**：[技术规格文档.md - 4.1 & 11.1 节](docs/技术规格文档.md#411-face-apijs-服务封装)

### 2.2 TypeScript 类型定义
- `src/types/user.ts` - User 类型
- `src/types/face.ts` - FaceRecord、DetectedFace 类型

**参考文档**：[产品需求文档.md - 3.2 数据结构](docs/产品需求文档.md#32-数据结构)

### 2.3 Dexie.js 数据库层
- `src/services/db.ts` - 数据库初始化、表定义、CRUD 操作
- 用户表和人脸记录表

**参考文档**：[技术规格文档.md - 4.2 数据库设计](docs/技术规格文档.md#42-数据库设计-dexiejs)

### 2.4 认证服务
- `src/services/auth.ts` - Token 管理、登录/注册/登出
- `src/stores/authStore.ts` - Zustand 认证状态

**参考文档**：[技术规格文档.md - 4.3 & 4.4 节](docs/技术规格文档.md#43-认证服务)

---

## 阶段三：核心服务

### 3.1 face-api.js 封装
- `src/services/faceApi.ts` - 模型加载、检测、特征提取
- 支持按需加载不同模型

**参考文档**：[技术规格文档.md - 4.1 face-api.js 服务封装](docs/技术规格文档.md#41-face-apijs-服务封装)

### 3.2 face-api.js Hooks
- `src/hooks/useCamera.ts` - 摄像头控制
- `src/hooks/useFaceDetector.ts` - 人脸检测
- `src/hooks/useFaceMatcher.ts` - 人脸比对
- `src/hooks/useFaceDatabase.ts` - 人脸库操作

**参考文档**：[技术规格文档.md - 第8章 核心 Hooks 设计](docs/技术规格文档.md#8-核心-hooks-设计)

### 3.3 face-api.js Store
- `src/stores/faceStore.ts` - 检测状态、模式切换、显示选项

**参考文档**：[技术规格文档.md - 4.4 Zustand 状态管理](docs/技术规格文档.md#44-zustand-状态管理)

---

## 阶段四：UI 组件开发

### 4.1 shadcn/ui 基础组件
安装以下组件：
- Button, Input, Label, Card
- Tabs, Dialog, DropdownMenu
- Checkbox, Switch, Select
- Avatar, Progress, Toast

**参考文档**：[技术规格文档.md - 5.2 基础组件清单](docs/技术规格文档.md#52-基础组件清单)

### 4.2 布局组件
- `src/components/layout/Header.tsx` - 顶部导航栏
- `src/components/layout/ThemeToggle.tsx` - 主题切换按钮

**参考文档**：[UI Demo - demo-home.html](assets/design/demo-home.html)

### 4.3 认证组件
- `src/components/auth/LoginForm.tsx` - 登录表单
- `src/components/auth/RegisterForm.tsx` - 注册表单

**参考文档**：[UI Demo - demo-login.html](assets/design/demo-login.html)

### 4.4 人脸识别组件
- `src/components/face/FaceCanvas.tsx` - 人脸检测画布
- `src/components/face/CameraView.tsx` - 摄像头预览
- `src/components/face/ImageUploader.tsx` - 图片上传

**参考文档**：[UI Demo - demo-home.html](assets/design/demo-home.html)

### 4.5 人脸库管理组件
- `src/components/gallery/FaceGrid.tsx` - 人脸卡片网格
- `src/components/gallery/FaceSearch.tsx` - 搜索框

**参考文档**：[UI Demo - demo-gallery.html](assets/design/demo-gallery.html)

---

## 阶段五：页面开发

### 5.1 路由配置
- `src/App.tsx` - 路由和受保护路由

**参考文档**：[技术规格文档.md - 第7章 路由配置](docs/技术规格文档.md#7-路由配置)

### 5.2 页面组件
- `src/pages/LoginPage.tsx` - 登录页
- `src/pages/RegisterPage.tsx` - 注册页
- `src/pages/HomePage.tsx` - 首页（检测/注册/识别 Tab）
- `src/pages/GalleryPage.tsx` - 人脸库管理页

**参考文档**：[UI Demo](assets/design/)

---

## 阶段六：测试与部署

### 6.1 功能测试
- 用户注册/登录流程
- 人脸检测（摄像头/图片）
- 人脸注册
- 人脸识别
- 人脸库管理（搜索/删除）

### 6.2 部署配置
- `npm run build` 构建
- 静态文件部署

**参考文档**：[技术规格文档.md - 第14章 部署方案](docs/技术规格文档.md#14-部署方案)

---

## 开发顺序建议

```
阶段一(项目初始化) 
    ↓
阶段二(核心基础设施) 
    ↓
阶段三(核心服务) 
    ↓
阶段四(UI组件) 
    ↓
阶段五(页面开发) 
    ↓
阶段六(测试部署)
```

---

## 关键确认点

| 项目 | 确认值 |
|------|--------|
| 识别阈值 | 0.6 |
| 人脸库上限 | 100 人 |
| Token 有效期 | 7 天 |
| 主题 | 浅色 + 深色切换 |