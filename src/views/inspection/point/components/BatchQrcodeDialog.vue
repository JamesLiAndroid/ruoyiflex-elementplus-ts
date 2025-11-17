<template>
  <el-dialog v-model="dialogVisible" title="批量生成二维码" width="920px" append-to-body>
    <div class="batch-qrcode-dialog">
      <!-- 筛选条件区域 -->
      <div class="filter-section">
        <el-row :gutter="10">
          <el-col :span="8">
            <el-select v-model="filters.deptId" placeholder="选择部门" clearable style="width: 100%">
              <el-option label="部门1" value="1" />
              <el-option label="部门2" value="2" />
            </el-select>
          </el-col>
          <el-col :span="6">
            <el-select v-model="filters.status" placeholder="状态" style="width: 100%">
              <el-option label="全部" value="" />
              <el-option label="启用" value="0" />
              <el-option label="停用" value="1" />
            </el-select>
          </el-col>
          <el-col :span="6">
            <el-button type="primary" @click="handleQuery">查询</el-button>
            <el-button @click="handleReset">重置</el-button>
          </el-col>
        </el-row>
      </div>

      <!-- 点位列表区域 -->
      <div class="point-list-section">
        <el-table
          ref="tableRef"
          v-loading="loading"
          :data="pointList"
          @selection-change="handleSelectionChange"
          height="400"
        >
          <el-table-column type="selection" width="55" />
          <el-table-column label="点位编号" prop="pointCode" width="120" />
          <el-table-column label="点位名称" prop="pointName" min-width="150" />
          <el-table-column label="所属部门" prop="deptId" width="100" />
          <el-table-column label="状态" prop="status" width="80">
            <template #default="scope">
              <el-tag v-if="scope.row.status === 0" type="success">启用</el-tag>
              <el-tag v-else type="danger">停用</el-tag>
            </template>
          </el-table-column>
        </el-table>

        <pagination
          v-model:page="queryParams.pageNum"
          v-model:limit="queryParams.pageSize"
          :total="total"
          @pagination="getList"
        />
      </div>
    </div>

    <!-- 底部操作区域 -->
    <template #footer>
      <div class="dialog-footer">
        <el-button
          type="primary"
          :disabled="selectedPointIds.length === 0"
          :loading="generating"
          @click="handleGenerate"
        >
          生成选中项
        </el-button>
        <el-button
          type="success"
          plain
          :icon="Printer"
          :disabled="selectedPointIds.length === 0"
          @click="handleExportTemplate"
        >
          导出打印模板
        </el-button>
        <el-button @click="dialogVisible = false">取消</el-button>
      </div>
    </template>

    <!-- 进度对话框 -->
    <el-dialog v-model="progressVisible" title="正在生成二维码..." width="420px" append-to-body :close-on-click-modal="false">
      <div class="progress-dialog">
        <el-progress :percentage="progressPercent" :status="progressStatus" />
        <div class="progress-text">{{ progressText }}</div>
      </div>
    </el-dialog>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, watch } from 'vue';
import { ElMessage } from 'element-plus';
import { Printer } from '@element-plus/icons-vue';
import { batchGenerateQrcode, getTaskStatus } from '@/api/inspection/point';
import { InspectionPointVO } from '@/api/inspection/point/types';

const props = defineProps<{
  modelValue: boolean;
}>();

const emit = defineEmits<{
  'update:modelValue': [value: boolean];
}>();

const dialogVisible = ref(false);
const loading = ref(false);
const generating = ref(false);
const progressVisible = ref(false);
const progressPercent = ref(0);
const progressStatus = ref<string | undefined>(undefined);
const progressText = ref('');
const selectedPointIds = ref<number[]>([]);
const pointList = ref<InspectionPointVO[]>([]);
const total = ref(0);
const tableRef = ref();

const queryParams = reactive({
  pageNum: 1,
  pageSize: 20,
  deptId: undefined as number | undefined,
  status: ''
});

const filters = reactive({
  deptId: '',
  status: '0'
});

// 监听 dialogVisible 变化
watch(
  () => props.modelValue,
  (newVal) => {
    dialogVisible.value = newVal;
    if (newVal) {
      getList();
    }
  },
  { immediate: true }
);

// 监听内部 dialogVisible 变化
watch(dialogVisible, (newVal) => {
  emit('update:modelValue', newVal);
  if (!newVal) {
    selectedPointIds.value = [];
  }
});

