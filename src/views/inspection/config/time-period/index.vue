<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="search">
        <el-form ref="queryFormRef" :model="queryParams" :inline="true" label-width="80px">
          <el-form-item label="时段名称" prop="periodName">
            <el-input v-model="queryParams.periodName" placeholder="请输入时段名称" clearable style="width: 240px" @keyup.enter="handleQuery" />
          </el-form-item>
          <el-form-item label="时段类别" prop="periodCategory">
            <el-select v-model="queryParams.periodCategory" placeholder="请选择时段类别" clearable style="width: 240px">
              <el-option
                v-for="dict in time_period_category_options"
                :key="dict.value"
                :label="dict.label"
                :value="dict.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="创建时间" prop="createTime">
            <el-date-picker
              v-model="queryParams.createTime"
              style="width: 240px"
              value-format="yyyy-MM-dd"
              type="daterange"
              range-separator="-"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              @change="handleCreateTimeChange"
            />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
            <el-button icon="Refresh" @click="resetQuery">重置</el-button>
          </el-form-item>
        </el-form>
      </div>
    </transition>

    <el-card shadow="never">
      <template #header>
        <el-row :gutter="10" class="mb8">
          <el-col :span="1.5">
            <el-button v-hasPermi="['inspection:time-period:add']" type="primary" plain icon="Plus" @click="handleAdd">新增</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['inspection:time-period:edit']" type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()">修改</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['inspection:time-period:remove']" type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()">删除</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" @query-table="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" :data="periodList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column label="序号" type="index" width="60" align="center" />
        <el-table-column label="时段名称" prop="periodName" :show-overflow-tooltip="true" />
        <el-table-column label="时段类别" prop="periodCategoryLabel" width="120" />
        <el-table-column label="时段信息数量" prop="slotCount" width="120" align="center" />
        <el-table-column label="备注" prop="remark" :show-overflow-tooltip="true" />
        <el-table-column label="创建时间" prop="createTime" width="160">
          <template #default="scope">
            <span>{{ parseTime(scope.row.createTime) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" align="center" width="280" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-button v-hasPermi="['inspection:time-period:query']" link type="primary" icon="View" @click="handleView(scope.row)">详情</el-button>
            <el-button v-hasPermi="['inspection:time-period:edit']" link type="primary" icon="Edit" @click="handleUpdate(scope.row)">修改</el-button>
            <el-button v-hasPermi="['inspection:time-slot:list']" link type="primary" icon="Setting" @click="handleConfigureSlot(scope.row)">时段信息</el-button>
            <el-button v-hasPermi="['inspection:time-period:remove']" link type="primary" icon="Delete" @click="handleDelete(scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <pagination
        v-show="total > 0"
        v-model:page="queryParams.pageNum"
        v-model:limit="queryParams.pageSize"
        :total="total"
        @pagination="getList"
      />
    </el-card>

    <!-- 添加或修改时段定义对话框 -->
    <el-dialog v-model="open" :title="title" width="600px" append-to-body>
      <el-form ref="periodFormRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="时段名称" prop="periodName">
          <el-input v-model="form.periodName" placeholder="请输入时段名称" />
        </el-form-item>
        <el-form-item label="时段类别" prop="periodCategory">
          <el-select v-model="form.periodCategory" placeholder="请选择时段类别" @change="handleCategoryChange">
            <el-option
              v-for="dict in time_period_category_options"
              :key="dict.value"
              :label="dict.label"
              :value="dict.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item v-if="categoryHint" label="类别提示" prop="categoryHint">
          <el-alert :title="categoryHint" type="info" :closable="false" />
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" type="textarea" placeholder="请输入备注" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button text @click="cancel">取 消</el-button>
        <el-button type="primary" @click="submitForm">确 定</el-button>
      </template>
    </el-dialog>

    <!-- 时段定义详情对话框 -->
    <el-dialog v-model="detailOpen" title="时段定义详情" width="800px" append-to-body>
      <el-descriptions :column="2" border>
        <el-descriptions-item label="时段名称">{{ detail.periodName }}</el-descriptions-item>
        <el-descriptions-item label="时段类别">{{ detail.periodCategoryLabel }}</el-descriptions-item>
        <el-descriptions-item label="时段信息数量">{{ detail.slotCount }}</el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ parseTime(detail.createTime) }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ detail.remark || '-' }}</el-descriptions-item>
      </el-descriptions>

      <div v-if="detail.slots && detail.slots.length > 0" class="mt-4">
        <h4>时段信息列表：</h4>
        <el-table :data="detail.slots" size="small">
          <el-table-column label="序号" type="index" width="60" />
          <el-table-column label="开始时间" prop="startTime" width="100" />
          <el-table-column label="结束时间" prop="endTime" width="100" />
          <el-table-column label="顺序号" prop="orderNum" width="80" />
          <el-table-column label="是否跨天" width="100">
            <template #default="scope">
              <el-tag :type="scope.row.isCrossDay === 1 ? 'warning' : 'success'" size="small">
                {{ scope.row.isCrossDayLabel }}
              </el-tag>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { listTimePeriod, getTimePeriod, addTimePeriod, updateTimePeriod, deleteTimePeriod } from '@/api/inspection/time-period';
