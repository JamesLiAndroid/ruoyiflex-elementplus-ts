<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="search">
        <el-form ref="queryFormRef" :model="queryParams" :inline="true" label-width="80px">
          <el-form-item label="周期名称" prop="cycleName">
            <el-input v-model="queryParams.cycleName" placeholder="请输入周期名称" clearable style="width: 240px" @keyup.enter="handleQuery" />
          </el-form-item>
          <el-form-item label="周期类型" prop="cycleType">
            <el-select v-model="queryParams.cycleType" placeholder="请选择周期类型" clearable style="width: 240px">
              <el-option
                v-for="dict in inspection_cycle_type"
                :key="dict.value"
                :label="dict.label"
                :value="dict.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="是否启用" prop="isEnabled">
            <el-select v-model="queryParams.isEnabled" placeholder="请选择状态" clearable style="width: 240px">
              <el-option :label="'全部'" :value="undefined" />
              <el-option :label="'启用'" :value="1" />
              <el-option :label="'禁用'" :value="0" />
            </el-select>
          </el-form-item>
          <el-form-item label="创建时间" prop="createTime">
            <el-date-picker
              v-model="queryParams.createTime"
              style="width: 240px"
              value-format="YYYY-MM-DD"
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
            <el-button v-hasPermi="['inspection:cycle:add']" type="primary" plain icon="Plus" @click="handleAdd">新增</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['inspection:cycle:edit']" type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()">修改</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['inspection:cycle:remove']" type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()">删除</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" @query-table="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" :data="cycleList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column label="序号" type="index" width="60" align="center" />
        <el-table-column label="周期名称" prop="cycleName" :show-overflow-tooltip="true" />
        <el-table-column label="周期类型" prop="cycleTypeLabel" width="120" />
        <el-table-column label="生效日期" prop="effectiveDate" width="120" />
        <el-table-column label="失效日期" prop="expiryDate" width="120" />
        <el-table-column label="是否启用" width="100">
          <template #default="scope">
            <el-tag :type="scope.row.isEnabled === 1 ? 'success' : 'info'">
              {{ scope.row.isEnabledLabel }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="锁定次数" width="100">
          <template #default="scope">
            <el-tag v-if="scope.row.lockCount > 0" type="danger" effect="dark">
              🔒 {{ scope.row.lockCount }}
            </el-tag>
            <span v-else>{{ scope.row.lockCount }}</span>
          </template>
        </el-table-column>
        <el-table-column label="创建时间" prop="createTime" width="160">
          <template #default="scope">
            <span>{{ parseTime(scope.row.createTime) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" align="center" width="320" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-button v-hasPermi="['inspection:cycle:query']" link type="primary" icon="View" @click="handleView(scope.row)">详情</el-button>
            <el-button v-hasPermi="['inspection:cycle:query']" link type="primary" icon="Calendar" @click="handlePreview(scope.row)">预览</el-button>
            <el-button v-hasPermi="['inspection:cycle:edit']" link type="primary" icon="Edit" @click="handleUpdate(scope.row)">修改</el-button>
            <el-button v-hasPermi="['inspection:cycle:edit']" link type="primary" icon="Switch" @click="handleToggleStatus(scope.row)">
              {{ scope.row.isEnabled === 1 ? '禁用' : '启用' }}
            </el-button>
            <el-button v-hasPermi="['inspection:cycle:remove']" link type="primary" icon="Delete" @click="handleDelete(scope.row)">删除</el-button>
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

    <!-- 添加或修改周期对话框 -->
    <el-dialog v-model="open" :title="title" width="900px" append-to-body>
      <el-form ref="cycleFormRef" :model="form" :rules="rules" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="周期名称" prop="cycleName">
              <el-input v-model="form.cycleName" placeholder="请输入周期名称" @blur="handleCycleNameBlur" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="周期类型" prop="cycleType">
              <el-select v-model="form.cycleType" placeholder="请选择周期类型" @change="handleCycleTypeChange">
                <el-option
                  v-for="dict in inspection_cycle_type"
                  :key="dict.value"
                  :label="dict.label"
                  :value="dict.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="是否启用" prop="isEnabled">
              <el-radio-group v-model="form.isEnabled">
                <el-radio :label="1">启用</el-radio>
                <el-radio :label="0">禁用</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="生效日期" prop="effectiveDate">
              <el-date-picker
                v-model="form.effectiveDate"
                type="date"
                placeholder="请选择生效日期"
                style="width: 100%"
                value-format="YYYY-MM-DD"
                :disabled-date="disabledDate"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="失效日期" prop="expiryDate">
              <el-date-picker
                v-model="form.expiryDate"
                type="date"
                placeholder="请选择失效日期（可选）"
                style="width: 100%"
                value-format="YYYY-MM-DD"
                :disabled-date="disabledDate"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 周期类型特定配置区域 -->
        <!-- 每日周期 - 无需额外配置 -->
        <el-row v-if="form.cycleType === 'DAILY'" :gutter="20">
          <el-col :span="24">
            <el-alert title="每日周期无需额外配置，系统每天会根据关联时段自动生成任务" type="info" :closable="false" />
          </el-col>
        </el-row>

        <!-- 每周周期 -->
        <el-row v-if="form.cycleType === 'WEEKLY'" :gutter="20">
          <el-col :span="24">
            <el-form-item label="执行星期" prop="weekdays">
              <el-checkbox-group v-model="form.weekdays">
                <el-checkbox :label="1">周一</el-checkbox>
                <el-checkbox :label="2">周二</el-checkbox>
                <el-checkbox :label="3">周三</el-checkbox>
                <el-checkbox :label="4">周四</el-checkbox>
                <el-checkbox :label="5">周五</el-checkbox>
                <el-checkbox :label="6">周六</el-checkbox>
                <el-checkbox :label="7">周日</el-checkbox>
              </el-checkbox-group>
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 每月周期 -->
        <template v-if="form.cycleType === 'MONTHLY'">
          <el-row :gutter="20">
            <el-col :span="24">
              <el-form-item label="执行日期" prop="days">
                <el-select v-model="form.days" multiple placeholder="请选择日期" style="width: 100%">
                  <el-option v-for="i in 31" :key="i" :label="i + '日'" :value="i" />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="24">
              <el-form-item label="无效日期策略" prop="invalidDayStrategy">
                <el-select v-model="form.invalidDayStrategy" placeholder="请选择策略" style="width: 100%">
                  <el-option label="跳过（如2月31日不生成任务）" value="SKIP" />
                  <el-option label="使用当月最后一天（如2月31日改为2月28/29日）" value="LAST_DAY" />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
        </template>

        <!-- 每年周期 -->
        <template v-if="form.cycleType === 'YEARLY'">
          <el-row :gutter="20">
            <el-col :span="24">
              <el-form-item label="执行日期" prop="dates">
                <el-date-picker
                  v-model="form.dates"
                  type="dates"
                  placeholder="选择多个日期（月-日）"
                  style="width: 100%"
                  format="MM-DD"
                  value-format="MM-DD"
                />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="24">
              <el-form-item label="无效日期策略" prop="invalidDayStrategy">
                <el-select v-model="form.invalidDayStrategy" placeholder="请选择策略" style="width: 100%">
                  <el-option label="跳过（如非闰年的2月29日不生成任务）" value="SKIP" />
                  <el-option label="使用当月最后一天（如非闰年2月29日改为2月28日）" value="LAST_DAY" />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
        </template>

        <!-- 临时周期 -->
        <el-row v-if="form.cycleType === 'AD_HOC'" :gutter="20">
          <el-col :span="24">
            <el-form-item label="执行日期" prop="dates">
              <el-date-picker
                v-model="form.dates"
                type="dates"
                placeholder="选择多个具体日期"
                style="width: 100%"
                format="YYYY-MM-DD"
                value-format="YYYY-MM-DD"
                :disabled-date="disabledAdHocDate"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="备注" prop="remark">
              <el-input v-model="form.remark" type="textarea" placeholder="请输入备注" :rows="3" maxlength="500" show-word-limit />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>

      <!-- 锁定状态警告 -->
      <el-alert v-if="form.lockCount && form.lockCount > 0" title="该周期正在被使用" type="warning" :closable="false" class="mb-2">
        <template #default>
          该周期正在被{{ form.lockCount }}个任务使用，周期类型、关联路线、时段和配置无法修改
        </template>
      </el-alert>

      <template #footer>
        <el-button text @click="cancel">取 消</el-button>
        <el-button type="primary" :loading="buttonLoading" @click="submitForm">确 定</el-button>
      </template>
    </el-dialog>

    <!-- 周期详情对话框 -->
    <el-dialog v-model="detailOpen" title="周期详情" width="800px" append-to-body>
      <el-descriptions :column="2" border>
        <el-descriptions-item label="周期名称">{{ detail.cycleName }}</el-descriptions-item>
        <el-descriptions-item label="周期类型">{{ detail.cycleTypeLabel }}</el-descriptions-item>
        <el-descriptions-item label="生效日期">{{ detail.effectiveDate }}</el-descriptions-item>
        <el-descriptions-item label="失效日期">{{ detail.expiryDate || '永久有效' }}</el-descriptions-item>
        <el-descriptions-item label="是否启用">
          <el-tag :type="detail.isEnabled === 1 ? 'success' : 'info'">
            {{ detail.isEnabledLabel }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="锁定次数">{{ detail.lockCount }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ detail.remark || '-' }}</el-descriptions-item>
      </el-descriptions>

      <!-- 周期配置详情 -->
      <div v-if="detail.cycleType" class="mt-4">
        <h4>周期配置详情</h4>
        <el-descriptions :column="1" border>
          <template v-if="detail.cycleType === 'WEEKLY'">
            <el-descriptions-item label="执行星期">
              {{ getWeekdaysText(detail.weekdays) }}
            </el-descriptions-item>
          </template>
          <template v-else-if="detail.cycleType === 'MONTHLY'">
            <el-descriptions-item label="执行日期">{{ detail.days?.map(d => d + '日').join(', ') }}</el-descriptions-item>
            <el-descriptions-item label="无效日期策略">{{ detail.invalidDayStrategy === 'SKIP' ? '跳过' : '使用当月最后一天' }}</el-descriptions-item>
          </template>
          <template v-else-if="detail.cycleType === 'YEARLY'">
            <el-descriptions-item label="执行日期">{{ detail.dates?.join(', ') }}</el-descriptions-item>
            <el-descriptions-item label="无效日期策略">{{ detail.invalidDayStrategy === 'SKIP' ? '跳过' : '使用当月最后一天' }}</el-descriptions-item>
          </template>
          <template v-else-if="detail.cycleType === 'AD_HOC'">
            <el-descriptions-item label="执行日期">{{ detail.dates?.join(', ') }}</el-descriptions-item>
          </template>
          <template v-else>
            <el-descriptions-item label="配置说明">无需额外配置，每天执行</el-descriptions-item>
          </template>
        </el-descriptions>
      </div>
    </el-dialog>

    <!-- 预览对话框 -->
    <PreviewDialog ref="previewDialogRef" v-model="previewOpen" :cycle-id="currentCycleId" />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch, getCurrentInstance, toRefs } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { useRouter } from 'vue-router';
import { useDict } from '@/utils/dict';
import { parseTime } from '@/utils/ruoyi';
import { addCycle, updateCycle, deleteCycle, listCycle as fetchCycleList, getCycle, checkCycleNameUnique, toggleCycleStatus } from '@/api/inspection/cycle';
import type { CycleForm, CycleVO, CycleQuery } from '@/api/inspection/cycle/types';
import PreviewDialog from './PreviewDialog.vue';

const router = useRouter();
const { proxy } = getCurrentInstance() as any;
const { inspection_cycle_type } = toRefs<any>(proxy?.useDict('inspection_cycle_type'));

// 表单引用
const cycleFormRef = ref();
const queryFormRef = ref();

// 数据列表
const cycleList = ref<CycleVO[]>([]);

// 加载状态
const loading = ref(false);
const buttonLoading = ref(false);

// 列表选中项
const ids = ref<number[]>([]);
const single = ref(true);
const multiple = ref(true);

// 搜索框
const showSearch = ref(true);

// 分页
const total = ref(0);

// 打开对话框
const open = ref(false);
const detailOpen = ref(false);
const previewOpen = ref(false);
const title = ref('');

// 当前周期ID（用于预览）
const currentCycleId = ref<number>();

// 预览对话框引用
const previewDialogRef = ref();

// 表单数据
const form = reactive<CycleForm>({
  cycleId: undefined,
  cycleName: '',
  cycleType: undefined as any,
  effectiveDate: '',
  expiryDate: '',
  isEnabled: 1,
  remark: '',
  // 周期配置
  weekdays: [],
  days: [],
  invalidDayStrategy: undefined as any,
  dates: [],
  version: undefined,
  lockCount: undefined
});

// 查询参数
const queryParams = reactive<CycleQuery & { pageNum: number; pageSize: number }>({
  pageNum: 1,
  pageSize: 10,
  cycleName: '',
  cycleType: undefined,
  isEnabled: undefined,
  createTime: undefined,
  createTimeBegin: undefined,
  createTimeEnd: undefined
});

// 详情数据
const detail = reactive<any>({});

/**
 * 禁用过去的日期
 */
const disabledDate = (time: Date) => {
  return time.getTime() < Date.now() - 8.64e7; // 今天之前的日期禁用
};

/**
 * 禁用过去或今天的日期（用于临时周期）
 */
const disabledAdHocDate = (time: Date) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return time.getTime() < today.getTime();
};

/**
 * 获取星期显示文本
 */
const getWeekdaysText = (weekdays?: number[]) => {
  if (!weekdays || weekdays.length === 0) return '-';
  const weekdayMap: Record<number, string> = {
    1: '周一', 2: '周二', 3: '周三', 4: '周四', 5: '周五', 6: '周六', 7: '周日'
  };
  return weekdays.map(w => weekdayMap[w]).join(', ');
};

/**
 * 创建时间范围变化
 */
const handleCreateTimeChange = (dates: string[]) => {
  if (dates && dates.length === 2) {
    queryParams.createTimeBegin = dates[0];
    queryParams.createTimeEnd = dates[1];
  } else {
    queryParams.createTimeBegin = undefined;
    queryParams.createTimeEnd = undefined;
  }
};

/**
 * 周期类型变化
 */
const handleCycleTypeChange = (value: string) => {
  // 清空之前的配置
  form.weekdays = [];
  form.days = [];
  form.invalidDayStrategy = undefined as any;
  form.dates = [];
};

/**
 * 周期名称失焦事件，检查名称唯一性
 */
const handleCycleNameBlur = async () => {
  if (!form.cycleName || form.cycleName.trim() === '') return;

  try {
    const excludeId = form.cycleId;
    const isUnique = await checkCycleNameUnique(form.cycleName, excludeId);
    if (!isUnique) {
      ElMessage.warning('周期名称已存在，请输入其他名称');
    }
  } catch (error) {
    console.error('检查周期名称唯一性失败', error);
  }
};

/**
 * 重置查询
 */
const resetQuery = () => {
  queryParams.cycleName = '';
  queryParams.cycleType = undefined;
  queryParams.isEnabled = undefined;
  queryParams.createTime = undefined;
  queryParams.createTimeBegin = undefined;
  queryParams.createTimeEnd = undefined;
  handleQuery();
};

/**
 * 搜索
 */
const handleQuery = () => {
  getList();
};

/**
 * 获取列表数据
 */
const getList = async () => {
  loading.value = true;
  try {
    const res = await fetchCycleList(queryParams);
    cycleList.value = res.rows;
    total.value = res.total;
  } catch (error: any) {
    ElMessage.error(error.message || '获取周期列表失败');
  } finally {
    loading.value = false;
  }
};

/**
 * 新增
 */
const handleAdd = () => {
  resetForm();
  title.value = '新增周期';
  open.value = true;
};

/**
 * 修改
 */
const handleUpdate = async (row?: CycleVO) => {
  resetForm();
  if (row && row.cycleId) {
    try {
      // 调用详情接口获取完整数据（包括反序列化的周期配置）
      const res = await getCycle(row.cycleId);
      Object.assign(form, res.data);
      title.value = '修改周期';
      open.value = true;
    } catch (error: any) {
      ElMessage.error(error.message || '获取周期详情失败');
    }
  } else {
    open.value = true;
  }
};

/**
 * 删除
 */
const handleDelete = async (row?: CycleVO) => {
  const cycleIds = row ? [row.cycleId] : ids.value;
  if (cycleIds.length === 0) {
    ElMessage.warning('请选择要删除的数据');
    return;
  }

  try {
    await ElMessageBox.confirm('确定要删除选中的周期吗？', '警告', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    });

    await deleteCycle(cycleIds[0]);
    ElMessage.success('删除成功');
    getList();
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || '删除失败');
    }
  }
};

