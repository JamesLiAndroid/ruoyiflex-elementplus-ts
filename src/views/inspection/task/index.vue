<template>
  <div class="p-2">
    <!-- 搜索表单 -->
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="search">
        <el-form ref="queryFormRef" :model="queryParams" :inline="true" label-width="90px">
          <el-form-item label="任务日期" prop="dateRange">
            <el-date-picker
              v-model="dateRange"
              style="width: 240px"
              type="daterange"
              range-separator="-"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              value-format="YYYY-MM-DD"
            />
          </el-form-item>
          <el-form-item label="所属部门" prop="deptId">
            <el-tree-select
              v-model="queryParams.deptId"
              :data="deptOptions"
              :props="{ value: 'id', label: 'label', children: 'children' }"
              value-key="id"
              placeholder="请选择部门"
              clearable
              check-strictly
              style="width: 200px"
            />
          </el-form-item>
          <el-form-item label="巡检路线" prop="routeName">
            <el-input v-model="queryParams.routeName" placeholder="请输入路线名称" clearable style="width: 200px" @keyup.enter="handleQuery" />
          </el-form-item>
          <el-form-item label="任务状态" prop="statuses">
            <el-select v-model="queryParams.statuses" placeholder="请选择状态" clearable multiple style="width: 240px">
              <el-option label="未开始" value="NOT_STARTED" />
              <el-option label="进行中" value="IN_PROGRESS" />
              <el-option label="已完成" value="COMPLETED" />
            </el-select>
          </el-form-item>
          <el-form-item label="周期类型" prop="cycleType">
            <el-select v-model="queryParams.cycleType" placeholder="请选择周期类型" clearable style="width: 200px">
              <el-option label="每日" value="DAILY" />
              <el-option label="每周" value="WEEKLY" />
              <el-option label="每月" value="MONTHLY" />
              <el-option label="自定义" value="CUSTOM" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
            <el-button icon="Refresh" @click="resetQuery">重置</el-button>
          </el-form-item>
        </el-form>
      </div>
    </transition>

    <!-- 数据表格 -->
    <el-card shadow="never">
      <template #header>
        <el-row :gutter="10" class="mb8">
          <el-col :span="1.5">
            <el-button v-hasPermi="['inspection:task:add']" type="primary" plain icon="Plus" @click="handleGenerate">手动生成任务</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['inspection:task:remove']" type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()"
              >删除</el-button
            >
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" @query-table="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" :data="taskList" @selection-change="handleSelectionChange" @expand-change="handleExpandChange" row-key="taskId">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column type="expand">
          <template #default="{ row }">
            <div class="p-4">
              <el-table v-loading="row.pointsLoading" :data="row.points" border>
                <el-table-column type="expand">
                  <template #default="{ row: point }">
                    <div v-if="point.items && point.items.length > 0" class="p-3" style="background-color: #f5f7fa">
                      <div style="font-weight: bold; margin-bottom: 10px; color: #409eff">巡查项目列表</div>
                      <el-table :data="point.items" border size="small">
                        <el-table-column label="序号" type="index" width="60" align="center" />
                        <el-table-column label="项目名称" prop="itemName" align="center" width="150" />
                        <el-table-column label="项目类型" prop="itemTypeLabel" align="center" width="100" />
                        <el-table-column label="默认值" prop="defaultValue" align="center" width="120" />
                        <el-table-column label="可选项" prop="options" align="center" width="200" show-overflow-tooltip />
                        <el-table-column label="数值范围" align="center" width="150">
                          <template #default="scope">
                            <span v-if="scope.row.minValue !== null || scope.row.maxValue !== null">
                              {{ scope.row.minValue ?? '-' }} ~ {{ scope.row.maxValue ?? '-' }}
                              <span v-if="scope.row.unit">{{ scope.row.unit }}</span>
                            </span>
                            <span v-else>-</span>
                          </template>
                        </el-table-column>
                        <el-table-column label="操作描述" prop="description" align="center" show-overflow-tooltip />
                      </el-table>
                    </div>
                    <div v-else class="p-3" style="text-align: center; color: #909399">该点位暂无巡查项目</div>
                  </template>
                </el-table-column>
                <el-table-column label="序号" prop="sequenceNum" width="60" align="center" />
                <el-table-column label="点位编号" prop="pointCode" align="center" width="120" />
                <el-table-column label="点位名称" prop="pointName" align="center" width="180" />
                <el-table-column label="卡ID" prop="cardId" align="center" width="120" />
                <el-table-column label="设备类型" prop="deviceTypeLabel" align="center" width="120" />
                <el-table-column label="所在区域" prop="region" align="center" width="120" />
                <el-table-column label="安装位置" prop="location" align="center" show-overflow-tooltip />
                <el-table-column label="是否强制拍照" align="center" width="120">
                  <template #default="scope">
                    <el-tag :type="scope.row.isPhotoRequired ? 'success' : 'info'">
                      {{ scope.row.isPhotoRequired ? '是' : '否' }}
                    </el-tag>
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="任务日期" align="center" prop="taskDate" width="120" />
        <el-table-column label="路线名称" align="center" prop="routeName" show-overflow-tooltip width="180" />
        <el-table-column label="路线编号" align="center" prop="routeCode" width="120" />
        <el-table-column label="周期名称" align="center" prop="cycleName" width="150" />
        <el-table-column label="周期类型" align="center" prop="cycleType" width="100">
          <template #default="scope">
            <dict-tag :options="inspection_cycle_type" :value="scope.row.cycleType" />
          </template>
        </el-table-column>
        <el-table-column label="时段名称" align="center" prop="periodName" width="120" />
        <el-table-column label="巡检点数" align="center" prop="pointCount" width="100" />
        <el-table-column label="任务状态" align="center" prop="status" width="100">
          <template #default="scope">
            <el-tag v-if="scope.row.status === 'NOT_STARTED'" type="info">未开始</el-tag>
            <el-tag v-else-if="scope.row.status === 'IN_PROGRESS'" type="warning">进行中</el-tag>
            <el-tag v-else-if="scope.row.status === 'COMPLETED'" type="success">已完成</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="创建人" align="center" prop="createByName" width="100" />
        <el-table-column label="创建时间" align="center" prop="createTime" width="160" />
        <el-table-column label="操作" align="center" width="120" fixed="right">
          <template #default="scope">
            <el-button v-hasPermi="['inspection:task:query']" link type="primary" @click="handleDetail(scope.row)">详情</el-button>
            <el-button v-hasPermi="['inspection:task:remove']" link type="danger" @click="handleDelete(scope.row)" :disabled="scope.row.status !== 'NOT_STARTED'"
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
        @pagination="getList"
      />
    </el-card>

    <!-- 任务详情 Drawer -->
    <el-drawer v-model="detailDrawerVisible" title="任务详情" size="60%" :before-close="handleCloseDetail">
      <div v-if="currentTask" v-loading="detailLoading">
        <!-- 基本信息 -->
        <el-descriptions :column="2" border>
          <el-descriptions-item label="任务ID">{{ currentTask.taskId }}</el-descriptions-item>
          <el-descriptions-item label="任务日期">{{ currentTask.taskDate }}</el-descriptions-item>
          <el-descriptions-item label="所属部门">{{ currentTask.deptName }}</el-descriptions-item>
          <el-descriptions-item label="任务状态">
            <el-tag v-if="currentTask.status === 'NOT_STARTED'" type="info">未开始</el-tag>
            <el-tag v-else-if="currentTask.status === 'IN_PROGRESS'" type="warning">进行中</el-tag>
            <el-tag v-else-if="currentTask.status === 'COMPLETED'" type="success">已完成</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="巡检路线">{{ currentTask.routeName }} ({{ currentTask.routeCode }})</el-descriptions-item>
          <el-descriptions-item label="巡检周期">{{ currentTask.cycleName }} ({{ currentTask.cycleType }})</el-descriptions-item>
          <el-descriptions-item label="巡检时段">{{ currentTask.periodName }}</el-descriptions-item>
          <el-descriptions-item label="创建人">{{ currentTask.createByName }}</el-descriptions-item>
          <el-descriptions-item label="创建时间" :span="2">{{ currentTask.createTime }}</el-descriptions-item>
          <el-descriptions-item v-if="currentTask.updateTime" label="更新时间">{{ currentTask.updateTime }}</el-descriptions-item>
          <el-descriptions-item v-if="currentTask.updateByName" label="更新人">{{ currentTask.updateByName }}</el-descriptions-item>
        </el-descriptions>

        <!-- 周期快照 -->
        <el-divider content-position="left">周期配置快照</el-divider>
        <el-descriptions v-if="currentTask.cycleSnapshotData" :column="2" border>
          <el-descriptions-item v-for="(value, key) in currentTask.cycleSnapshotData" :key="key" :label="key">
            {{ value }}
          </el-descriptions-item>
        </el-descriptions>

        <!-- 时段快照 -->
        <el-divider content-position="left">时段配置快照</el-divider>
        <el-descriptions v-if="currentTask.periodSnapshotData" :column="2" border>
          <el-descriptions-item v-for="(value, key) in currentTask.periodSnapshotData" :key="key" :label="key">
            {{ value }}
          </el-descriptions-item>
        </el-descriptions>

        <!-- 巡检点列表 -->
        <el-divider content-position="left">巡检点列表</el-divider>
        <el-table :data="currentTask.points" border>
          <el-table-column type="expand">
            <template #default="{ row: point }">
              <div v-if="point.items && point.items.length > 0" class="p-3" style="background-color: #f5f7fa">
                <div style="font-weight: bold; margin-bottom: 10px; color: #409eff">巡查项目列表</div>
                <el-table :data="point.items" border size="small">
                  <el-table-column label="序号" type="index" width="60" align="center" />
                  <el-table-column label="项目名称" prop="itemName" align="center" width="150" />
                  <el-table-column label="项目类型" prop="itemTypeLabel" align="center" width="100" />
                  <el-table-column label="默认值" prop="defaultValue" align="center" width="120" />
                  <el-table-column label="可选项" prop="options" align="center" width="200" show-overflow-tooltip />
                  <el-table-column label="数值范围" align="center" width="150">
                    <template #default="scope">
                      <span v-if="scope.row.minValue !== null || scope.row.maxValue !== null">
                        {{ scope.row.minValue ?? '-' }} ~ {{ scope.row.maxValue ?? '-' }}
                        <span v-if="scope.row.unit">{{ scope.row.unit }}</span>
                      </span>
                      <span v-else>-</span>
                    </template>
                  </el-table-column>
                  <el-table-column label="操作描述" prop="description" align="center" show-overflow-tooltip />
                </el-table>
              </div>
              <div v-else class="p-3" style="text-align: center; color: #909399">该点位暂无巡查项目</div>
            </template>
          </el-table-column>
          <el-table-column label="序号" prop="sequenceNum" align="center" width="60" />
          <el-table-column label="点位编号" prop="pointCode" align="center" width="120" />
          <el-table-column label="点位名称" prop="pointName" align="center" width="180" />
          <el-table-column label="卡ID" prop="cardId" align="center" width="120" />
          <el-table-column label="设备类型" prop="deviceTypeLabel" align="center" width="120" />
          <el-table-column label="所在区域" prop="region" align="center" width="120" />
          <el-table-column label="安装位置" prop="location" align="center" show-overflow-tooltip />
          <el-table-column label="是否强制拍照" align="center" width="120">
            <template #default="scope">
              <el-tag :type="scope.row.isPhotoRequired ? 'success' : 'info'">
                {{ scope.row.isPhotoRequired ? '是' : '否' }}
              </el-tag>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-drawer>

    <!-- 手动生成任务对话框 -->
    <el-dialog v-model="generateDialogVisible" title="手动生成巡检任务" width="90%" :before-close="handleCloseGenerate">
      <el-form ref="generateFormRef" :model="generateForm" :rules="generateRules" label-width="120px">
        <el-form-item label="生成日期范围" prop="dateRange">
          <el-date-picker
            v-model="generateForm.dateRange"
            type="daterange"
            range-separator="-"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
            :disabled-date="disabledDate"
            style="width: 100%"
          />
          <div class="el-form-item__tip">最多支持180天(半年)范围，默认生成未来一周任务</div>
        </el-form-item>

        <el-form-item label="所属部门" prop="deptId">
          <el-tree-select
            v-model="generateForm.deptId"
            :data="deptOptions"
            :props="{ value: 'id', label: 'label', children: 'children' }"
            value-key="id"
            placeholder="请选择部门"
            check-strictly
            style="width: 100%"
            @change="handleDeptChange"
          />
        </el-form-item>

        <el-form-item label="巡检路线" prop="routeIds">
          <el-select
            v-model="generateForm.routeIds"
            placeholder="请选择路线"
            multiple
            collapse-tags
            collapse-tags-tooltip
            :disabled="!generateForm.deptId"
            style="width: 100%"
          >
            <el-option v-for="route in routeOptions" :key="route.routeId" :label="route.routeName" :value="route.routeId" />
          </el-select>
          <div v-if="generateForm.routeIds && generateForm.routeIds.length > 0" class="el-form-item__tip">
            已选择 {{ generateForm.routeIds.length }} 条路线
          </div>
        </el-form-item>

        <el-form-item label="覆盖已有任务">
          <el-switch v-model="generateForm.overwrite" />
          <el-tooltip content="开启后，已存在的任务将被删除并重新生成" placement="top">
            <el-icon v-if="generateForm.overwrite" class="ml-2" color="orange"><Warning /></el-icon>
          </el-tooltip>
        </el-form-item>

        <!-- 预估结果显示 -->
        <el-card v-if="estimationResult" class="mt-4" shadow="hover" style="border-color: #409eff">
          <template #header>
            <div style="font-weight: bold">预估生成数量</div>
          </template>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="预计生成总数">
              <span style="font-size: 18px; font-weight: bold; color: #409eff">{{ estimationResult.totalEstimated }}</span> 个
            </el-descriptions-item>
            <el-descriptions-item label="已存在任务数">
              <span style="font-size: 18px; font-weight: bold; color: #909399">{{ estimationResult.existingCount }}</span> 个
            </el-descriptions-item>
            <el-descriptions-item label="实际将生成">
              <span style="font-size: 18px; font-weight: bold; color: #67c23a">{{ estimationResult.willGenerate }}</span> 个
            </el-descriptions-item>
            <el-descriptions-item v-if="generateForm.overwrite && estimationResult.willOverwrite > 0" label="将被覆盖">
              <span style="font-size: 18px; font-weight: bold; color: #e6a23c">{{ estimationResult.willOverwrite }}</span> 个
            </el-descriptions-item>
          </el-descriptions>

          <el-alert
            v-if="generateForm.overwrite && estimationResult.existingCount > 0"
            class="mt-3"
            title="警告"
            :description="`开启覆盖模式后，将删除 ${estimationResult.existingCount} 个已存在任务并重新生成`"
            type="warning"
            show-icon
            :closable="false"
          />

          <!-- 路线预估明细表格 -->
          <el-divider v-if="estimationResult.details && estimationResult.details.length > 0" content-position="left">路线预估明细</el-divider>
          <el-table v-if="estimationResult.details && estimationResult.details.length > 0" :data="estimationResult.details" border stripe max-height="300">
            <el-table-column label="路线名称" prop="routeName" min-width="150" show-overflow-tooltip />
            <el-table-column label="周期类型" prop="cycleType" width="100" align="center">
              <template #default="scope">
                <el-tag v-if="scope.row.cycleType === 'DAILY'" type="success">每日</el-tag>
                <el-tag v-else-if="scope.row.cycleType === 'WEEKLY'" type="primary">每周</el-tag>
                <el-tag v-else-if="scope.row.cycleType === 'MONTHLY'" type="warning">每月</el-tag>
                <el-tag v-else-if="scope.row.cycleType === 'YEARLY'" type="info">每年</el-tag>
                <el-tag v-else type="danger">临时</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="周期名称" prop="cycleName" min-width="120" show-overflow-tooltip />
            <el-table-column label="周期说明" prop="description" min-width="150" show-overflow-tooltip />
            <el-table-column label="预估任务数" prop="estimatedCount" width="100" align="center">
              <template #default="scope">
                <span style="color: #409eff; font-weight: bold">{{ scope.row.estimatedCount }}</span>
              </template>
            </el-table-column>
            <el-table-column label="已存在" prop="existingCount" width="80" align="center">
              <template #default="scope">
                <span style="color: #909399">{{ scope.row.existingCount }}</span>
              </template>
            </el-table-column>
            <el-table-column label="将生成" prop="willGenerateCount" width="80" align="center">
              <template #default="scope">
                <span style="color: #67c23a; font-weight: bold">{{ scope.row.willGenerateCount }}</span>
              </template>
            </el-table-column>
          </el-table>
        </el-card>

        <!-- 生成进度显示 -->
        <el-card v-if="generationProgress" class="mt-4" shadow="hover">
          <template #header>
            <div style="font-weight: bold">任务生成进度</div>
          </template>
          <el-progress :percentage="generationProgress.percentage" :status="progressStatus" />
          <div class="mt-2">
            <el-descriptions :column="3" size="small">
              <el-descriptions-item label="已处理">{{ generationProgress.processedCount }} / {{ generationProgress.totalCount }}</el-descriptions-item>
              <el-descriptions-item label="成功">
                <el-tag type="success" size="small">{{ generationProgress.successCount }}</el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="失败">
                <el-tag type="danger" size="small">{{ generationProgress.failCount }}</el-tag>
              </el-descriptions-item>
            </el-descriptions>
          </div>

          <!-- 日志滚动显示 -->
          <div v-if="generationProgress.logs && generationProgress.logs.length > 0" class="mt-3" style="max-height: 200px; overflow-y: auto; background: #f5f7fa; padding: 10px; border-radius: 4px">
            <div v-for="(log, index) in generationProgress.logs" :key="index" class="log-item" style="font-size: 12px; line-height: 1.8">
              <span style="color: #909399">[{{ log.time }}]</span>
              <el-tag :type="log.level === 'ERROR' ? 'danger' : log.level === 'WARN' ? 'warning' : 'info'" size="small">{{ log.level }}</el-tag>
              <span>{{ log.routeName }} {{ log.taskDate }} - {{ log.message }}</span>
            </div>
          </div>
        </el-card>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="handleCloseGenerate">取消</el-button>
          <el-button type="info" plain @click="handleEstimate" :loading="estimating">预估生成数量</el-button>
          <el-button type="primary" @click="handleSubmitGenerate" :loading="generating" :disabled="!estimationResult">生成任务</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="InspectionTask" lang="ts">
