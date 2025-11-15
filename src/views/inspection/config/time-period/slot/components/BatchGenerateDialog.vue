<template>
  <el-dialog v-model="dialogVisible" :title="title" width="800px" append-to-body :close-on-click-modal="false" @close="handleClose">
    <el-form ref="formRef" :model="form" :rules="rules" label-width="120px">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="开始日期" prop="startDate">
            <el-date-picker
              v-model="form.startDate"
              type="date"
              placeholder="选择开始日期"
              format="YYYY-MM-DD"
              value-format="YYYY-MM-DD"
              style="width: 100%"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="开始时间" prop="startTime">
            <el-time-picker v-model="form.startTime" placeholder="选择开始时间" format="HH:mm" value-format="HH:mm" style="width: 100%" />
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="时间间隔" prop="intervalMinutes">
            <el-input-number v-model="form.intervalMinutes" :min="15" :max="1440" :step="15" controls-position="right" style="width: 100%">
              <template #append>分钟</template>
            </el-input-number>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="生成数量" prop="count">
            <el-input-number v-model="form.count" :min="1" :max="48" controls-position="right" style="width: 100%" />
          </el-form-item>
        </el-col>
      </el-row>

      <el-form-item>
        <el-button type="primary" :loading="previewLoading" @click="handlePreview">
          <el-icon class="el-icon--left"><View /></el-icon>
          预览
        </el-button>
        <el-button @click="handleReset">
          <el-icon class="el-icon--left"><Refresh /></el-icon>
          重置
        </el-button>
      </el-form-item>

      <!-- 预览结果 -->
      <el-form-item v-if="previewList.length > 0" label="预览结果">
        <el-card shadow="never">
          <template #header>
            <span>共生成 {{ previewList.length }} 个时段</span>
            <el-tag v-if="crossDayCount > 0" type="warning" style="float: right"> 含 {{ crossDayCount }} 个跨天时段 </el-tag>
          </template>
          <el-table :data="previewList" size="small" max-height="300">
            <el-table-column label="序号" type="index" width="60" />
            <el-table-column label="开始时间" prop="startTime" width="100" />
            <el-table-column label="结束时间" prop="endTime" width="100" />
            <el-table-column label="顺序号" prop="orderNum" width="80" />
            <el-table-column label="跨天" width="80" align="center">
              <template #default="scope">
                <el-tag v-if="scope.row.isCrossDay === 1" type="warning" size="small">是</el-tag>
                <span v-else>否</span>
              </template>
            </el-table-column>
            <el-table-column label="时段范围" prop="timeRange" />
          </el-table>
        </el-card>
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button text @click="handleCancel">取 消</el-button>
      <el-button type="primary" :loading="submitLoading" :disabled="previewList.length === 0" @click="handleSubmit"> 确 定 </el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch, nextTick } from 'vue';
import { ElMessage, ElMessageBox, FormRules, FormInstance } from 'element-plus';
import { batchGenerateTimeSlotPreview, batchGenerateTimeSlotSave, getNextOrderNum } from '@/api/inspection/time-slot';
import { BatchGenerateForm, TimeSlotPreviewVO } from '@/api/inspection/time-slot/types';

interface Props {
  open: boolean;
  periodId: number;
}

interface Emits {
  (e: 'update:open', value: boolean): void;
  (e: 'success'): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

const title = '批量生成时段信息';
const formRef = ref<FormInstance>();
const previewLoading = ref(false);
const submitLoading = ref(false);
const previewList = ref<TimeSlotPreviewVO[]>([]);

// 表单数据
const form = reactive<BatchGenerateForm>({
  periodId: props.periodId,
  startDate: new Date().toISOString().split('T')[0], // 今天
  startTime: '00:00',
  intervalMinutes: 60,
  count: 12
});

// 表单校验规则
const rules: FormRules = {
  startDate: [{ required: true, message: '请选择开始日期', trigger: 'change' }],
  startTime: [{ required: true, message: '请选择开始时间', trigger: 'change' }],
  intervalMinutes: [
    { required: true, message: '请输入时间间隔', trigger: 'blur' },
    { type: 'number', min: 15, max: 1440, message: '时间间隔必须在15-1440分钟之间', trigger: 'blur' }
  ],
  count: [
    { required: true, message: '请输入生成数量', trigger: 'blur' },
    { type: 'number', min: 1, max: 48, message: '生成数量必须在1-48个之间', trigger: 'blur' }
  ]
};

// 计算属性
const dialogVisible = computed({
  get: () => props.open,
  set: (val) => emit('update:open', val)
});

const crossDayCount = computed(() => {
  return previewList.value.filter((item) => item.isCrossDay === 1).length;
});

// 监听periodId变化
watch(
  () => props.periodId,
  (newVal) => {
    form.periodId = newVal;
  },
  { immediate: true }
);

/**
 * 预览批量生成结果
 */
const handlePreview = async () => {
  try {
    await formRef.value?.validate();
    previewLoading.value = true;

    const previewData = {
      ...form,
      periodId: props.periodId
    };

    const res = await batchGenerateTimeSlotPreview(previewData);
    previewList.value = res.data.map((item, index) => ({
      ...item,
      orderNum: index + 1,
      timeRange: `${item.startTime} - ${item.endTime}`
    }));

    if (previewList.value.length === 0) {
      ElMessage.warning('未生成任何时段，请检查参数设置');
    } else {
      ElMessage.success(`预览成功，共生成 ${previewList.value.length} 个时段`);
    }
  } catch (error) {
    console.error('预览失败:', error);
    if (error !== false) {
      ElMessage.error('预览失败，请检查输入参数');
    }
  } finally {
    previewLoading.value = false;
  }
};

/**
 * 重置表单
 */
const handleReset = () => {
  formRef.value?.resetFields();
  previewList.value = [];
  form.startDate = new Date().toISOString().split('T')[0];
  form.startTime = '00:00';
  form.intervalMinutes = 60;
  form.count = 12;
  form.mode = 'continuous';
};

/**
 * 提交批量生成
 */
const handleSubmit = async () => {
  if (previewList.value.length === 0) {
    ElMessage.warning('请先预览生成结果');
    return;
  }

  try {
    await ElMessageBox.confirm(`确定要批量生成 ${previewList.value.length} 个时段信息吗？`, '确认提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    });

    submitLoading.value = true;

    const saveData = {
      ...form,
      periodId: props.periodId
    };

    await batchGenerateTimeSlotSave(saveData);
    ElMessage.success('批量生成成功');
    handleClose();
    emit('success');
  } catch (error) {
    if (error !== 'cancel') {
      console.error('批量生成失败:', error);
      ElMessage.error('批量生成失败');
    }
  } finally {
    submitLoading.value = false;
  }
};

/**
 * 取消操作
 */
const handleCancel = () => {
  handleClose();
};

/**
 * 关闭对话框
 */
const handleClose = () => {
  dialogVisible.value = false;
  nextTick(() => {
    handleReset();
  });
};
</script>

<style lang="scss" scoped>
:deep(.el-input-number) {
  width: 100%;
}

:deep(.el-date-editor) {
  width: 100%;
}

:deep(.el-time-picker) {
  width: 100%;
}
</style>