/**
 * 切换启用状态
 */
const handleToggleStatus = async (row: CycleVO) => {
  const isEnabled = row.isEnabled === 1 ? 0 : 1;
  const statusText = isEnabled === 1 ? '启用' : '禁用';

  try {
    await ElMessageBox.confirm(`确定要${statusText}该周期吗？`, '警告', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    });

    await toggleCycleStatus(row.cycleId, isEnabled, row.version);
    ElMessage.success(`${statusText}成功`);
    getList();
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || `${statusText}失败`);
    }
  }
};

/**
 * 查看详情
 */
const handleView = async (row: CycleVO) => {
  if (row && row.cycleId) {
    try {
      // 调用详情接口获取完整数据（包括反序列化的周期配置）
      const res = await getCycle(row.cycleId);

      // 清空旧数据
      Object.keys(detail).forEach(key => delete detail[key]);

      // 赋值新数据
      Object.assign(detail, res.data);

      detailOpen.value = true;
    } catch (error: any) {
      ElMessage.error(error.message || '获取周期详情失败');
    }
  }
};

/**
 * 预览周期
 */
const handlePreview = (row: CycleVO) => {
  if (row && row.cycleId) {
    currentCycleId.value = row.cycleId;
    previewDialogRef.value?.open();
  }
};