import { ref, reactive, getCurrentInstance, onMounted, computed } from 'vue'
import { getTaskList, getTaskDetail, getTaskPoints, deleteTask, estimateGeneration, generateTasksAsync, getGenerationProgress } from '@/api/inspection/task'
import type { InspectionTaskQuery, InspectionTaskVO, InspectionTaskDetailVO, TaskPointVO } from '@/api/inspection/task/types'
import { ElMessage, ElMessageBox } from 'element-plus'
import { treeselect } from '@/api/system/dept'
import { Warning } from '@element-plus/icons-vue'
import { listRoute } from '@/api/inspection/route'

const { proxy } = getCurrentInstance() as any
const { inspection_cycle_type } = proxy.useDict('inspection_cycle_type')

// 数据列表
const taskList = ref<(InspectionTaskVO & { points?: TaskPointVO[]; pointsLoading?: boolean })[]>([])
const loading = ref(true)
const showSearch = ref(true)
const ids = ref<number[]>([])
const single = ref(true)
const multiple = ref(true)
const total = ref(0)
const dateRange = ref<[string, string]>([])

// 部门树选项
const deptOptions = ref<any[]>([])

// 查询参数
const queryParams = ref<InspectionTaskQuery>({
  pageNum: 1,
  pageSize: 10,
  startDate: undefined,
  endDate: undefined,
  deptId: undefined,
  routeId: undefined,
  statuses: undefined,
  cycleType: undefined,
  routeName: undefined
})

