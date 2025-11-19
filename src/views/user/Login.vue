<script setup>
import { ref } from 'vue';
import { useUserStore } from '@/store/userStore';
import { ElMessage } from 'element-plus';

const userStore = useUserStore();
const loginRef = ref(null);
const isLoading = ref(false);

// 登录表单数据
const loginForm = ref({
  username: '',
  password: ''
});

// 表单校验规则
const loginRules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
};

// 登录处理逻辑
const handleLogin = async () => {
  loginRef.value.validate(async (isValid) => {
    if (isValid) {
      isLoading.value = true;
      try {
        await userStore.login(loginForm.value);
      } catch (error) {
        ElMessage.error('登录失败：' + (error.msg || '用户名或密码错误'));
      } finally {
        isLoading.value = false;
      }
    }
  });
};
</script>

<template>
  <div class="login-container">
    <div class="login-card">
      <h2 class="login-title">电商平台登录</h2>
      <el-form :model="loginForm" ref="loginRef" :rules="loginRules" label-width="80px" class="login-form">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="loginForm.username" placeholder="请输入用户名" prefix-icon="User"
            :disabled="isLoading"></el-input>
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input v-model="loginForm.password" type="password" placeholder="请输入密码" prefix-icon="Lock"
            :disabled="isLoading"></el-input>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" class="login-btn" @click="handleLogin" :loading="isLoading">
            登录
          </el-button>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<style scoped>
.login-container {
  width: 100%;
  height: 100vh;
  background-color: #f5f5f5;
  display: flex;
  justify-content: center;
  align-items: center;
}

.login-card {
  width: 400px;
  padding: 30px;
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
}

.login-title {
  text-align: center;
  margin-bottom: 25px;
  color: #333;
  font-size: 20px;
  font-weight: 600;
}

.login-form {
  margin-top: 15px;
}

.login-btn {
  width: 100%;
  height: 40px;
  font-size: 16px;
}
</style>