<template>
  <div class="change-password-container">
    <el-card class="change-password-card">
      <template #header>
        <div class="card-header">
          <span class="title">首次登录 - 修改密码</span>
        </div>
      </template>

      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px" class="change-password-form">
        <el-alert
          title="为了您的账户安全，首次登录需要修改密码"
          type="warning"
          :closable="false"
          show-icon
          style="margin-bottom: 20px"
        />

        <el-form-item label="旧密码" prop="oldPassword">
          <el-input
            v-model="form.oldPassword"
            type="password"
            placeholder="请输入旧密码"
            show-password
            clearable
          />
        </el-form-item>

        <el-form-item label="新密码" prop="newPassword">
          <el-input
            v-model="form.newPassword"
            type="password"
            placeholder="请输入新密码"
            show-password
            clearable
            @input="calculatePasswordStrength"
          />
          <div v-if="form.newPassword" class="password-strength">
            <span class="strength-label">密码强度：</span>
            <el-progress
              :percentage="passwordStrength"
              :color="strengthColor"
              :stroke-width="8"
              :show-text="false"
            />
            <span :style="{ color: strengthColor }" class="strength-text">{{ strengthText }}</span>
          </div>
          <div class="password-rules">
            <p>密码要求：</p>
            <ul>
              <li>长度8-20位</li>
              <li>必须包含大写字母</li>
              <li>必须包含小写字母</li>
              <li>必须包含数字</li>
            </ul>
          </div>
        </el-form-item>

        <el-form-item label="确认密码" prop="confirmPassword">
          <el-input
            v-model="form.confirmPassword"
            type="password"
            placeholder="请再次输入新密码"
            show-password
            clearable
          />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" :loading="loading" @click="handleSubmit" style="width: 100%">
            确认修改
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!--  底部  -->
    <div class="el-login-footer">
      <span>Copyright © 2023-2024 数据小王子 All Rights Reserved.</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, ElFormInstance } from 'element-plus';
import { changePassword } from '@/api/login';
import { setToken } from '@/utils/auth';

const router = useRouter();
const formRef = ref<ElFormInstance>();
const loading = ref(false);

const form = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
});

// 密码强度
const passwordStrength = ref(0);
const strengthText = ref('');
const strengthColor = computed(() => {
  if (passwordStrength.value < 40) return '#f56c6c';
  if (passwordStrength.value < 70) return '#e6a23c';
  return '#67c23a';
});

// 计算密码强度
const calculatePasswordStrength = () => {
  const pwd = form.newPassword;
  let strength = 0;

  if (pwd.length >= 8) strength += 25;
  if (pwd.length >= 12) strength += 10;
  if (/[a-z]/.test(pwd)) strength += 20;
  if (/[A-Z]/.test(pwd)) strength += 20;
  if (/\d/.test(pwd)) strength += 20;
  if (/[!@#$%^&*(),.?":{}|<>]/.test(pwd)) strength += 15;

  passwordStrength.value = Math.min(strength, 100);

  if (passwordStrength.value < 40) {
    strengthText.value = '弱';
  } else if (passwordStrength.value < 70) {
    strengthText.value = '中';
  } else {
    strengthText.value = '强';
  }
};

// 自定义验证：确认密码
const validateConfirmPassword = (rule: any, value: any, callback: any) => {
  if (value === '') {
    callback(new Error('请再次输入密码'));
  } else if (value !== form.newPassword) {
    callback(new Error('两次输入密码不一致'));
  } else {
    callback();
  }
};

const rules = {
  oldPassword: [{ required: true, message: '请输入旧密码', trigger: 'blur' }],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    {
      pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[^]{8,20}$/,
      message: '密码必须包含大小写字母和数字，长度8-20位',
      trigger: 'blur'
    }
  ],
  confirmPassword: [
    { required: true, message: '请确认新密码', trigger: 'blur' },
    { validator: validateConfirmPassword, trigger: 'blur' }
  ]
};

// 提交修改
const handleSubmit = async () => {
  if (!formRef.value) return;

  await formRef.value.validate(async (valid: boolean) => {
    if (valid) {
      loading.value = true;
      try {
        const res = await changePassword(form);
        ElMessage.success('密码修改成功，正在跳转...');

        // 保存新的token
        if (res.data && res.data.access_token) {
          setToken(res.data.access_token);
        }

        // 延迟跳转到首页
        setTimeout(() => {
          router.push('/');
        }, 1000);
      } catch (error: any) {
        ElMessage.error(error.msg || '密码修改失败');
      } finally {
        loading.value = false;
      }
    } else {
      return false;
    }
  });
};
</script>

<style scoped lang="scss">
.change-password-container {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);

  .change-password-card {
    width: 500px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);

    .card-header {
      display: flex;
      justify-content: center;

      .title {
        font-size: 20px;
        font-weight: bold;
        color: #303133;
      }
    }
  }

  .change-password-form {
    padding: 20px;

    .password-strength {
      display: flex;
      align-items: center;
      margin-top: 8px;
      gap: 10px;

      .strength-label {
        font-size: 14px;
        color: #606266;
        min-width: 70px;
      }

      .el-progress {
        flex: 1;
      }

      .strength-text {
        font-size: 14px;
        font-weight: bold;
        min-width: 30px;
      }
    }

    .password-rules {
      margin-top: 10px;
      padding: 10px;
      background-color: #f5f7fa;
      border-radius: 4px;
      font-size: 13px;
      color: #606266;

      p {
        margin: 0 0 8px 0;
        font-weight: bold;
      }

      ul {
        margin: 0;
        padding-left: 20px;

        li {
          margin-bottom: 4px;
        }
      }
    }
  }

  .el-login-footer {
    position: fixed;
    bottom: 0;
    width: 100%;
    text-align: center;
    color: #fff;
    font-size: 14px;
    letter-spacing: 1px;
    padding: 20px 0;
  }
}
</style>