/**
 * 重置表单
 */
const resetForm = () => {
  Object.assign(form, {
    cycleId: undefined,
    cycleName: '',
    cycleType: undefined as any,
    effectiveDate: '',
    expiryDate: '',
    isEnabled: 1,
    remark: '',
    weekdays: [],
    days: [],
    invalidDayStrategy: undefined as any,
    dates: [],
    version: undefined,
    lockCount: undefined
  });
  cycleFormRef.value?.clearValidate();
};

/**
 * 取消
 */
const cancel = () => {
  open.value = false;
  resetForm();
};

/**
 * 提交表单
 */
const submitForm = async () => {
  try {
    await cycleFormRef.value.validate();
    buttonLoading.value = true;

    const data = { ...form };

    if (data.cycleId) {
      await updateCycle(data);
      ElMessage.success('修改成功');
    } else {
      await addCycle(data);
      ElMessage.success('新增成功');
    }

    open.value = false;
    resetForm();
    getList();
  } catch (error: any) {
    if (error.message) {
      ElMessage.error(error.message);
    }
  } finally {
    buttonLoading.value = false;
  }
};

/**
 * 列表选中变化
 */
const handleSelectionChange = (selection: CycleVO[]) => {
  ids.value = selection.map(item => item.cycleId);
  single.value = selection.length !== 1;
  multiple.value = selection.length <= 0;
};

