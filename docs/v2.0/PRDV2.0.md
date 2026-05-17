# FaceRecognizer V2.0 - 拍照功能需求文档

## 1. 功能概述

### 1.1 功能名称
摄像头拍照模块 (Camera Capture Module)

### 1.2 功能定位
为用户提供实时摄像头预览、人脸图像捕获能力，支持检测、注册、识别三种业务场景的图片采集。

### 1.3 用户场景

| 场景 | 描述 | 图片用途 |
|------|------|----------|
| 检测模式 | 用户通过拍照截取单帧图像，发送给后端进行人脸检测 | 上传分析 |
| 注册模式 | 用户拍照获取人脸照片，录入人脸库 | 人脸注册 |
| 识别模式 | 用户拍照后与库中人脸比对，返回识别结果 | 人脸比对 |

---

## 2. 用户交互流程

### 2.1 主流程

```
┌─────────────────────────────────────────────────────────────────┐
│                      摄像头初始化                                │
│  ┌──────────┐    ┌──────────┐    ┌──────────┐    ┌──────────┐   │
│  │ 请求权限  │ -> │ 加载设备  │ -> │ 启动预览  │ -> │ 显示画面  │   │
│  └──────────┘    └──────────┘    └──────────┘    └──────────┘   │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                       用户拍照操作                               │
│                         点击拍照                                  │
│                          │                                       │
│                          ▼                                       │
│                  ┌──────────────┐                                 │
│                  │  截取当前帧  │                                 │
│                  │ Canvas转码  │                                 │
│                  └──────────────┘                                 │
│                          │                                       │
│                          ▼                                       │
│              ┌────────────────────────┐                          │
│              │  生成 Base64 图片数据   │                          │
│              └────────────────────────┘                          │
└─────────────────────────────────────────────────────────────────┘
```

### 2.2 异常流程

| 异常情况 | 用户提示 | 处理方式 |
|----------|----------|----------|
| 摄像头权限被拒绝 | "请允许访问摄像头" | 显示重试按钮，引导用户到浏览器设置开启 |
| 未检测到摄像头 | "未找到摄像头设备" | 提示检查设备连接 |
| 摄像头被占用 | "摄像头被其他应用占用" | 提示关闭其他应用后重试 |
| 浏览器不支持 | "当前浏览器不支持摄像头功能" | 提示使用 Chrome/Firefox/Edge |

---

## 3. UI/UX 设计规格

### 3.1 布局结构

```
┌────────────────────────────────────────────────────────────┐
│ [摄像头选择器]  (如果检测到多个摄像头)                       │
├────────────────────────────────────────────────────────────┤
│                                                            │
│                    实时视频预览区域                          │
│                                                            │
│                      ┌──────────┐                          │
│                      │ 人脸框   │  (可配置显示)            │
│                      │  · · ·   │  (关键点)               │
│                      └──────────┘                          │
│                                                            │
├────────────────────────────────────────────────────────────┤
│                       ●                                     │
│                    拍照按钮                                  │
└────────────────────────────────────────────────────────────┘
```

### 3.2 组件规格

#### 3.2.1 视频预览区域
- **容器**: 响应式宽度，高度自动 (16:9 或 4:3 自适应)
- **背景**: `#e5e7eb` (浅灰) 或深色模式对应色
- **圆角**: `8px`
- **视频**: `object-fit: cover` 全覆盖
- **状态**:
  - 加载中: 显示 spinner + "正在启动摄像头..."
  - 错误: 显示错误图标 + 提示文字 + 重试按钮
  - 空闲: 显示摄像头图标 + "点击启动摄像头"

#### 3.2.2 拍照按钮
- **尺寸**: 64px × 64px
- **外圈**: 白色 4px 边框
- **内圈**: 红色填充，圆角 50%
- **悬停**: 缩放 1.05x，外圈变蓝
- **按下**: 缩放 0.95x

#### 3.2.3 摄像头选择器
- **位置**: 预览区域左上角
- **样式**: 半透明背景，毛玻璃效果
- **触发**: 下拉选择

#### 3.2.4 人脸检测框 (可选)
- **边框**: 3px 实线，`#22c55e` (绿色)
- **圆角**: 8px
- **动画**: pulse 2s infinite (透明度 0.7-1.0)

#### 3.2.5 人脸关键点 (可选)
- **样式**: 8px 圆点，`#3b82f6` (蓝色)
- **数量**: 5 个点 (双眼、鼻尖、嘴角)
- **动画**: blink 1.5s infinite

---

## 4. 功能详细规格

### 4.1 摄像头管理

#### 4.1.1 设备枚举
- 调用 `navigator.mediaDevices.enumerateDevices()` 获取设备列表
- 过滤 `kind === 'videoinput'` 的设备
- 按 `deviceId` 去重

#### 4.1.2 权限请求
- 使用 `navigator.mediaDevices.getUserMedia()` 请求权限
- 优先请求后置摄像头，移动端需指定 `facingMode`

#### 4.1.3 视频约束
```javascript
{
  video: {
    width: { ideal: 1280 },
    height: { ideal: 720 },
    facingMode: 'user',        // 前置摄像头
    frameRate: { ideal: 30 }    // 期望帧率
  }
}
```

#### 4.1.4 设备切换
- 检测到设备变化时 (`devicechange` 事件)，重新枚举设备
- 切换设备时需先停止当前流，再启动新流

### 4.2 拍照功能

#### 4.2.1 截图原理
1. 创建隐藏的 `<canvas>` 元素
2. 使用 `canvas.getContext('2d').drawImage()` 将 video 当前帧绘制到 canvas
3. 调用 `canvas.toDataURL('image/jpeg', 0.92)` 输出 Base64

