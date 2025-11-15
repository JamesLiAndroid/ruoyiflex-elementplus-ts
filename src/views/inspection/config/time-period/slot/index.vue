<template>
  <div class="p-2">
    <!-- 返回按钮 -->
    <el-row :gutter="20" class="mb-4">
      <el-col :span="24">
        <el-button type="primary" icon="ArrowLeft" @click="goBack">返回时段定义列表</el-button>
      </el-col>
    </el-row>

    <!-- 时段定义基本信息卡片 -->
    <el-card shadow="never" class="mb-4">
      <template #header>
        <span>时段定义基本信息</span>
      </template>
      <el-descriptions :column="2" border>
        <el-descriptions-item label="时段名称">{{ periodName }}</el-descriptions-item>
        <el-descriptions-item label="时段类别">{{ periodCategoryLabel }}</el-descriptions-item>
        <el-descriptions-item label="时段信息数量">{{ slotList.length }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ periodRemark || '-' }}</el-descriptions-item>
      </el-descriptions>
    </el-card>

    <!-- 时段信息列表卡片 -->
    <el-card shadow="never">
      <template #header>
        <el-row :gutter="10" class="mb8">
          <el-col :span="1.5">
            <el-button v-hasPermi="['inspection:time-slot:add']" type="primary" plain icon="Plus" @click="handleAddSlot">新增时段信息</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['inspection:time-slot:edit']" type="success" plain icon="Edit" :disabled="single" @click="handleUpdateSlot()"
              >修改时段信息</el-button
            >
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['inspection:time-slot:remove']" type="danger" plain icon="Delete" :disabled="multiple" @click="handleDeleteSlot()"
              >删除时段信息</el-button
            >
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['inspection:time-slot:add']" type="warning" plain icon="Time" @click="handleBatchGenerate">批量生成</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="info" plain icon="Refresh" @click="getSlotList">刷新</el-button>
          </el-col>
        </el-row>
      </template>

      <el-table v-loading="loading" :data="slotList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column label="序号" type="index" width="60" align="center" />
        <el-table-column label="开始时间" prop="startTime" width="120" align="center" />
        <el-table-column label="结束时间" prop="endTime" width="120" align="center" />
        <el-table-column label="顺序号" prop="orderNum" width="100" align="center" />
        <el-table-column label="是否跨天" width="120" align="center">
          <template #default="scope">
            <el-tag :type="scope.row.isCrossDay === 1 ? 'warning' : 'success'" size="default">
              {{ scope.row.isCrossDayLabel }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="时段范围" width="150" align="center">
          <template #default="scope">
            <span>{{ scope.row.startTime }} - {{ scope.row.endTime }}</span>
            <el-icon v-if="scope.row.isCrossDay === 1" class="ml-1" style="color: #e6a23c"><Moon /></el-icon>
          </template>
        </el-table-column>
        <el-table-column label="创建时间" prop="createTime" width="160" align="center">
          <template #default="scope">
            <span>{{ parseTime(scope.row.createTime) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" align="center" width="200" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-button v-hasPermi="['inspection:time-slot:edit']" link type="primary" icon="Top" @click="handleMoveUp(scope.row)">上移</el-button>
            <el-button v-hasPermi="['inspection:time-slot:edit']" link type="primary" icon="Bottom" @click="handleMoveDown(scope.row)"
              >下移</el-button
            >
            <el-button v-hasPermi="['inspection:time-slot:edit']" link type="primary" icon="Edit" @click="handleUpdateSlot(scope.row)"
              >修改</el-button
            >
            <el-button v-hasPermi="['inspection:time-slot:remove']" link type="primary" icon="Delete" @click="handleDeleteSlot(scope.row)"
              >删除</el-button
            >
          </template>
        </el-table-column>
      </el-table>

      <pagination
        v-show="total > 0"
        v-model:page="queryParams.pageNum"
        v-model:limit="queryParams.pageSize"
        :total="total"
        @pagination="getSlotList"
      />
    </el-card>

    <!-- 新增或修改时段信息对话框 -->
    <el-dialog v-model="slotOpen" :title="slotTitle" width="500px" append-to-body>
      <el-form ref="slotFormRef" :model="slotForm" :rules="slotRules" label-width="100px">
        <el-form-item label="开始时间" prop="startTime">
          <el-time-picker
            v-model="slotForm.startTime"
            placeholder="选择开始时间"
            format="HH:mm"
            value-format="HH:mm"
            style="width: 100%"
            @change="handleTimeChange"
          />
        </el-form-item>
        <el-form-item label="结束时间" prop="endTime">
          <el-time-picker
            v-model="slotForm.endTime"
            placeholder="选择结束时间"
            format="HH:mm"
            value-format="HH:mm"
            style="width: 100%"
            @change="handleTimeChange"
          />
        </el-form-item>
        <el-form-item label="顺序号" prop="orderNum">
          <el-input-number v-model="slotForm.orderNum" :min="1" :max="999" controls-position="right" style="width: 100%" />
        </el-form-item>
        <el-form-item label="是否跨天" prop="isCrossDay">
          <el-radio-group v-model="slotForm.isCrossDay" @change="handleCrossDayChange">
            <el-radio :label="0">不跨天</el-radio>
            <el-radio :label="1">跨天</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item v-if="timeValidationHint" label="时间校验" prop="timeValidation">
          <el-alert :title="timeValidationHint" :type="timeValidationType" :closable="false" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button text @click="cancelSlot">取 消</el-button>
        <el-button type="primary" @click="submitSlotForm">确 定</el-button>
      </template>
    </el-dialog>

    <!-- 批量生成对话框 -->
    <BatchGenerateDialog v-model:open="batchGenerateOpen" :period-id="periodId" @success="handleBatchGenerateSuccess" />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, getCurrentInstance } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  listTimeSlot,
  addTimeSlot,
  updateTimeSlot,
  deleteTimeSlot,
  moveUpTimeSlot,
  moveDownTimeSlot,
  getNextOrderNum,
  validateTimeSlot,
  isCrossDaySlot
} from '@/api/inspection/time-slot';
import { TimeSlotVO, TimeSlotForm, BatchGenerateForm } from '@/api/inspection/time-slot/types';
import { getTimePeriod } from '@/api/inspection/time-period';
import BatchGenerateDialog from './components/BatchGenerateDialog.vue';
import { parseTime } from '@/utils/ruoyi';
import { FormRules, ElMessage, ElMessageBox } from 'element-plus';

const { proxy } = getCurrentInstance() as any;
const route = useRoute();
const router = useRouter();

// 表单引用
const slotFormRef = ref();

// 路由参数
const periodId = ref(Number(route.query.periodId));
const periodName = ref(String(route.query.periodName || ''));

// 时段定义基本信息
const periodCategory = ref('');
const periodCategoryLabel = ref('');
const periodRemark = ref('');

// 遮罩层
const loading = ref(true);
// 选中数组
const ids = ref<number[]>([]);
// 非单个禁用
const single = ref(true);
// 非多个禁用
const multiple = ref(true);
// 时段信息表格数据
const slotList = ref<TimeSlotVO[]>([]);
// 总条数
const total = ref(0);

// 查询参数
const queryParams = reactive({
  pageNum: 1,
  pageSize: 10,
  periodId: periodId.value
});

// 时段信息表单
const slotForm = reactive<TimeSlotForm>({
  slotId: undefined,
  periodId: periodId.value,
  startTime: '',
  endTime: '',
  orderNum: 1,
  isCrossDay: 0,
  version: undefined
});

// 对话框标题
const slotTitle = ref('');
// 是否显示对话框
const slotOpen = ref(false);
// 是否显示批量生成对话框
const batchGenerateOpen = ref(false);

// 时间校验提示
const timeValidationHint = ref('');
const timeValidationType = ref<'success' | 'warning' | 'error'>('success');

// 表单校验规则
const slotRules: FormRules = {
  startTime: [{ required: true, message: '请选择开始时间', trigger: 'change' }],
  endTime: [{ required: true, message: '请选择结束时间', trigger: 'change' }],
  orderNum: [
    { required: true, message: '请输入顺序号', trigger: 'blur' },
    { type: 'number', min: 1, max: 999, message: '顺序号必须在1-999之间', trigger: 'blur' }
  ],
  isCrossDay: [{ required: true, message: '请选择是否跨天', trigger: 'change' }]
};

/**
 * 返回上一页
 */
const goBack = () => {
  router.back();
};

/**
 * 查询时段信息列表
 */
const getSlotList = async () => {
  loading.value = true;
  try {
    const res = await listTimeSlot(periodId.value);
    slotList.value = res.data;
    total.value = res.data.length;
  } catch (error) {
    console.error('查询时段信息列表失败:', error);
  } finally {
    loading.value = false;
  }
};

/**
 * 获取时段定义基本信息
 */
const getPeriodBasicInfo = async () => {
  try {
    const res = await getTimePeriod(periodId.value);
    const data = res.data;
    periodCategory.value = data.periodCategory;
    periodCategoryLabel.value = data.periodCategoryLabel;
    periodRemark.value = data.remark || '';
  } catch (error) {
    console.error('获取时段定义基本信息失败:', error);
  }
};

/**
 * 多选框选中数据
 */
const handleSelectionChange = (selection: TimeSlotVO[]) => {
  ids.value = selection.map((item) => item.slotId);
  single.value = selection.length !== 1;
  multiple.value = !selection.length;
};

/**
 * 新增时段信息按钮操作
 */
const handleAddSlot = async () => {
  resetSlotForm();
  slotTitle.value = '新增时段信息';
  slotOpen.value = true;

  try {
    // 获取下一个顺序号
    const res = await getNextOrderNum(periodId.value);
    slotForm.orderNum = res.data;
  } catch (error) {
    console.error('获取下一个顺序号失败:', error);
    slotForm.orderNum = slotList.value.length + 1;
  }
};

/**
 * 修改时段信息按钮操作
 */
const handleUpdateSlot = async (row?: TimeSlotVO) => {
  const slotId = row?.slotId || ids.value[0];
  resetSlotForm();

  try {
    const targetSlot = row || slotList.value.find((item) => item.slotId === slotId);
    if (!targetSlot) {
      ElMessage.error('未找到时段信息');
      return;
    }

    // 填充表单数据
    slotForm.slotId = targetSlot.slotId;
    slotForm.periodId = targetSlot.periodId;
    slotForm.startTime = targetSlot.startTime;
    slotForm.endTime = targetSlot.endTime;
    slotForm.orderNum = targetSlot.orderNum;
    slotForm.isCrossDay = targetSlot.isCrossDay;
    slotForm.version = targetSlot.version;

    slotTitle.value = '修改时段信息';
    slotOpen.value = true;

    // 触发时间校验
    handleTimeChange();
  } catch (error) {
    console.error('获取时段信息详情失败:', error);
    ElMessage.error('获取时段信息详情失败');
  }
};

/**
 * 删除时段信息按钮操作
 */
const handleDeleteSlot = async (row?: TimeSlotVO) => {
  const slotIds = row ? [row.slotId] : ids.value;

  try {
    await ElMessageBox.confirm(`是否确认删除时段信息编号为"${slotIds.join(', ')}"的数据项？`, '系统提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    });

    if (row) {
      await deleteTimeSlot(row.slotId);
    } else {
      // 批量删除
      for (const id of slotIds) {
        await deleteTimeSlot(id);
      }
    }

    ElMessage.success('删除成功');
    getSlotList();
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除时段信息失败:', error);
      ElMessage.error('删除时段信息失败');
    }
  }
};

/**
 * 上移时段信息
 */
const handleMoveUp = async (row: TimeSlotVO) => {
  try {
    await moveUpTimeSlot(row.slotId);
    ElMessage.success('上移成功');
    getSlotList();
  } catch (error) {
    console.error('上移时段信息失败:', error);
    ElMessage.error('上移时段信息失败');
  }
};

/**
 * 下移时段信息
 */
const handleMoveDown = async (row: TimeSlotVO) => {
  try {
    await moveDownTimeSlot(row.slotId);
    ElMessage.success('下移成功');
    getSlotList();
  } catch (error) {
    console.error('下移时段信息失败:', error);
    ElMessage.error('下移时段信息失败');
  }
};

/**
 * 批量生成按钮操作
 */
const handleBatchGenerate = () => {
  batchGenerateOpen.value = true;
};

/**
 * 批量生成成功回调
 */
const handleBatchGenerateSuccess = () => {
  getSlotList();
};

/**
 * 提交时段信息表单
 */
const submitSlotForm = async () => {
  try {
    // 表单验证
    await slotFormRef.value.validate();

    // 验证时段信息
    await validateTimeSlot(slotForm);

    if (slotForm.slotId) {
      // 修改
      await updateTimeSlot(slotForm);
      ElMessage.success('修改成功');
    } else {
      // 新增
      await addTimeSlot(slotForm);
      ElMessage.success('新增成功');
    }

    slotOpen.value = false;
    getSlotList();
  } catch (error) {
    console.error('提交时段信息表单失败:', error);
    if (error !== false) {
      ElMessage.error('提交时段信息表单失败');
    }
  }
};

/**
 * 取消时段信息表单
 */
const cancelSlot = () => {
  slotOpen.value = false;
  resetSlotForm();
};

/**
 * 重置时段信息表单
 */
const resetSlotForm = () => {
  slotForm.slotId = undefined;
  slotForm.periodId = periodId.value;
  slotForm.startTime = '';
  slotForm.endTime = '';
  slotForm.orderNum = 1;
  slotForm.isCrossDay = 0;
  slotForm.version = undefined;

  timeValidationHint.value = '';
  timeValidationType.value = 'success';

  // 重置表单验证
  slotFormRef.value?.resetFields();
};

/**
 * 处理时间变化
 */
const handleTimeChange = async () => {
  if (!slotForm.startTime || !slotForm.endTime) {
    timeValidationHint.value = '';
    return;
  }

  try {
    // 验证时间格式
    const isValidStart = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/.test(slotForm.startTime);
    const isValidEnd = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/.test(slotForm.endTime);

    if (!isValidStart || !isValidEnd) {
      timeValidationHint.value = '时间格式不正确，请使用HH:mm格式';
      timeValidationType.value = 'error';
      return;
    }

    // 判断是否为跨天时段
    const res = await isCrossDaySlot(slotForm.startTime, slotForm.endTime);
    const isCrossDay = res.data;

    // 自动设置跨天标识
    slotForm.isCrossDay = isCrossDay ? 1 : 0;

    // 设置校验提示
    if (slotForm.isCrossDay === 0) {
      timeValidationHint.value = '不跨天时段：结束时间必须大于开始时间';
      timeValidationType.value = 'success';
    } else {
      timeValidationHint.value = '跨天时段：结束时间小于或等于开始时间，表示次日的时间';
      timeValidationType.value = 'warning';
    }

    // 根据当前设置验证时段逻辑
    if (slotForm.isCrossDay === 0 && !isCrossDay) {
      // 不跨天时段验证通过
      timeValidationHint.value = '时段设置正确：不跨天时段';
      timeValidationType.value = 'success';
    } else if (slotForm.isCrossDay === 1 && isCrossDay) {
      // 跨天时段验证通过
      timeValidationHint.value = '时段设置正确：跨天时段';
      timeValidationType.value = 'success';
    } else {
      // 验证失败
      if (slotForm.isCrossDay === 0) {
        timeValidationHint.value = '不跨天时段的结束时间必须大于开始时间';
      } else {
        timeValidationHint.value = '跨天时段的结束时间必须小于或等于开始时间';
      }
      timeValidationType.value = 'error';
    }
  } catch (error) {
    console.error('时间校验失败:', error);
    timeValidationHint.value = '时间校验失败';
    timeValidationType.value = 'error';
  }
};

/**
 * 处理跨天变化
 */
const handleCrossDayChange = () => {
  handleTimeChange();
};

// 初始化
onMounted(() => {
  getPeriodBasicInfo();
  getSlotList();
});
</script>

<style lang="scss" scoped>
.p-2 {
  padding: 8px;
}

.mb-4 {
  margin-bottom: 16px;
}

.ml-1 {
  margin-left: 4px;
}

.mt-4 {
  margin-top: 16px;
}

:deep(.el-dialog__body) {
  padding: 20px;
}

:deep(.el-descriptions__label) {
  width: 100px;
}

:deep(.el-input-number) {
  width: 100%;
}

:deep(.el-time-picker) {
  width: 100%;
}
</style>
