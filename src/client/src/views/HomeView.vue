<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useThemeStore } from '@/stores/theme'
import { useAuthStore } from '@/stores/auth'
import AppHeader from '@/components/layout/AppHeader.vue'
import CameraCapture from '@/components/camera/CameraCapture.vue'

type Mode = 'detect' | 'register' | 'recognize'

const router = useRouter()
const themeStore = useThemeStore()
const authStore = useAuthStore()

const currentMode = ref<Mode>('detect')
const showFaceBox = ref(true)
const showKeypoints = ref(true)
const fps = ref(28)
const faceCount = ref(1)
const confidence = ref(98.5)
const faceUsed = ref(15)
const maxFaces = ref(100)

// 检测模式状态
const detecting = ref(false)

// 注册模式状态
const registerForm = ref({
  name: ''
})
const detectedFaceCount = ref(0)
const thumbnail = ref<string | null>(null)
const capturedImage = ref<string | null>(null)

// 摄像头组件引用
const cameraRef = ref<InstanceType<typeof CameraCapture> | null>(null)

// 识别模式状态
const recognitionResults = ref([
  { id: 1, name: '张三', similarity: 92.3, recognized: true },
  { id: 2, name: '陌生人', similarity: 52.1, recognized: false }
])

const modes = [
  { key: 'detect', label: '检测' },
  { key: 'register', label: '注册' },
  { key: 'recognize', label: '识别' }
] as const

function handleLogout() {
  authStore.logout()
  router.push('/login')
}

function setMode(mode: Mode) {
  currentMode.value = mode
}

function handleCapture() {
  if (cameraRef.value) {
    cameraRef.value.capture()
  }
}

function handleImageCaptured(dataUrl: string) {
  capturedImage.value = dataUrl
  detectedFaceCount.value = 1
  ElMessage.success('已截取图片')
}

function handleUpload() {
  ElMessage.info('上传图片功能开发中...')
}

async function handleRegister() {
  if (!registerForm.value.name) {
    ElMessage.warning('请输入姓名')
    return
  }
  ElMessage.success('注册成功')
}

async function handleRecognize() {
  ElMessage.info('识别功能开发中...')
}
</script>