// 获取点位列表
const getList = async () => {
  loading.value = true;
  try {
    // TODO: 调用实际的查询接口
    // const response = await listPoint(queryParams);
    // pointList.value = response.data.rows;
    // total.value = response.data.total;

    // 模拟数据
    pointList.value = [
      { pointId: 1, pointCode: 'P001', pointName: '1号变压器', deptId: 1, status: 0 },
      { pointId: 2, pointCode: 'P002', pointName: '2号变压器', deptId: 1, status: 0 }
    ];
    total.value = 2;
  } catch (error) {
    console.error('获取列表失败:', error);
    ElMessage.error('获取列表失败');
  } finally {
    loading.value = false;
  }
};

// 查询
const handleQuery = () => {
  queryParams.deptId = filters.deptId ? Number(filters.deptId) : undefined;
  queryParams.status = filters.status;
  queryParams.pageNum = 1;
  getList();
};

// 重置
const handleReset = () => {
  filters.deptId = '';
  filters.status = '0';
  queryParams.deptId = undefined;
  queryParams.status = '0';
  queryParams.pageNum = 1;
  getList();
};

// 选择变化
const handleSelectionChange = (selection: InspectionPointVO[]) => {
  selectedPointIds.value = selection.map(item => item.pointId);
};

// 生成二维码
const handleGenerate = async () => {
  if (selectedPointIds.value.length === 0) {
    ElMessage.warning('请至少选择一个点位');
    return;
  }

  generating.value = true;
  progressVisible.value = true;
  progressPercent.value = 0;
  progressText.value = '正在创建任务...';

  try {
    const response = await batchGenerateQrcode({
      pointIds: selectedPointIds.value,
      format: 'zip'
    });

    const taskId = response.data.taskId;
    pollTaskStatus(taskId);
  } catch (error) {
    console.error('创建任务失败:', error);
    ElMessage.error('创建任务失败');
    progressVisible.value = false;
    generating.value = false;
  }
};

// 轮询任务状态
const pollTaskStatus = async (taskId: string) => {
  const maxPolls = 60; // 最多轮询60次(5分钟)
  const interval = 5000; // 5秒轮询一次
  let polls = 0;

  const timer = setInterval(async () => {
    polls++;

    try {
      const response = await getTaskStatus(taskId);
      const task = response.data;

      progressPercent.value = Math.round((task.completed / task.total) * 100);
      progressText.value = `正在生成 ${task.completed}/${task.total}`;

      if (task.status === 'completed') {
        clearInterval(timer);
        progressStatus.value = 'success';
        progressText.value = `二维码生成完成，共${task.total}个点位`;
        ElMessage.success(`二维码生成成功，共${task.total}个点位`);

        // 下载文件
        if (task.downloadUrl) {
          window.location.href = task.downloadUrl;
        }

        setTimeout(() => {
          progressVisible.value = false;
          generating.value = false;
          dialogVisible.value = false;
        }, 2000);
      } else if (task.status === 'failed' || polls >= maxPolls) {
        clearInterval(timer);
        progressStatus.value = 'exception';
        progressText.value = '二维码生成失败';
        ElMessage.error('二维码生成失败，请重试');
        setTimeout(() => {
          progressVisible.value = false;
          generating.value = false;
        }, 2000);
      }
    } catch (error) {
      console.error('查询任务状态失败:', error);
      if (polls >= maxPolls) {
        clearInterval(timer);
        progressStatus.value = 'exception';
        progressText.value = '二维码生成失败';
        ElMessage.error('二维码生成失败，请重试');
        setTimeout(() => {
          progressVisible.value = false;
          generating.value = false;
        }, 2000);
      }
    }
  }, interval);
};

// 导出打印模板
const handleExportTemplate = () => {
  if (selectedPointIds.value.length === 0) {
    ElMessage.warning('请至少选择一个点位');
    return;
  }

  ElMessage.info('导出打印模板功能待实现');
};
</script>

<style scoped>
.batch-qrcode-dialog {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.filter-section {
  padding: 16px;
  background: #f5f7fa;
  border-radius: 4px;
}

.point-list-section {
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  padding: 16px;
}

.dialog-footer {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}

.progress-dialog {
  padding: 20px;
}

.progress-text {
  margin-top: 16px;
  text-align: center;
  color: #606266;
  font-size: 14px;
}
</style>