// 表单验证规则
const rules = {
  cycleName: [
    { required: true, message: '周期名称不能为空', trigger: 'blur' },
    { min: 1, max: 100, message: '周期名称长度不能超过100个字符', trigger: 'blur' }
  ],
  cycleType: [
    { required: true, message: '请选择周期类型', trigger: 'change' }
  ],
  effectiveDate: [
    { required: true, message: '请选择生效日期', trigger: 'change' }
  ],
  isEnabled: [
    { required: true, message: '请选择启用状态', trigger: 'change' }
  ],
  weekdays: [
    {
      validator: (rule: any, value: number[], callback: any) => {
        if (form.cycleType === 'WEEKLY' && (!value || value.length === 0)) {
          callback(new Error('请选择至少一个执行星期'));
        } else {
          callback();
        }
      },
      trigger: 'change'
    }
  ],
  days: [
    {
      validator: (rule: any, value: number[], callback: any) => {
        if (form.cycleType === 'MONTHLY' && (!value || value.length === 0)) {
          callback(new Error('请选择至少一个执行日期'));
        } else {
          callback();
        }
      },
      trigger: 'change'
    }
  ],
  invalidDayStrategy: [
    {
      validator: (rule: any, value: string, callback: any) => {
        if ((form.cycleType === 'MONTHLY' || form.cycleType === 'YEARLY') && !value) {
          callback(new Error('请选择无效日期处理策略'));
        } else {
          callback();
        }
      },
      trigger: 'change'
    }
  ],
  dates: [
    {
      validator: (rule: any, value: string[], callback: any) => {
        if (form.cycleType === 'YEARLY' && (!value || value.length === 0)) {
          callback(new Error('请选择至少一个执行日期'));
        } else if (form.cycleType === 'AD_HOC' && (!value || value.length === 0)) {
          callback(new Error('请选择至少一个执行日期'));
        } else {
          callback();
        }
      },
      trigger: 'change'
    }
  ],
  expiryDate: [
    {
      validator: (rule: any, value: string, callback: any) => {
        if (value && form.effectiveDate && value < form.effectiveDate) {
          callback(new Error('失效日期必须大于等于生效日期'));
        } else {
          callback();
        }
      },
      trigger: 'change'
    }
  ]
};

// 初始化
getList();
</script>
