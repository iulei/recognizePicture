<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { ElMessage } from 'element-plus'
import type {
  CameraCaptureProps,
  CameraCaptureEmits,
  CameraCaptureExpose,
  CameraError
} from '@/types/camera'

const props = withDefaults(defineProps<CameraCaptureProps>(), {
  showFaceBox: true,
  showKeypoints: false,
  defaultCameraId: ''
})

const emit = defineEmits<CameraCaptureEmits>()

const videoRef = ref<HTMLVideoElement | null>(null)
const canvasRef = ref<HTMLCanvasElement | null>(null)
const stream = ref<MediaStream | null>(null)
const isActive = ref(false)
const error = ref<string | null>(null)
const availableCameras = ref<MediaDeviceInfo[]>([])
const selectedCameraId = ref<string>('')

const isLoading = ref(false)
const lastCaptureTime = ref(0)
const CAPTURE_INTERVAL = 2000 // 拍照间隔 2 秒

// 状态
type CameraStatus = 'idle' | 'loading' | 'active' | 'error'
const status = ref<CameraStatus>('idle')

// 摄像头切换索引
const cameraIndex = ref(0)

// 设备变化监听器
function handleDeviceChange() {
  loadCameras()
}

// 获取错误类型
function getErrorType(error: Error): CameraError['type'] {
  if (error.name === 'NotAllowedError') return 'permission-denied'
  if (error.name === 'NotFoundError') return 'not-found'
  if (error.name === 'NotReadableError') return 'device-in-use'
  return 'unknown'
}

// 创建错误对象
function createCameraError(error: Error): CameraError {
  return {
    type: getErrorType(error),
    message: error.message,
    originalError: error
  }
}

async function loadCameras() {
  try {
    // 先请求一次权限获取设备列表
    const tempStream = await navigator.mediaDevices.getUserMedia({ video: true })
    tempStream.getTracks().forEach(track => track.stop())

    const devices = await navigator.mediaDevices.enumerateDevices()
    // 去重
    const seen = new Set<string>()
    availableCameras.value = devices
      .filter(d => d.kind === 'videoinput' && !seen.has(d.deviceId) && seen.add(d.deviceId))
  } catch (e) {
    console.error('Failed to load cameras:', e)
  }
}

async function startCamera(deviceId?: string) {
  isLoading.value = true
  error.value = null
  status.value = 'loading'

  try {
    stopCamera()

    const constraints: MediaStreamConstraints = {
      video: deviceId
        ? { deviceId: { exact: deviceId }, width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30 } }
        : { width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30 } }
    }

    stream.value = await navigator.mediaDevices.getUserMedia(constraints)

    if (videoRef.value) {
      videoRef.value.srcObject = stream.value
      await videoRef.value.play()
    }

    isActive.value = true
    status.value = 'active'

    // 触发摄像头就绪事件
    emit('cameraReady')
  } catch (e: any) {
    const cameraError = createCameraError(e)
    error.value = getErrorMessage(cameraError.type)
    status.value = 'error'
    emit('error', cameraError)

    if (cameraError.type === 'permission-denied') {
      ElMessage.warning('请允许访问摄像头')
    } else if (cameraError.type === 'not-found') {
      ElMessage.error('未找到摄像头')
    } else {
      ElMessage.error('无法启动摄像头')
    }
  } finally {
    isLoading.value = false
  }
}

// 获取错误提示消息
function getErrorMessage(type: CameraError['type']): string {
  switch (type) {
    case 'permission-denied':
      return '摄像头权限被拒绝，请在浏览器设置中允许访问摄像头'
    case 'not-found':
      return '未找到摄像头设备'
    case 'device-in-use':
      return '摄像头被其他应用占用，请关闭后重试'
    case 'not-supported':
      return '当前浏览器不支持摄像头功能，请使用 Chrome/Firefox/Edge'
    default:
      return '无法启动摄像头'
  }
}

function stopCamera() {
  if (stream.value) {
    stream.value.getTracks().forEach(track => track.stop())
    stream.value = null
  }
  isActive.value = false
  status.value = 'idle'
}

// 拍照闪烁效果
const videoContainerRef = ref<HTMLDivElement | null>(null)

function capture() {
  const now = Date.now()
  if (now - lastCaptureTime.value < CAPTURE_INTERVAL) {
    ElMessage.warning('操作太频繁，请稍后再试')
    return
  }

  if (!videoRef.value || !canvasRef.value || !isActive.value) return

  lastCaptureTime.value = now

  // 触发动画
  if (videoContainerRef.value) {
    videoContainerRef.value.classList.add('flash')
    setTimeout(() => {
      videoContainerRef.value?.classList.remove('flash')
    }, 150)
  }

  const canvas = canvasRef.value
  const video = videoRef.value

  canvas.width = video.videoWidth
  canvas.height = video.videoHeight

  const ctx = canvas.getContext('2d')
  if (!ctx) return

  ctx.drawImage(video, 0, 0)
  const dataUrl = canvas.toDataURL('image/jpeg', 0.92)

  emit('capture', dataUrl)
}

// 切换到下一个摄像头
async function switchCamera() {
  if (availableCameras.value.length <= 1) return

  cameraIndex.value = (cameraIndex.value + 1) % availableCameras.value.length
  const nextCamera = availableCameras.value[cameraIndex.value]

  await startCamera(nextCamera.deviceId)
}

// 获取当前状态
function getStatus(): CameraStatus {
  return status.value
}

function handleCameraChange(event: Event) {
  const target = event.target as HTMLSelectElement
  selectedCameraId.value = target.value
  startCamera(target.value)
}