import { TimePeriodVO, TimePeriodForm, TimePeriodPageQuery } from '@/api/inspection/time-period/types';
import { getDicts } from '@/api/system/dict/data';
import { parseTime } from '@/utils/ruoyi';
import { FormRules, ElMessage, ElMessageBox } from 'element-plus';

const { proxy } = getCurrentInstance() as any;

// 时段类别常量定义
const TimePeriodCategoryLabels: Record<string, string> = {
  'THREE_SHIFT': '三班倒',
  'TWO_SHIFT': '两班倒',
  'FULL_DAY': '24小时',
  'SINGLE_SHIFT': '单班'
};

const TimePeriodCategorySuggestedCounts: Record<string, number> = {
  'THREE_SHIFT': 3,
  'TWO_SHIFT': 2,
  'FULL_DAY': 24,
  'SINGLE_SHIFT': 1
};

const TimePeriodCategoryDescriptions: Record<string, string> = {
  'THREE_SHIFT': '早班、中班、晚班',
  'TWO_SHIFT': '白班、夜班',
  'FULL_DAY': '每小时一个时段',
  'SINGLE_SHIFT': '全天一个时段'
};

// 表单 ref
const queryFormRef = ref();
const periodFormRef = ref();

// 遮罩层
const loading = ref(true);
// 选中数组
const ids = ref<number[]>([]);
// 非单个禁用
const single = ref(true);
// 非多个禁用
const multiple = ref(true);
// 显示搜索条件
const showSearch = ref(true);
// 总条数
const total = ref(0);
// 时段定义表格数据
const periodList = ref<TimePeriodVO[]>([]);
// 时段类别选项
const time_period_category_options = ref<DictDataOption[]>([]);
// 弹出层标题
const title = ref('');
// 是否显示弹出层
const open = ref(false);
// 是否显示详情弹出层
const detailOpen = ref(false);
// 类别提示
const categoryHint = ref('');

// 查询参数
const queryParams = reactive<TimePeriodPageQuery & { createTime: string[] }>({
  pageNum: 1,
  pageSize: 10,
  periodName: '',
  periodCategory: '',
  createTime: [],
  createTimeBegin: '',
  createTimeEnd: ''
});

// 表单参数
const form = reactive<TimePeriodForm>({
  periodId: undefined,
  periodName: '',
  periodCategory: '',
  remark: '',
  version: undefined
});

// 详情数据
const detail = reactive<Partial<TimePeriodVO>>({});

// 表单校验规则
const rules: FormRules = {
  periodName: [
    { required: true, message: '时段名称不能为空', trigger: 'blur' },
    { max: 50, message: '时段名称长度不能超过50个字符', trigger: 'blur' }
  ],
  periodCategory: [
    { required: true, message: '请选择时段类别', trigger: 'change' }
  ],
  remark: [
    { max: 500, message: '备注长度不能超过500个字符', trigger: 'blur' }
  ]
};

/**
 * 查询时段定义列表
 */
const getList = async () => {
  loading.value = true;
  try {
    const res = await listTimePeriod(queryParams);
    periodList.value = res.rows;
    total.value = res.total;
  } catch (error) {
    console.error('查询时段定义列表失败:', error);
    ElMessage.error('查询时段定义列表失败');
  } finally {
    loading.value = false;
  }
};

/**
 * 搜索按钮操作
 */
const handleQuery = () => {
  queryParams.pageNum = 1;
  getList();
};

/**
 * 处理创建时间范围变化
 */
const handleCreateTimeChange = (value: string[] | null) => {
  if (value && value.length === 2) {
    queryParams.createTimeBegin = value[0];
    queryParams.createTimeEnd = value[1];
  } else {
    queryParams.createTimeBegin = '';
    queryParams.createTimeEnd = '';
  }
};

/**
 * 重置查询
 */
const resetQuery = () => {
  queryFormRef.value?.resetFields();
  queryParams.createTime = [];
  queryParams.createTimeBegin = '';
  queryParams.createTimeEnd = '';
  handleQuery();
};

/**
 * 多选框选中数据
 */