// 详情 Drawer
const detailDrawerVisible = ref(false)
const detailLoading = ref(false)
const currentTask = ref<InspectionTaskDetailVO | null>(null)

// 任务生成对话框
const generateDialogVisible = ref(false)
const generateFormRef = ref()
const estimating = ref(false)
const generating = ref(false)
const routeOptions = ref<any[]>([])
const estimationResult = ref<any>(null)
const generationProgress = ref<any>(null)
const generationTaskId = ref<string>('')
let progressTimer: any = null

// 任务生成表单
const generateForm = ref({
  dateRange: [],
  deptId: undefined,
  routeIds: [],
  overwrite: false
})

// 表单验证规则
const generateRules = {
  dateRange: [{ required: true, message: '请选择生成日期范围', trigger: 'change' }],
  deptId: [{ required: true, message: '请选择所属部门', trigger: 'change' }],
  routeIds: [{ required: true, message: '请选择巡检路线', trigger: 'change' }]
}

// 计算进度状态
const progressStatus = computed(() => {
  if (!generationProgress.value) return undefined
  if (generationProgress.value.status === 'COMPLETED') return 'success'
  if (generationProgress.value.status === 'FAILED') return 'exception'
  return undefined
})

/** 查询部门下拉树结构 */
async function getDeptTree() {
  const res = await treeselect()
  deptOptions.value = res.data
}

