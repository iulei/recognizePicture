<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const form = ref({
  username: '',
  password: '',
  confirmPassword: ''
})
const loading = ref(false)

async function handleRegister() {
  if (!form.value.username || !form.value.password || !form.value.confirmPassword) {
    ElMessage.warning('请填写所有必填项')
    return
  }

  if (form.value.password !== form.value.confirmPassword) {
    ElMessage.warning('两次输入的密码不一致')
    return
  }

  if (form.value.password.length < 6) {
    ElMessage.warning('密码至少需要6个字符')
    return
  }

  loading.value = true
  try {
    // TODO: 调用后端 API
    // const response = await axios.post('/api/auth/register', {
    //   username: form.value.username,
    //   password: form.value.password
    // })
    // authStore.setAuth(response.data.token, response.data.user)
    
    // Mock 注册
    authStore.setAuth('mock-token', { id: 1, username: form.value.username })
    ElMessage.success('注册成功')
    router.push('/')
  } catch (error) {
    ElMessage.error('注册失败，请重试')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="register-page">
    <div class="register-container">
      <el-card class="register-card">
        <div class="text-center mb-6">
          <h2 class="text-xl font-bold">创建账户</h2>
          <p class="text-muted-foreground mt-1">开始使用 FaceRecognizer</p>
        </div>

        <el-form @submit.prevent="handleRegister" class="space-y-4">
          <div>
            <label class="label">
              用户名 <span class="text-destructive">*</span>
            </label>
            <el-input
              v-model="form.username"
              placeholder="请输入用户名"
              size="large"
            />
            <p class="help-text">3-20个字符，支持字母和数字</p>
          </div>

          <div>
            <label class="label">
              设置密码 <span class="text-destructive">*</span>
            </label>
            <el-input
              v-model="form.password"
              type="password"
              placeholder="请设置密码"
              size="large"
              show-password
            />
            <p class="help-text">至少6个字符</p>
          </div>

          <div>
            <label class="label">
              确认密码 <span class="text-destructive">*</span>
            </label>
            <el-input
              v-model="form.confirmPassword"
              type="password"
              placeholder="请再次输入密码"
              size="large"
              show-password
            />
          </div>

          <el-button
            type="primary"
            size="large"
            :loading="loading"
            class="w-full mt-6"
            @click="handleRegister"
          >
            注 册
          </el-button>

          <p class="text-center text-sm text-muted-foreground mt-4">
            已有账号？
            <router-link to="/login" class="text-primary hover:underline">
              立即登录 →
            </router-link>
          </p>
        </el-form>
      </el-card>
    </div>
  </div>
</template>

<style scoped>
.register-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
}

.register-container {
  width: 100%;
  max-width: 400px;
}

.register-card {
  padding: 2rem;
}

.text-xl {
  font-size: 1.5rem;
}

.mb-6 {
  margin-bottom: 1.5rem;
}

.mt-1 {
  margin-top: 0.25rem;
}

.mt-4 {
  margin-top: 1rem;
}

.mt-6 {
  margin-top: 1.5rem;
}

.space-y-4 > * + * {
  margin-top: 1rem;
}

.text-center {
  text-align: center;
}

.text-muted-foreground {
  color: hsl(var(--muted-foreground));
}

.text-sm {
  font-size: 0.875rem;
}

.text-destructive {
  color: hsl(var(--destructive));
}

.help-text {
  font-size: 0.75rem;
  color: hsl(var(--muted-foreground));
  margin-top: 0.375rem;
}

.text-primary {
  color: hsl(var(--primary));
  text-decoration: none;
  font-weight: 500;
}

.w-full {
  width: 100%;
}
</style>