const handleSelectionChange = (selection: TimePeriodVO[]) => {
  ids.value = selection.map(item => item.periodId);
  single.value = selection.length !== 1;
  multiple.value = !selection.length;
};

/**
 * 新增按钮操作
 */
const handleAdd = () => {
  reset();
  title.value = '新增时段定义';
  open.value = true;
};

/**
 * 修改按钮操作
 */
const handleUpdate = async (row?: TimePeriodVO) => {
  const periodId = row?.periodId || ids.value[0];
  reset();

  try {
    const res = await getTimePeriod(periodId);
    const data = res.data;

    // 填充表单数据
    form.periodId = data.periodId;
    form.periodName = data.periodName;
    form.periodCategory = data.periodCategory;
    form.remark = data.remark || '';
    form.version = data.version;

    title.value = '修改时段定义';
    open.value = true;
  } catch (error) {
    console.error('获取时段定义详情失败:', error);
    ElMessage.error('获取时段定义详情失败');
  }
};

/**
 * 详情按钮操作
 */
const handleView = async (row: TimePeriodVO) => {
  try {
    const res = await getTimePeriod(row.periodId);
    Object.assign(detail, res.data);
    detailOpen.value = true;
  } catch (error) {
    console.error('获取时段定义详情失败:', error);
    ElMessage.error('获取时段定义详情失败');
  }
};

/**
 * 时段信息配置按钮操作
 */
const handleConfigureSlot = (row: TimePeriodVO) => {
  goToSlotConfig(row);
};

/**
 * 删除按钮操作
 */
const handleDelete = async (row?: TimePeriodVO) => {
  const periodIds = row ? [row.periodId] : ids.value;

  try {
    await ElMessageBox.confirm(
      `是否确认删除时段定义编号为"${periodIds.join(', ')}"的数据项？`,
      '系统提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    );

    if (row) {
      await deleteTimePeriod(row.periodId);
    } else {
      // 批量删除
      for (const id of periodIds) {
        await deleteTimePeriod(id);
      }
    }

    ElMessage.success('删除成功');
    getList();
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除时段定义失败:', error);
      ElMessage.error('删除时段定义失败');
    }
  }
};

/**
 * 提交表单
 */
const submitForm = async () => {
  const formRef = proxy.$refs.periodFormRef as any;

  try {
    await formRef.validate();

    if (form.periodId) {
      // 修改
      await updateTimePeriod(form);
      ElMessage.success('修改成功');
    } else {
      // 新增
      await addTimePeriod(form);
      ElMessage.success('新增成功');
    }

    open.value = false;
    getList();
  } catch (error) {
    console.error('提交表单失败:', error);
    if (error !== false) {
      ElMessage.error('提交表单失败');
    }
  }
};

/**
 * 取消按钮
 */
const cancel = () => {
  open.value = false;
  reset();
};

/**
 * 重置表单
 */
const reset = () => {
  form.periodId = undefined;
  form.periodName = '';
  form.periodCategory = '';
  form.remark = '';
  form.version = undefined;
  categoryHint.value = '';

  periodFormRef.value?.resetFields();
};

/**
 * 处理时段类别变化
 */
const handleCategoryChange = (value: string) => {
  if (value) {
    const suggestedCount = TimePeriodCategorySuggestedCounts[value];
    const description = TimePeriodCategoryDescriptions[value];
    categoryHint.value = `您选择了【${TimePeriodCategoryLabels[value]}】，建议配置${suggestedCount}个时段信息（${description}）`;
  } else {
    categoryHint.value = '';
  }
};

/**
 * 跳转到时段信息配置页面
 */
const goToSlotConfig = (row: TimePeriodVO) => {
  // 使用Vue Router跳转到时段信息配置页面
  // 路径：inspection/time-slot/index
  proxy.$router.push({
    path: '/inspection/time-slot/index',
    query: { periodId: row.periodId, periodName: row.periodName }
  });
};

// 初始化
onMounted(() => {
  getList();

  // 加载时段类别字典
  getDicts('time_period_category').then(response => {
    // 转换字典数据格式：DictDataVO[] -> DictDataOption[]
    time_period_category_options.value = (response.data || []).map(dict => ({
      label: dict.dictLabel,
      value: dict.dictValue
    }));
  }).catch(error => {
    console.error('获取时段类别字典失败:', error);
    ElMessage.warning('获取时段类别字典失败，请检查字典配置');
    time_period_category_options.value = [];
  });
});
</script>

<style lang="scss" scoped>
.search {
  margin-bottom: 10px;
}

:deep(.el-dialog__body) {
  padding: 20px;
}

:deep(.el-descriptions__label) {
  width: 120px;
}

.mt-4 {
  margin-top: 16px;
}
</style>