/** 查询任务列表 */
async function getList() {
  loading.value = true
  // 处理日期范围
  if (dateRange.value && dateRange.value.length === 2) {
    queryParams.value.startDate = dateRange.value[0]
    queryParams.value.endDate = dateRange.value[1]
  } else {
    queryParams.value.startDate = undefined
    queryParams.value.endDate = undefined
  }

  try {
    const res = await getTaskList(queryParams.value)
    taskList.value = res.rows || []
    total.value = res.total || 0
  } finally {
    loading.value = false
  }
}

/** 搜索按钮操作 */
function handleQuery() {
  queryParams.value.pageNum = 1
  getList()
}

/** 重置按钮操作 */
function resetQuery() {
  dateRange.value = []
  queryParams.value = {
    pageNum: 1,
    pageSize: 10,
    startDate: undefined,
    endDate: undefined,
    deptId: undefined,
    routeId: undefined,
    statuses: undefined,
    cycleType: undefined,
    routeName: undefined
  }
  handleQuery()
}

/** 多选框选中数据 */
function handleSelectionChange(selection: InspectionTaskVO[]) {
  ids.value = selection.map((item) => item.taskId)
  single.value = selection.length !== 1
  multiple.value = !selection.length
}

/** 展开行加载巡检点数据 */
async function handleExpandChange(row: any, expandedRows: any[]) {
  // 如果是展开且还没有加载过数据
  const isExpanded = expandedRows.some((r) => r.taskId === row.taskId)
  if (isExpanded && !row.points) {
    // 设置加载状态
    row.pointsLoading = true
    try {
      const res = await getTaskPoints(row.taskId)
      // 直接设置points属性
      row.points = res.data || []
    } catch (error) {
      console.error('加载巡检点失败:', error)
      row.points = []
      ElMessage.error('加载巡检点失败')
    } finally {
      row.pointsLoading = false
    }
  }
}