#### 4.2.2 输出规格
| 参数 | 值 | 说明 |
|------|-----|------|
| 格式 | JPEG | 平衡质量和体积 |
| 质量 | 0.92 | 92% 压缩率 |
| 尺寸 | 原始分辨率 | 不缩放，保持清晰度 |
| 数据 | Base64 | 可直接用于 API 传输 |

#### 4.2.3 性能考虑
- 截图操作应在主线程执行，避免阻塞 UI
- 大图片可考虑压缩后上传
- 连续拍照时适当限制频率

### 4.3 生命周期管理

#### 4.3.1 组件挂载
1. 枚举可用摄像头
2. 自动启动默认摄像头
3. 渲染视频预览

#### 4.3.2 组件卸载
1. 停止所有视频轨道 (`track.stop()`)
2. 释放 MediaStream
3. 清空 video.srcObject

---

## 5. 接口设计

### 5.1 Props (父组件传入)

```typescript
interface CameraCaptureProps {
  /** 是否显示人脸检测框 */
  showFaceBox?: boolean
  /** 是否显示人脸关键点 */
  showKeypoints?: boolean
  /** 默认摄像头 ID */
  defaultCameraId?: string
}
```

### 5.2 Events (组件触发)

```typescript
interface CameraCaptureEvents {
  /** 拍照完成事件，返回图片 Base64 数据 */
  capture: (dataUrl: string) => void
  /** 摄像头启动成功 */
  cameraReady: () => void
  /** 摄像头错误 */
  error: (error: Error) => void
}
```

### 5.3 组件方法 (通过 ref 调用)

```typescript
interface CameraCaptureExpose {
  /** 启动指定摄像头 */
  startCamera(deviceId?: string): Promise<void>
  /** 停止摄像头 */
  stopCamera(): void
  /** 执行拍照 */
  capture(): void
  /** 切换摄像头 */
  switchCamera(): void
}
```

### 5.4 组件使用示例

```vue
<template>
  <CameraCapture
    ref="cameraRef"
    :showFaceBox="true"
    :showKeypoints="false"
    @capture="handleImageCapture"
    @error="handleCameraError"
  />
</template>

<script setup>
import { ref } from 'vue'
import CameraCapture from '@/components/camera/CameraCapture.vue'

const cameraRef = ref()

function handleImageCapture(dataUrl) {
  // dataUrl: "data:image/jpeg;base64,/9j/4AAQ..."
  console.log('Captured image length:', dataUrl.length)
}

function handleCameraError(error) {
  console.error('Camera error:', error.message)
}

// 调用拍照
function takePhoto() {
  cameraRef.value.capture()
}
</script>
```

---

## 6. 技术实现要求

### 6.1 浏览器兼容性

| 功能 | Chrome | Firefox | Safari | Edge |
|------|--------|---------|--------|------|
| getUserMedia | 53+ | 36+ | 11+ | 12+ |
| enumerateDevices | 45+ | 51+ | 14.1+ | 12+ |
| 设备切换 | 53+ | 36+ | 11+ | 12+ |

### 6.2 权限说明

| 权限 | 说明 |
|------|------|
| 摄像头 | 必须，用户授权后生效 |
| HTTPS | 生产环境必须使用 HTTPS |

### 6.3 安全限制

- 仅支持 **同源** 或 **HTTPS** 页面调用
- localhost 在开发模式下不受限制
- 必须用户交互后 (如点击) 才能触发 `getUserMedia`

---

## 7. 待扩展功能 (V2.1)

- [ ] 人脸框跟随检测结果动态定位
- [ ] 眨眼/点头等活体检测提示
- [ ] 拍照声音反馈
- [ ] 连续拍照队列
- [ ] 图片裁剪工具
- [ ] 前置/后置摄像头切换按钮

---

## 8. 参考资料

- [MDN: MediaDevices.getUserMedia()](https://developer.mozilla.org/zh-CN/docs/Web/API/MediaDevices/getUserMedia)
- [MDN: enumerateDevices()](https://developer.mozilla.org/zh-CN/docs/Web/API/MediaDevices/enumerateDevices)
- [W3C: Media Capture and Streams](https://www.w3.org/TR/mediacapture-streams/)

---

*文档版本: V2.0*
*创建日期: 2026-05-17*
*作者: CompileByAI*

---

## 9. V2.0 迭代改动清单 (2026-05-17)

### 9.1 新增文件

| 文件路径 | 说明 |
|---------|------|
| `scripts/start-dev.bat` | 开发服务器启动脚本 (CMD) |
| `scripts/stop-dev.bat` | 开发服务器关闭脚本 (CMD) |
| `.cursor/plans/facerecognizer_v2.0_拍照功能开发_30d2b411.plan.md` | 开发计划文档 |

### 9.2 修改文件

| 文件路径 | 改动内容 |
|---------|----------|
| `docs/v2.0/开发计划_PRDV2.0.md` | 新增详细开发计划（15步） |
| `docs/v2.0/PRDV2.0.md` | 补充完整的需求文档结构 |

### 9.3 功能完成情况

**Phase 0-4 全部完成（15 步）**
- 摄像头组件接口完善（Props/Events/Methods）
- 设备枚举与生命周期管理
- 拍照功能与 UI 优化
- HomeView 集成（检测/注册模式）
- 异常处理覆盖

### 9.4 注意事项

- 开发服务器启动：`scripts\start-dev.bat`
- 关闭服务器：`scripts\stop-dev.bat`（会关闭所有 Node 进程）
- 本次迭代**不含后端联调**，API 对接待 V2.1 实现
