<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useThemeStore } from '@/stores/theme'
import { useAuthStore } from '@/stores/auth'
import AppHeader from '@/components/layout/AppHeader.vue'

interface FaceItem {
  id: number
  name: string
  confidence: number
  registeredAt: string
  thumbnail?: string
}

const router = useRouter()
const themeStore = useThemeStore()
const authStore = useAuthStore()

const searchQuery = ref('')
const faceList = ref<FaceItem[]>([
  { id: 1, name: '张三', confidence: 92.3, registeredAt: '2024-01-15' },
  { id: 2, name: '李四', confidence: 88.7, registeredAt: '2024-01-14' },
  { id: 3, name: '王五', confidence: 91.2, registeredAt: '2024-01-13' },
  { id: 4, name: '赵六', confidence: 85.4, registeredAt: '2024-01-12' },
  { id: 5, name: '钱七', confidence: 89.1, registeredAt: '2024-01-11' }
])

const faceUsed = ref(15)
const maxFaces = ref(100)

function handleLogout() {
  authStore.logout()
  router.push('/login')
}

function handleExport() {
  ElMessage.info('导出功能开发中...')
}

function handleImport() {
  ElMessage.info('导入功能开发中...')
}

async function handleDelete(id: number, name: string) {
  try {
    await ElMessageBox.confirm(
      `确定要删除 "${name}" 吗？此操作不可恢复。`,
      '删除确认',
      {
        confirmButtonText: '删除',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    faceList.value = faceList.value.filter(item => item.id !== id)
    faceUsed.value--
    ElMessage.success('删除成功')
  } catch {
    // 用户取消
  }
}

function handleAddFace() {
  router.push('/')
}
</script>

<template>
  <div class="gallery-page">
    <!-- 页面导航 -->
    <div class="page-nav">
      <router-link to="/login">登录页</router-link>
      <router-link to="/register">注册页</router-link>
      <router-link to="/">首页</router-link>
      <router-link to="/gallery" class="active">人脸库管理</router-link>
    </div>

    <!-- 页面说明 -->
    <div class="container">
      <div class="info">
        <strong>人脸库管理页</strong> - 展示已注册的人脸列表，支持搜索、导出、导入和删除功能。
      </div>
    </div>

    <AppHeader @logout="handleLogout" />

    <div class="container">
      <!-- 返回链接 -->
      <router-link to="/" class="back-link">
        <el-icon><ArrowLeft /></el-icon>
        返回首页
      </router-link>

      <!-- 页面标题 -->
      <div class="page-header">
        <h1 class="page-title">人脸库管理</h1>
        <div class="page-actions">
          <el-button @click="handleExport">
            <el-icon class="el-icon--left"><Upload /></el-icon>
            导出
          </el-button>
          <el-button @click="handleImport">
            <el-icon class="el-icon--left"><Download /></el-icon>
            导入
          </el-button>
        </div>
      </div>

      <!-- 搜索栏 -->
      <div class="card search-card">
        <div class="search-row">
          <div class="search-box">
            <el-icon class="search-icon"><Search /></el-icon>
            <el-input
              v-model="searchQuery"
              placeholder="搜索人脸..."
              class="search-input"
            />
          </div>
          <div class="stat-badge">
            {{ faceUsed }}/{{ maxFaces }} 人
          </div>
        </div>
      </div>

      <!-- 人脸列表 -->
      <div class="face-grid">
        <div
          v-for="face in faceList"
          :key="face.id"
          class="face-card"
        >
          <div class="face-card-image">
            <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1">
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
              <circle cx="9" cy="7" r="4"/>
            </svg>
          </div>
          <div class="face-card-content">
            <div class="face-card-name">{{ face.name }}</div>
            <div class="face-card-meta">
              <div>置信度: {{ face.confidence }}%</div>
              <div>注册: {{ face.registeredAt }}</div>
            </div>
          </div>
          <div class="face-card-footer">
            <el-button type="danger" link @click="handleDelete(face.id, face.name)">
              <el-icon class="el-icon--left"><Delete /></el-icon>
              删除
            </el-button>
          </div>
        </div>

        <!-- 添加卡片 -->
        <div class="face-card add-card" @click="handleAddFace">
          <div class="face-card-image">
            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"/>
              <line x1="12" y1="8" x2="12" y2="16"/>
              <line x1="8" y1="12" x2="16" y2="12"/>
            </svg>
            <span class="text-sm">添加新人脸</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.gallery-page {
  min-height: 100vh;
}

/* 页面导航 */
.page-nav {
  background: hsl(var(--card));
  border-bottom: 1px solid hsl(var(--border));
  padding: 1rem 1.5rem;
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.page-nav a {
  padding: 0.5rem 1rem;
  border-radius: var(--radius);
  border: 1px solid hsl(var(--border));
  font-size: 0.875rem;
  color: hsl(var(--foreground));
  text-decoration: none;
  transition: all 0.15s;
}

.page-nav a:hover {
  background: hsl(var(--accent));
}

.page-nav a.active {
  background: hsl(var(--primary));
  color: hsl(var(--primary-foreground));
  border-color: hsl(var(--primary));
}

/* 页面说明 */
.info {
  background: hsl(var(--muted));
  border: 1px dashed hsl(var(--border));
  border-radius: var(--radius);
  padding: 1rem 1.5rem;
  margin-bottom: 1.5rem;
  font-size: 0.875rem;
  color: hsl(var(--muted-foreground));
}

.info strong {
  color: hsl(var(--foreground));
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1.5rem;
}

/* 返回链接 */
.back-link {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  color: hsl(var(--muted-foreground));
  font-size: 0.875rem;
  margin-bottom: 1rem;
  text-decoration: none;
}

.back-link:hover {
  color: hsl(var(--foreground));
}

/* 页面标题 */
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1.5rem;
}

.page-title {
  font-size: 1.5rem;
  font-weight: 700;
}

.page-actions {
  display: flex;
  gap: 0.5rem;
}

/* 搜索栏 */
.search-card {
  padding: 1rem;
}

.search-row {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.search-box {
  position: relative;
  flex: 1;
}

.search-icon {
  position: absolute;
  left: 0.75rem;
  top: 50%;
  transform: translateY(-50%);
  color: hsl(var(--muted-foreground));
  z-index: 1;
}

.search-input :deep(.el-input__wrapper) {
  padding-left: 2.25rem;
}

.stat-badge {
  display: inline-flex;
  align-items: center;
  padding: 0.25rem 0.5rem;
  background: hsl(var(--muted));
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 500;
}

/* 人脸网格 */
.face-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 1rem;
  margin-top: 1.5rem;
}

.face-card {
  background: hsl(var(--card));
  border: 1px solid hsl(var(--border));
  border-radius: var(--radius);
  overflow: hidden;
  transition: all 0.2s;
}

.face-card:hover {
  box-shadow: 0 4px 12px rgb(0 0 0 / 0.08);
  transform: translateY(-2px);
}

.face-card-image {
  aspect-ratio: 1;
  background: hsl(var(--muted));
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  color: hsl(var(--muted-foreground));
}

.face-card-image svg {
  opacity: 0.5;
}

.face-card-content {
  padding: 0.75rem;
}

.face-card-name {
  font-weight: 600;
  font-size: 0.875rem;
  margin-bottom: 0.25rem;
}

.face-card-meta {
  font-size: 0.75rem;
  color: hsl(var(--muted-foreground));
}

.face-card-meta div {
  margin-top: 0.125rem;
}

.face-card-footer {
  padding: 0.5rem 0.75rem;
  border-top: 1px solid hsl(var(--border));
  display: flex;
  justify-content: flex-end;
}

/* 添加卡片 */
.add-card {
  border-style: dashed;
  cursor: pointer;
}

.add-card:hover {
  border-color: hsl(var(--primary));
  background: hsl(var(--primary) / 0.05);
}

.add-card .face-card-image {
  color: hsl(var(--muted-foreground));
}

.text-sm {
  font-size: 0.875rem;
}
</style>