/** 查看详情 */
async function handleDetail(row: InspectionTaskVO) {
  detailDrawerVisible.value = true
  detailLoading.value = true
  try {
    const res = await getTaskDetail(row.taskId)
    currentTask.value = res.data
  } catch (error) {
    console.error('加载任务详情失败:', error)
    ElMessage.error('加载任务详情失败')
  } finally {
    detailLoading.value = false
  }
}

/** 关闭详情 Drawer */
function handleCloseDetail() {
  detailDrawerVisible.value = false
  currentTask.value = null
}

/** 删除按钮操作 */
async function handleDelete(row?: InspectionTaskVO) {
  const taskIds = row ? [row.taskId] : ids.value
  const taskNames = row ? [row.routeName] : taskList.value.filter((item) => taskIds.includes(item.taskId)).map((item) => item.routeName)

  try {
    await ElMessageBox.confirm(`是否确认删除任务【${taskNames.join(', ')}】？`, '警告', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    await deleteTask(taskIds)
    ElMessage.success('删除成功')
    await getList()
  } catch (error) {
    console.error('删除任务失败:', error)
  }
}

/** 打开手动生成任务对话框 */
function handleGenerate() {
  // 初始化表单（默认生成未来一周）
  const today = new Date()
  const nextWeek = new Date(today.getTime() + 6 * 24 * 60 * 60 * 1000)
  generateForm.value = {
    dateRange: [formatDate(today), formatDate(nextWeek)],
    deptId: undefined,
    routeIds: [],
    overwrite: false
  }

  estimationResult.value = null
  generationProgress.value = null
  routeOptions.value = []
  generateDialogVisible.value = true
}

/** 日期格式化辅助函数 */
function formatDate(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/** 日期范围限制（最多180天） */
function disabledDate(time: Date) {
  if (!generateForm.value.dateRange || generateForm.value.dateRange.length === 0) {
    return false
  }

  const startDate = new Date(generateForm.value.dateRange[0])
  const daysDiff = Math.abs(Math.floor((time.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)))
  return daysDiff > 180
}

/** 部门变化时加载路线列表 */
async function handleDeptChange(deptId: number) {
  if (!deptId) {
    routeOptions.value = []
    generateForm.value.routeIds = []
    return
  }

  try {
    const res = await listRoute({ deptId, isEnabled: 1, pageNum: 1, pageSize: 1000 })
    routeOptions.value = res.rows || []
    generateForm.value.routeIds = []
  } catch (error) {
    console.error('加载路线列表失败:', error)
    ElMessage.error('加载路线列表失败')
  }
}

/** 预估生成数量 */
async function handleEstimate() {
  // 表单验证
  if (!generateFormRef.value) return

  try {
    await generateFormRef.value.validate()
  } catch (error) {
    return
  }

  // 检查日期范围
  const [startDate, endDate] = generateForm.value.dateRange
  const daysDiff = Math.floor((new Date(endDate).getTime() - new Date(startDate).getTime()) / (1000 * 60 * 60 * 24))
  if (daysDiff > 180) {
    ElMessage.warning('日期范围不能超过180天')
    return
  }

  estimating.value = true
  try {
    const res = await estimateGeneration({
      startDate,
      endDate,
      deptId: generateForm.value.deptId,
      routeIds: generateForm.value.routeIds,
      overwrite: generateForm.value.overwrite
    })

    estimationResult.value = res.data
    ElMessage.success('预估完成')
  } catch (error) {
    console.error('预估失败:', error)
    ElMessage.error('预估失败，请重试')
  } finally {
    estimating.value = false
  }
}

/** 提交生成任务 */
async function handleSubmitGenerate() {
  if (!estimationResult.value) {
    ElMessage.warning('请先预估生成数量')
    return
  }

  if (estimationResult.value.willGenerate === 0) {
    ElMessage.warning('无需生成新任务')
    return
  }

  generating.value = true
  try {
    const [startDate, endDate] = generateForm.value.dateRange
    const res = await generateTasksAsync({
      startDate,
      endDate,
      deptId: generateForm.value.deptId,
      routeIds: generateForm.value.routeIds,
      overwrite: generateForm.value.overwrite
    })

    generationTaskId.value = res.data.taskId
    ElMessage.success('任务已提交，正在后台生成')

    // 开始轮询进度
    generationProgress.value = { percentage: 0, status: 'IN_PROGRESS', processedCount: 0, totalCount: 0, successCount: 0, failCount: 0, logs: [] }
    startProgressPolling()
  } catch (error) {
    console.error('提交任务生成失败:', error)
    ElMessage.error('提交任务生成失败，请重试')
  } finally {
    generating.value = false
  }
}

/** 开始轮询进度 */
function startProgressPolling() {
  if (progressTimer) {
    clearInterval(progressTimer)
  }

  progressTimer = setInterval(async () => {
    try {
      const res = await getGenerationProgress(generationTaskId.value)
      generationProgress.value = res.data

      // 如果完成或失败，停止轮询
      if (res.data.status === 'COMPLETED' || res.data.status === 'FAILED') {
        clearInterval(progressTimer)
        progressTimer = null

        if (res.data.status === 'COMPLETED') {
          ElMessage.success('任务生成完成')
          // 刷新任务列表
          await getList()
        } else {
          ElMessage.error('任务生成失败：' + (res.data.errorMessage || '未知错误'))
        }
      }
    } catch (error) {
      console.error('查询进度失败:', error)
      clearInterval(progressTimer)
      progressTimer = null
    }
  }, 1000) // 每秒查询一次
}

/** 关闭生成对话框 */
function handleCloseGenerate() {
  // 如果正在生成，提示用户
  if (generating.value || (generationProgress.value && generationProgress.value.status === 'IN_PROGRESS')) {
    ElMessageBox.confirm('任务正在生成中，确定要关闭吗？关闭后任务将继续在后台执行。', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }).then(() => {
      if (progressTimer) {
        clearInterval(progressTimer)
        progressTimer = null
      }
      generateDialogVisible.value = false
    }).catch(() => {
      // 取消关闭
    })
  } else {
    if (progressTimer) {
      clearInterval(progressTimer)
      progressTimer = null
    }
    generateDialogVisible.value = false
  }
}

/** 初始化 */
onMounted(() => {
  getDeptTree()
  getList()
})
</script>

<style scoped lang="scss"></style>