onMounted(() => {
  // 监听设备变化
  navigator.mediaDevices.addEventListener('devicechange', handleDeviceChange)
  loadCameras()
  startCamera(props.defaultCameraId || undefined)
})

onUnmounted(() => {
  // 移除设备变化监听
  navigator.mediaDevices.removeEventListener('devicechange', handleDeviceChange)
  stopCamera()
})

defineExpose<CameraCaptureExpose>({
  startCamera,
  stopCamera,
  capture,
  switchCamera,
  getStatus
})
</script>

<template>
  <div class="camera-capture">
    <!-- 摄像头选择器 -->
    <div v-if="availableCameras.length > 1" class="camera-selector">
      <el-select
        v-model="selectedCameraId"
        placeholder="选择摄像头"
        size="small"
        @change="handleCameraChange"
      >
        <el-option
          v-for="camera in availableCameras"
          :key="camera.deviceId"
          :label="camera.label || `摄像头 ${availableCameras.indexOf(camera) + 1}`"
          :value="camera.deviceId"
        />
      </el-select>
    </div>

    <!-- 视频预览 -->
    <div ref="videoContainerRef" class="video-container">
      <video
        ref="videoRef"
        class="video-preview"
        :class="{ active: isActive }"
        autoplay
        playsinline
        muted
      />

      <!-- 加载状态 -->
      <div v-if="isLoading" class="overlay loading">
        <div class="spinner"></div>
        <span>正在启动摄像头...</span>
      </div>

      <!-- 错误状态 -->
      <div v-else-if="error" class="overlay error">
        <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/>
          <line x1="2" y1="2" x2="22" y2="22"/>
        </svg>
        <p>{{ error }}</p>
        <el-button size="small" @click="startCamera(selectedCameraId)">重试</el-button>
      </div>

      <!-- 占位符 -->
      <div v-else-if="!isActive" class="overlay placeholder">
        <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/>
          <circle cx="12" cy="13" r="3"/>
        </svg>
        <p>点击启动摄像头</p>
      </div>

      <!-- 人脸检测框 -->
      <div v-if="isActive && showFaceBox" class="face-box"></div>

      <!-- 人脸关键点 -->
      <div v-if="isActive && showKeypoints" class="keypoints">
        <div class="keypoint left-eye"></div>
        <div class="keypoint right-eye"></div>
        <div class="keypoint nose"></div>
        <div class="keypoint left-mouth"></div>
        <div class="keypoint right-mouth"></div>
      </div>
    </div>

    <!-- 隐藏的 Canvas -->
    <canvas ref="canvasRef" class="hidden-canvas" />

    <!-- 拍照按钮 -->
    <div v-if="isActive" class="capture-controls">
      <button class="capture-btn" @click="capture">
        <div class="capture-btn-inner"></div>
      </button>
    </div>
  </div>
</template>

<style scoped>
.camera-capture {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.camera-selector {
  position: absolute;
  top: 0.75rem;
  left: 0.75rem;
  z-index: 10;
  background: hsl(var(--card) / 0.9);
  backdrop-filter: blur(8px);
  border-radius: var(--radius);
  padding: 0.25rem;
}

.video-container {
  flex: 1;
  position: relative;
  background: hsl(var(--muted));
  border-radius: var(--radius);
  overflow: hidden;
}

.video-preview {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: none;
}

.video-preview.active {
  display: block;
}

.overlay {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  color: hsl(var(--muted-foreground));
}

.overlay.placeholder svg {
  opacity: 0.5;
}

.overlay.error {
  background: hsl(var(--destructive) / 0.1);
  color: hsl(var(--destructive));
}

.spinner {
  width: 40px;
  height: 40px;
  border: 3px solid hsl(var(--border));
  border-top-color: hsl(var(--primary));
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.face-box {
  position: absolute;
  width: 140px;
  height: 170px;
  border: 3px solid hsl(var(--success));
  border-radius: 8px;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  pointer-events: none;
  animation: pulse 2s infinite;
}

.keypoints {
  position: absolute;
  width: 140px;
  height: 170px;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  pointer-events: none;
}

.keypoint {
  position: absolute;
  width: 8px;
  height: 8px;
  background: hsl(var(--warning));  /* 黄色 #EAB308 */
  border-radius: 50%;
  animation: blink 1.5s infinite;
}

.keypoint.left-eye {
  top: 35%;
  left: 25%;
}

.keypoint.right-eye {
  top: 35%;
  right: 25%;
}

.keypoint.nose {
  top: 50%;
  left: 50%;
  transform: translateX(-50%);
}

.keypoint.left-mouth {
  bottom: 30%;
  left: 35%;
}

.keypoint.right-mouth {
  bottom: 30%;
  right: 35%;
}

.capture-controls {
  display: flex;
  justify-content: center;
  padding: 1rem 0;
}

.capture-btn {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: white;
  border: 4px solid hsl(var(--border));
  padding: 4px;
  cursor: pointer;
  transition: transform 200ms ease-in-out, border-color 200ms ease-in-out;
}

.capture-btn:hover {
  transform: scale(1.05);
  border-color: hsl(var(--primary));
}

.capture-btn:active {
  transform: scale(0.95);
}

.capture-btn-inner {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background: hsl(var(--destructive));
  transition: background 200ms ease-in-out;
}

.capture-btn:hover .capture-btn-inner {
  background: hsl(0 84% 50%);
}

/* 拍照闪烁效果 */
@keyframes flash {
  0% { opacity: 1; }
  50% { opacity: 0.3; }
  100% { opacity: 1; }
}

.video-container.flash {
  animation: flash 150ms ease-out;
}

.hidden-canvas {
  display: none;
}
</style>
