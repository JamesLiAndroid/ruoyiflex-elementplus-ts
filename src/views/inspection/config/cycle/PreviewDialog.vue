<template>
  <el-dialog
    v-model="dialogVisible"
    title="周期预览"
    width="900px"
    append-to-body
    :close-on-click-modal="false"
  >
    <!-- 加载状态 -->
    <div v-loading="loading" :element-loading-text="loadingText">
      <!-- 周期配置摘要 -->
      <el-descriptions v-if="previewData" :column="2" border class="mb-4">
        <el-descriptions-item label="周期名称">
          {{ previewData.cycleInfo.cycleName }}
        </el-descriptions-item>
        <el-descriptions-item label="周期类型">
          {{ previewData.cycleInfo.cycleTypeLabel }}
        </el-descriptions-item>
        <el-descriptions-item label="关联时段">
          {{ previewData.cycleInfo.periodName || '无' }}
        </el-descriptions-item>
        <el-descriptions-item label="配置详情">
          {{ previewData.cycleInfo.configDisplay }}
        </el-descriptions-item>
        <el-descriptions-item label="生效日期">
          {{ previewData.cycleInfo.effectiveDate || '无' }}
        </el-descriptions-item>
        <el-descriptions-item label="失效日期">
          {{ previewData.cycleInfo.expiryDate || '永久有效' }}
        </el-descriptions-item>
      </el-descriptions>

      <!-- 预览数量选择 -->
      <div class="mb-4 flex items-center">
        <span class="mr-2">预览数量:</span>
        <el-radio-group v-model="previewCount" @change="handlePreviewCountChange">
          <el-radio-button :label="10">10次</el-radio-button>
          <el-radio-button :label="20">20次</el-radio-button>
          <el-radio-button :label="30">30次</el-radio-button>
          <el-radio-button :label="50">50次</el-radio-button>
        </el-radio-group>
      </div>

      <!-- 预览列表 -->
      <el-table
        v-if="previewData && previewData.previewList.length > 0"
        :data="previewData.previewList"
        border
        max-height="500"
      >
        <el-table-column label="序号" prop="sequence" width="60" align="center" />
        <el-table-column label="执行日期" prop="executionDate" width="120" align="center">
          <template #default="scope">
            <span :class="{ 'text-red-500 font-bold': scope.row.isWeekend }">
              {{ scope.row.executionDate }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="星期" prop="weekday" width="80" align="center">
          <template #default="scope">
            <el-tag :type="scope.row.isWeekend ? 'danger' : ''">
              {{ scope.row.weekday }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="执行时段" min-width="200">
          <template #default="scope">
            <div v-if="scope.row.timeSlots && scope.row.timeSlots.length > 0">
              <el-tag
                v-for="(slot, index) in scope.row.timeSlots"
                :key="index"
                :type="slot.isCrossDay ? 'warning' : 'info'"
                class="mr-1 mb-1"
              >
                {{ slot.timeRange }}
                <span v-if="slot.isCrossDay" class="ml-1">（跨天）</span>
              </el-tag>
            </div>
            <span v-else class="text-gray-400">无时段信息</span>
          </template>
        </el-table-column>
      </el-table>

      <!-- 空状态 -->
      <el-empty v-else-if="!loading" description="未找到符合条件的执行日期，请检查周期配置" />
    </div>

    <!-- 底部按钮 -->
    <template #footer>
      <el-button @click="handleClose">关闭</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { ElMessage } from 'element-plus';
import { previewCycle } from '@/api/inspection/cycle';
import { CyclePreviewVO } from '@/api/inspection/cycle/types';

// 组件props
interface Props {
  modelValue: boolean;
  cycleId?: number;
}

// 组件emits
interface Emits {
  (e: 'update:modelValue', value: boolean): void;
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: false,
  cycleId: undefined
});

const emit = defineEmits<Emits>();

// 响应式数据
const loading = ref(false);
const loadingText = ref('正在计算预览数据...');
const previewCount = ref(10);
const previewData = ref<CyclePreviewVO>();

// 计算属性
const dialogVisible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
});

// 方法
/**
 * 加载预览数据
 */
const loadPreviewData = async () => {
  if (!props.cycleId) {
    ElMessage.warning('周期ID不能为空');
    return;
  }

  loading.value = true;
  loadingText.value = `正在计算预览数据（${previewCount.value}次）...`;

  try {
    const res = await previewCycle(props.cycleId, previewCount.value);
    previewData.value = res.data;
  } catch (error) {
    console.error('加载预览数据失败:', error);
    ElMessage.error('加载预览数据失败');
  } finally {
    loading.value = false;
  }
};

/**
 * 预览数量改变事件
 */
const handlePreviewCountChange = () => {
  loadPreviewData();
};

/**
 * 关闭对话框
 */
const handleClose = () => {
  dialogVisible.value = false;
};

/**
 * 对外暴露的方法 - 打开对话框
 */
const open = () => {
  dialogVisible.value = true;
  previewData.value = undefined;
  previewCount.value = 10;
  loadPreviewData();
};

// 暴露方法给父组件
defineExpose({
  open
});
</script>

<style scoped lang="scss">
.mb-4 {
  margin-bottom: 16px;
}

.mr-1 {
  margin-right: 4px;
}

.mr-2 {
  margin-right: 8px;
}

.mb-1 {
  margin-bottom: 4px;
}

.ml-1 {
  margin-left: 4px;
}

.flex {
  display: flex;
}

.items-center {
  align-items: center;
}

.text-red-500 {
  color: #f56c6c;
}

.text-gray-400 {
  color: #909399;
}

.font-bold {
  font-weight: bold;
}
</style>