<template>
  <div class="home-page">
    <AppHeader @logout="handleLogout" />

    <div class="page-container">
      <!-- 模式切换 Tabs -->
      <div class="mode-tabs">
        <button
          v-for="mode in modes"
          :key="mode.key"
          :class="['mode-tab', { active: currentMode === mode.key }]"
          @click="setMode(mode.key)"
        >
          {{ mode.label }}
        </button>
      </div>

      <div class="main-content">
        <!-- 预览区域 -->
        <div class="preview-area">
          <CameraCapture
            ref="cameraRef"
            :showFaceBox="showFaceBox"
            :showKeypoints="showKeypoints"
            @capture="handleImageCaptured"
          />
        </div>

        <!-- 右侧面板 -->
        <div class="panel">
          <!-- 检测模式内容 -->
          <template v-if="currentMode === 'detect'">
            <div class="card">
              <div class="card-header-border">
                <span class="card-title">检测状态</span>
                <div class="status-indicator">
                  <div class="status-dot"></div>
                  <span class="fps-display">FPS: {{ fps }}</span>
                </div>
              </div>
              <p class="text-sm text-muted-foreground">实时检测中...</p>
            </div>

            <div class="card">
              <div class="card-header-border">
                <span class="card-title">检测结果</span>
              </div>
              <div class="space-y-2">
                <div class="flex justify-between">
                  <span class="text-sm">检测到 {{ faceCount }} 张人脸</span>
                  <span class="text-sm font-medium text-success">{{ confidence }}%</span>
                </div>
              </div>
            </div>

            <div class="card">
              <div class="card-header-border">
                <span class="card-title">显示选项</span>
              </div>
              <div class="space-y-3">
                <label class="checkbox-wrapper">
                  <el-checkbox v-model="showKeypoints">显示关键点</el-checkbox>
                </label>
                <label class="checkbox-wrapper">
                  <el-checkbox v-model="showFaceBox">显示检测框</el-checkbox>
                </label>
              </div>
            </div>

            <div class="flex gap-2">
              <el-button type="primary" class="flex-1" @click="handleCapture">拍照截取</el-button>
              <el-button class="flex-1" @click="handleUpload">上传图片</el-button>
            </div>
          </template>

          <!-- 注册模式内容 -->
          <template v-if="currentMode === 'register'">
            <div class="card">
              <div class="card-header">
                <span class="card-title">注册新人脸</span>
              </div>
              <div class="space-y-4">
                <div>
                  <label class="label">姓名</label>
                  <el-input v-model="registerForm.name" placeholder="请输入姓名" size="large" />
                </div>

                <div>
                  <label class="label">检测状态</label>
                  <div class="flex items-center gap-2 text-success">
                    <el-icon><CircleCheckFilled /></el-icon>
                    <span class="text-sm font-medium">检测到 {{ detectedFaceCount }} 张人脸</span>
                  </div>
                </div>

                <div>
                  <label class="label">缩略图预览</label>
                  <div class="thumbnail-preview" @click="handleCapture">
                    <template v-if="capturedImage">
                      <img :src="capturedImage" alt="已截取" class="thumbnail-image" />
                    </template>
                    <template v-else>
                      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
                        <circle cx="9" cy="7" r="4"/>
                      </svg>
                      <span class="thumbnail-hint">点击拍照</span>
                    </template>
                  </div>
                </div>

                <div class="flex flex-col gap-2">
                  <el-button type="primary" size="large" class="w-full" @click="handleRegister">拍照并注册</el-button>
                  <el-button size="large" class="w-full">从图片注册</el-button>
                </div>
              </div>
            </div>

            <div class="warning-card">
              <el-icon><WarningFilled /></el-icon>
              <span>人脸库已用 {{ faceUsed }}/{{ maxFaces }}</span>
            </div>
          </template>

          <!-- 识别模式内容 -->
          <template v-if="currentMode === 'recognize'">
            <div class="card">
              <div class="card-header-border">
                <span class="card-title">识别结果</span>
              </div>
              <div class="space-y-3">
                <div
                  v-for="result in recognitionResults"
                  :key="result.id"
                  :class="['recognition-card', result.recognized ? 'recognized' : 'stranger']"
                >
                  <div class="avatar" style="width: 3.5rem; height: 3.5rem; font-size: 1.25rem;">
                    {{ result.name.charAt(0) }}
                  </div>
                  <div class="recognition-info">
                    <div class="recognition-name">{{ result.name }}</div>
                    <div class="recognition-similarity">相似度: {{ result.similarity }}%</div>
                  </div>
                  <span :class="['badge', result.recognized ? 'badge-success' : 'badge-warning']">
                    {{ result.recognized ? '已识别' : '陌生人' }}
                  </span>
                </div>
              </div>
            </div>

            <div class="flex flex-col gap-2">
              <el-button type="primary" size="large" class="w-full" @click="handleRecognize">开始识别</el-button>
              <el-button size="large" class="w-full">上传图片识别</el-button>
            </div>
          </template>
        </div>
      </div>

      <!-- 底部状态栏 -->
      <div class="status-bar">
        <div class="flex items-center gap-3">
          <span class="text-sm">已使用:</span>
          <div class="progress">
            <div class="progress-bar" :style="{ width: (faceUsed / maxFaces * 100) + '%' }"></div>
          </div>
          <span class="text-sm font-medium">{{ faceUsed }} / {{ maxFaces }} 人</span>
        </div>
        <el-button type="primary" link @click="router.push('/gallery')">
          管理人脸库 →
        </el-button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.home-page {
  min-height: 100vh;
}

.page-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 1.5rem;
}

/* 模式 Tabs */
.mode-tabs {
  display: inline-flex;
  height: 2.5rem;
  align-items: center;
  border-radius: var(--radius);
  background: hsl(var(--muted));
  padding: 0.25rem;
}

.mode-tab {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  white-space: nowrap;
  border-radius: calc(var(--radius) - 4px);
  padding: 0.5rem 1rem;
  font-size: 0.875rem;
  font-weight: 500;
  color: hsl(var(--muted-foreground));
  background: transparent;
  border: none;
  cursor: pointer;
  transition: all 0.15s;
}

.mode-tab:hover {
  color: hsl(var(--foreground));
}

.mode-tab.active {
  background: hsl(var(--background));
  color: hsl(var(--foreground));
  box-shadow: 0 1px 2px rgba(0,0,0,0.05);
}

/* Main Content */
.main-content {
  display: grid;
  grid-template-columns: 1fr 360px;
  gap: 1.5rem;
  margin-top: 1.5rem;
}

