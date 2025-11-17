<template>
  <el-dialog v-model="dialogVisible" :title="`点位二维码 - ${pointName}`" width="520px" append-to-body>
    <div class="qrcode-dialog">
      <!-- 二维码显示区域 -->
      <div class="qrcode-display">
        <div v-if="loading" class="qrcode-placeholder">
          <el-icon class="is-loading"><Loading /></el-icon>
          <div style="margin-top: 8px;">正在生成二维码...</div>
        </div>
        <img v-else-if="qrcodeBase64" :src="qrcodeBase64" alt="二维码" class="qrcode-image" />
        <div v-else class="qrcode-placeholder">暂无二维码</div>
        <div v-if="pointName" class="qrcode-point-name">{{ pointName }}</div>
        <div v-if="pointCode" class="qrcode-code">编号: {{ pointCode }}</div>
        <div v-if="cardId" class="qrcode-card-id">卡ID: {{ cardId }}</div>
      </div>

      <!-- 操作按钮 -->
      <div class="qrcode-actions">
        <el-button type="primary" @click="handleDownload">
          <el-icon><Download /></el-icon>
          下载PNG
        </el-button>
        <el-button @click="handleCopy">
          <el-icon><DocumentCopy /></el-icon>
          复制内容
        </el-button>
        <el-button @click="dialogVisible = false">关闭</el-button>
      </div>
    </div>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { ElMessage } from 'element-plus';
import { Download, DocumentCopy, Loading } from '@element-plus/icons-vue';
import { getQrcode, downloadQrcode } from '@/api/inspection/point';
import { InspectionPointVO } from '@/api/inspection/point/types';

const props = defineProps<{
  modelValue: boolean;
  point?: InspectionPointVO | null;
}>();

const emit = defineEmits<{
  'update:modelValue': [value: boolean];
}>();

const dialogVisible = ref(false);
const qrcodeBase64 = ref('');
const loading = ref(false);
const pointName = ref('');
const pointCode = ref('');
const pointId = ref<number | null>(null);
const cardId = ref('');  // 新增卡ID

// 监听 dialogVisible 变化
watch(
  () => props.modelValue,
  (newVal) => {
    dialogVisible.value = newVal;
    if (newVal && props.point) {
      pointId.value = props.point.pointId;
      pointName.value = props.point.pointName;
      pointCode.value = props.point.pointCode;
      cardId.value = props.point.cardId;  // 赋值卡ID
      loadQrcode();
    }
  },
  { immediate: true }
);

// 监听内部 dialogVisible 变化
watch(dialogVisible, (newVal) => {
  emit('update:modelValue', newVal);
  if (!newVal) {
    qrcodeBase64.value = '';
  }
});

// 加载二维码
const loadQrcode = async () => {
  if (!pointId.value) return;

  loading.value = true;
  try {
    console.log('=== 开始获取二维码 ===');
    console.log('点位ID:', pointId.value);
    console.log('API路径:', `/inspection/point/${pointId.value}/qrcode`);

    const response = await getQrcode(pointId.value);
    console.log('✓ API调用成功');
    console.log('原始响应:', response);

    // 安全检查：response 可以是任何类型
    if (!response) {
      throw new Error('API返回空响应');
    }

    // 处理不同的响应格式
    let base64Data = '';
    if (response.data) {
      // 正确的AjaxResult格式：{code: 200, msg: "success", data: "..."}
      base64Data = response.data.data;
      console.log('从 response.data.data 获取数据:', base64Data);
    }

    // 如果data字段为空，尝试从msg字段获取（向后兼容）
    if (!base64Data && response.msg && response.msg.startsWith('data:image/png;base64,')) {
      base64Data = response.msg;
      console.log('从 response.msg 获取数据（不正确的格式）:', base64Data);
    }

    if (!base64Data && typeof response === 'string') {
      // 直接是字符串
      base64Data = response;
      console.log('响应是直接字符串:', base64Data);
    }

    if (!base64Data) {
      console.error('响应结构:', response);
      throw new Error('未能从响应中找到二维码数据');
    }

    qrcodeBase64.value = base64Data;
    console.log('✓ 二维码设置成功，长度:', base64Data.length);
    console.log('=== 获取完成 ===');
  } catch (error) {
    console.error('✗ 获取二维码失败:', error);

    // 根据错误类型提供不同的提示
    let errorMsg = '未知错误';
    if (error.name === 'AxiosError') {
      // HTTP错误
      errorMsg = `HTTP ${error.response?.status}: ${error.response?.statusText}`;
      console.error('HTTP状态:', error.response?.status);
      console.error('错误数据:', error.response?.data);
    } else if (error instanceof TypeError && error.message.includes('undefined')) {
      // 访问undefined属性
      errorMsg = '数据访问错误：' + error.message;
      console.error('这通常是API调用失败导致的');
    } else if (error.message) {
      errorMsg = error.message;
    }

    ElMessage.error('获取二维码失败：' + errorMsg);
  } finally {
    loading.value = false;
  }
};

// 下载PNG
const handleDownload = () => {
  if (!qrcodeBase64.value) {
    ElMessage.warning('请先生成二维码');
    return;
  }

  try {
    // 将base64转换为Blob
    const byteCharacters = atob(qrcodeBase64.value.split(',')[1]);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: 'image/png' });

    // 创建下载链接
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `点位二维码_${pointCode.value}_${new Date().getTime()}.png`;
    link.click();
    URL.revokeObjectURL(url);
    ElMessage.success('下载成功');
  } catch (error) {
    console.error('下载失败:', error);
    ElMessage.error('下载失败');
  }
};

// 复制内容
const handleCopy = async () => {
  try {
    const qrcodeContent = JSON.stringify({
      type: 'inspection_point',
      pointId: pointId.value,
      cardId: cardId.value,
      checksum: '自动生成'
    }, null, 2);

    await navigator.clipboard.writeText(qrcodeContent);
    ElMessage.success('复制成功');
  } catch (error) {
    ElMessage.error('复制失败');
  }
};
</script>

<style scoped>
.qrcode-dialog {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px;
}

.qrcode-display {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 24px;
}

.qrcode-image {
  width: 300px;
  height: 300px;
  border: 4px solid #e4e7ed;
  border-radius: 4px;
  background: white;
  margin-bottom: 16px;
}

.qrcode-placeholder {
  width: 300px;
  height: 300px;
  border: 4px solid #e4e7ed;
  border-radius: 4px;
  background: #f5f7fa;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #909399;
  font-size: 14px;
  margin-bottom: 16px;
}

.qrcode-code {
  font-size: 14px;
  color: #606266;
  font-weight: 500;
  margin-top: 4px;
}

.qrcode-point-name {
  font-size: 16px;
  color: #303133;
  font-weight: 600;
  margin-bottom: 8px;
}

.qrcode-card-id {
  font-size: 13px;
  color: #909399;
  margin-top: 4px;
  font-family: 'Courier New', monospace;
}

.qrcode-actions {
  display: flex;
  gap: 8px;
  justify-content: center;
}

.qrcode-actions .el-button {
  min-width: 80px;
}
</style>