/* Preview Area */
.preview-area {
  aspect-ratio: 4/3;
  background: hsl(var(--muted));
  border-radius: var(--radius);
  border: 1px solid hsl(var(--border));
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
}

.preview-placeholder {
  text-align: center;
  color: hsl(var(--muted-foreground));
}

.preview-placeholder svg {
  margin-bottom: 0.75rem;
  opacity: 0.5;
}

.face-box {
  position: absolute;
  width: 140px;
  height: 170px;
  border: 3px solid hsl(var(--success));
  border-radius: 4px;
  pointer-events: none;
  animation: pulse 2s infinite;
}

/* Panel */
.panel {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.card {
  background: hsl(var(--card));
  border: 1px solid hsl(var(--border));
  border-radius: var(--radius);
  padding: 1rem;
}

.card-header {
  margin-bottom: 1rem;
}

.card-title {
  font-weight: 600;
  font-size: 0.875rem;
}

.card-header-border {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 0.75rem;
  margin-bottom: 0.75rem;
  border-bottom: 1px solid hsl(var(--border));
}

.space-y-2 > * + * { margin-top: 0.5rem; }
.space-y-3 > * + * { margin-top: 0.75rem; }
.space-y-4 > * + * { margin-top: 1rem; }

/* Checkbox */
.checkbox-wrapper {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
}

/* Status */
.status-indicator {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.status-dot {
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 50%;
  background: hsl(var(--primary));
  animation: blink 1.5s infinite;
}

.fps-display {
  font-size: 0.75rem;
  color: hsl(var(--muted-foreground));
}

/* Input */
.label {
  display: block;
  font-size: 0.875rem;
  font-weight: 500;
  margin-bottom: 0.375rem;
}

.thumbnail-preview {
  width: 80px;
  height: 80px;
  border-radius: var(--radius);
  background: hsl(var(--muted));
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: hsl(var(--muted-foreground));
  cursor: pointer;
  overflow: hidden;
  transition: all 200ms ease-out;
}

.thumbnail-preview:hover {
  border: 2px solid hsl(var(--primary));
}

.thumbnail-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.thumbnail-hint {
  font-size: 0.625rem;
  margin-top: 0.25rem;
}

/* Recognition Card */
.recognition-card {
  background: hsl(var(--card));
  border: 1px solid hsl(var(--border));
  border-radius: var(--radius);
  padding: 1rem;
  display: flex;
  align-items: center;
  gap: 1rem;
}

.recognition-card.recognized {
  border-color: hsl(var(--success) / 0.5);
  background: hsl(var(--success) / 0.05);
}

.recognition-card.stranger {
  border-color: hsl(var(--warning) / 0.5);
  background: hsl(var(--warning) / 0.05);
}

.recognition-info {
  flex: 1;
}

.recognition-name {
  font-weight: 600;
}

.recognition-similarity {
  font-size: 0.875rem;
  color: hsl(var(--muted-foreground));
}

.badge {
  padding: 0.25rem 0.5rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 500;
}

.badge-success {
  background: hsl(var(--success) / 0.2);
  color: hsl(var(--success));
}

.badge-warning {
  background: hsl(var(--warning) / 0.2);
  color: hsl(var(--warning));
}

/* Status Bar */
.status-bar {
  background: hsl(var(--card));
  border: 1px solid hsl(var(--border));
  border-radius: var(--radius);
  padding: 1rem 1.5rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 1.5rem;
}

.progress {
  width: 150px;
  height: 0.5rem;
  border-radius: 9999px;
  background: hsl(var(--muted));
  overflow: hidden;
}

.progress-bar {
  height: 100%;
  border-radius: 9999px;
  background: hsl(var(--primary));
}

.warning-card {
  background: hsl(var(--warning) / 0.1);
  border: 1px solid hsl(var(--warning) / 0.3);
  border-radius: var(--radius);
  padding: 0.75rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  color: hsl(var(--warning));
}

.text-sm {
  font-size: 0.875rem;
}

.text-muted-foreground {
  color: hsl(var(--muted-foreground));
}

.font-medium {
  font-weight: 500;
}

.text-success {
  color: hsl(var(--success));
}

.flex {
  display: flex;
}

.flex-col {
  flex-direction: column;
}

.items-center {
  align-items: center;
}

.gap-2 {
  gap: 0.5rem;
}

.gap-3 {
  gap: 0.75rem;
}

.flex-1 {
  flex: 1;
}

.w-full {
  width: 100%;
}
</style>
