<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="search">
        <el-form ref="queryFormRef" :model="queryParams" :inline="true" label-width="80px">
          <el-form-item label="路线名称" prop="routeName">
            <el-input v-model="queryParams.routeName" placeholder="请输入路线名称" clearable style="width: 200px" @keyup.enter="handleQuery" />
          </el-form-item>
          <el-form-item label="路线编号" prop="routeCode">
            <el-input v-model="queryParams.routeCode" placeholder="请输入路线编号" clearable style="width: 200px" @keyup.enter="handleQuery" />
          </el-form-item>
          <el-form-item label="所属部门" prop="deptId">
            <el-tree-select
              v-model="queryParams.deptId"
              :data="deptOptions"
              :props="{ value: 'id', label: 'label', children: 'children' }"
              value-key="id"
              placeholder="请选择所属部门"
              clearable
              style="width: 200px"
              check-strictly
            />
          </el-form-item>
          <el-form-item label="路线类别" prop="routeCategory">
            <el-select v-model="queryParams.routeCategory" placeholder="请选择路线类别" clearable style="width: 200px">
              <el-option v-for="dict in inspection_route_category" :key="dict.value" :label="dict.label" :value="dict.value" />
            </el-select>
          </el-form-item>
          <el-form-item label="是否启用" prop="isEnabled">
            <el-select v-model="queryParams.isEnabled" placeholder="请选择状态" clearable style="width: 200px">
              <el-option v-for="dict in enableOptions" :key="dict.value" :label="dict.label" :value="dict.value" />
            </el-select>
          </el-form-item>
          <el-form-item label="锁定状态" prop="lockStatus">
            <el-select v-model="queryParams.lockStatus" placeholder="请选择锁定状态" clearable style="width: 200px">
              <el-option label="全部" value="" />
              <el-option label="未锁定" value="0" />
              <el-option label="已锁定" value="1" />
            </el-select>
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
            <el-button v-hasPermi="['inspection:route:add']" type="primary" plain icon="Plus" @click="handleAdd">新增</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['inspection:route:edit']" type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()">修改</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['inspection:route:remove']" type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()">删除</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" @query-table="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" :data="routeList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column v-if="false" label="路线ID" align="center" prop="routeId" />
        <el-table-column label="路线名称" align="center" prop="routeName" :show-overflow-tooltip="true" />
        <el-table-column label="路线编号" align="center" prop="routeCode" :show-overflow-tooltip="true" />
        <el-table-column label="所属部门" align="center" prop="deptName" :show-overflow-tooltip="true" />
        <el-table-column label="路线类别" align="center" prop="routeCategoryLabel" :show-overflow-tooltip="true" />
        <el-table-column label="关联周期" align="center" prop="cycleName" :show-overflow-tooltip="true" />
        <el-table-column label="关联时段" align="center" prop="periodName" :show-overflow-tooltip="true" />
        <el-table-column label="点位数量" align="center" :formatter="(row) => (row.points ? row.points.length : 0)" />
        <el-table-column label="是否启用" align="center" prop="isEnabled">
          <template #default="scope">
            <el-tag :type="scope.row.isEnabled == 1 ? 'success' : 'danger'">
              {{ scope.row.isEnabled == 1 ? '启用' : '停用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="锁定次数" align="center">
          <template #default="scope">
            <span v-if="scope.row.lockCount > 0" style="color: #f56c6c; font-weight: bold;">
              已锁定({{ scope.row.lockCount }})
            </span>
            <span v-else>{{ scope.row.lockCount }}</span>
          </template>
        </el-table-column>
        <el-table-column label="创建时间" align="center" prop="createTime" width="180">
          <template #default="scope">
            <span>{{ parseTime(scope.row.createTime, '{y}-{m}-{d} {h}:{i}:{s}') }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" align="center" width="300" fixed="right">
          <template #default="scope">
            <el-button v-hasPermi="['inspection:route:query']" type="text" icon="View" @click="handleDetail(scope.row)">详情</el-button>
            <el-button v-hasPermi="['inspection:route:edit']" type="text" icon="Edit" @click="handleUpdate(scope.row)">修改</el-button>
            <el-button
              v-hasPermi="['inspection:route:edit']"
              type="text"
              icon="Location"
              @click="handleManagePoints(scope.row)"
              :disabled="scope.row.lockCount > 0"
              :title="scope.row.lockCount > 0 ? `该路线正在被${scope.row.lockCount}个任务使用，无法添加点位` : '添加点位'"
            >
              添加点位
            </el-button>
            <el-button v-hasPermi="['inspection:route:remove']" type="text" icon="Delete" @click="handleDelete(scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    </el-card>

    <!-- 路线表单对话框 -->
    <el-dialog :title="dialog.title" v-model="dialog.open" width="600px" append-to-body>
      <!-- 锁定警告提示 -->
      <el-alert
        v-if="routeForm.lockCount > 0"
        :title="`该路线已生成${routeForm.lockCount}个未完成的巡检任务，部分配置已锁定无法修改`"
        type="warning"
        show-icon
        :closable="false"
        style="margin-bottom: 20px;"
      />
      <el-form ref="routeFormRef" :model="routeForm" :rules="routeRules" label-width="100px">
        <el-form-item label="路线名称" prop="routeName">
          <el-input v-model="routeForm.routeName" placeholder="请输入路线名称" />
        </el-form-item>
        <el-form-item label="路线编号" prop="routeCode">
          <el-input v-model="routeForm.routeCode" placeholder="请输入路线编号" />
        </el-form-item>
        <el-form-item label="所属部门" prop="deptId">
          <el-tree-select
            v-model="routeForm.deptId"
            :data="deptOptions"
            :props="{ value: 'id', label: 'label', children: 'children' }"
            value-key="id"
            placeholder="请选择所属部门"
            check-strictly
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="路线类别" prop="routeCategory">
          <el-select v-model="routeForm.routeCategory" placeholder="请选择路线类别" style="width: 100%">
            <el-option v-for="dict in inspection_route_category" :key="dict.value" :label="dict.label" :value="dict.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="关联周期" prop="cycleId">
          <el-tooltip
            :disabled="routeForm.lockCount === 0"
            content="配置已锁定，无法修改"
            placement="top"
          >
            <el-select
              v-model="routeForm.cycleId"
              placeholder="请选择关联周期"
              clearable
              style="width: 100%"
              :disabled="routeForm.lockCount > 0"
            >
              <el-option v-for="dict in cycleOptions" :key="dict.value" :label="dict.label" :value="dict.value" />
            </el-select>
          </el-tooltip>
        </el-form-item>
        <el-form-item label="关联时段" prop="periodId">
          <el-tooltip
            :disabled="routeForm.lockCount === 0"
            content="配置已锁定，无法修改"
            placement="top"
          >
            <el-select
              v-model="routeForm.periodId"
              placeholder="请选择关联时段"
              clearable
              style="width: 100%"
              :disabled="routeForm.lockCount > 0"
            >
              <el-option v-for="dict in periodOptions" :key="dict.value" :label="dict.label" :value="dict.value" />
            </el-select>
          </el-tooltip>
        </el-form-item>
        <el-form-item label="是否启用" prop="isEnabled">
          <el-radio-group v-model="routeForm.isEnabled">
            <el-radio v-for="dict in enableOptions" :key="dict.value" :value="dict.value">{{ dict.label }}</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="routeForm.remark" type="textarea" placeholder="请输入备注" :rows="3" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm">确 定</el-button>
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 路线详情对话框 -->
    <el-dialog :title="'路线详情'" v-model="detailDialog.open" width="900px" append-to-body>
      <el-descriptions :column="2" border>
        <el-descriptions-item label="路线名称">{{ detailRoute.routeName }}</el-descriptions-item>
        <el-descriptions-item label="路线编号">{{ detailRoute.routeCode }}</el-descriptions-item>
        <el-descriptions-item label="所属部门">{{ detailRoute.deptName }}</el-descriptions-item>
        <el-descriptions-item label="路线类别">{{ detailRoute.routeCategoryLabel }}</el-descriptions-item>
        <el-descriptions-item label="关联周期">{{ detailRoute.cycleName || '-' }}</el-descriptions-item>
        <el-descriptions-item label="关联时段">{{ detailRoute.periodName || '-' }}</el-descriptions-item>
        <el-descriptions-item label="是否启用">
          <el-tag :type="detailRoute.isEnabled == 1 ? 'success' : 'danger'">
            {{ detailRoute.isEnabled == 1 ? '启用' : '停用' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="锁定次数">{{ detailRoute.lockCount }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ detailRoute.remark || '-' }}</el-descriptions-item>
      </el-descriptions>

      <div class="point-list-header" v-if="detailRoute.points && detailRoute.points.length > 0">
        <span>绑定点位列表 ({{ detailRoute.points.length }}个)</span>
      </div>

      <el-table v-if="detailRoute.points && detailRoute.points.length > 0" :data="detailRoute.points" border style="margin-top: 10px">
        <el-table-column label="序号" prop="orderNum" width="80" align="center" />
        <el-table-column label="点位编号" prop="pointCode" width="120" />
        <el-table-column label="点位名称" prop="pointName" width="150" />
        <el-table-column label="安装位置" prop="location" show-overflow-tooltip />
        <el-table-column label="强制拍照" width="100" align="center">
          <template #default="scope">
            <el-tag :type="scope.row.isPhotoRequired ? 'success' : 'info'">
              {{ scope.row.isPhotoRequired ? '是' : '否' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180" align="center" fixed="right" v-if="detailRoute.lockCount === 0">
          <template #default="scope">
            <el-button type="text" size="small" icon="Top" @click="handleMoveUp(scope.row)" :disabled="scope.$index === 0">上移</el-button>
            <el-button type="text" size="small" icon="Bottom" @click="handleMoveDown(scope.row)" :disabled="scope.$index === detailRoute.points.length - 1">下移</el-button>
            <el-button type="text" size="small" icon="Delete" @click="handleRemovePoint(scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="detailDialog.open = false">关闭</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 点位选择对话框 -->
    <PointSelectDialog ref="pointSelectDialogRef" @confirm="(data) => onPointsSelected(data.points, data.routeId)" />
  </div>
</template>

<script setup lang="ts">
import { getCurrentInstance, onMounted, reactive, ref, toRefs } from 'vue'
import { listRoute, addRoute, updateRoute, delRoute, getRoute, movePointUp, movePointDown, removePointFromRoute, addPointsToRoute } from '@/api/inspection/route'
import { treeselect as getDeptTree } from '@/api/system/dept'
import { listAllCycle } from '@/api/inspection/cycle'
import { listTimePeriod } from '@/api/inspection/time-period'
import { parseTime } from '@/utils/ruoyi'
import PointSelectDialog from './components/PointSelectDialog.vue'

const { proxy } = getCurrentInstance() as any
const { sys_normal_disable } = toRefs(proxy.useDict('sys_normal_disable'))

// 路线类别选项（手动定义，避免数据字典加载问题）
const inspection_route_category = ref([
  { value: 'daily', label: '日常巡检' },
  { value: 'special', label: '专项巡检' },
  { value: 'emergency', label: '应急巡检' }
])

// 启用状态选项
const enableOptions = ref([
  { value: '1', label: '启用' },
  { value: '0', label: '停用' }
])

// 子组件引用
const pointSelectDialogRef = ref()

// 响应式数据
const routeList = ref([])
const loading = ref(false)
const showSearch = ref(true)
const ids = ref([])
const single = ref(true)
const multiple = ref(true)
const total = ref(0)

// 查询参数
const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  routeName: '',
  routeCode: '',
  deptId: '',
  routeCategory: '',
  isEnabled: '',
  lockStatus: ''
})

// 部门选项
const deptOptions = ref([])
// 路线类别选项（使用数据字典）
const routeCategoryOptions = ref([])
// 周期选项
const cycleOptions = ref([])
// 时段选项
const periodOptions = ref([])

// 加载部门树
async function loadDeptTree() {
  try {
    const res = await getDeptTree()
    deptOptions.value = res.data
  } catch (error) {
    console.error('加载部门树失败', error)
  }
}

// 加载周期选项
async function loadCycleOptions() {
  try {
    const res = await listAllCycle(undefined, undefined, 1)
    cycleOptions.value = res.data.map((item: any) => ({
      value: item.cycleId,
      label: item.cycleName
    }))
  } catch (error) {
    console.error('加载周期选项失败', error)
  }
}

// 加载时段选项
async function loadPeriodOptions() {
  try {
    const res = await listTimePeriod({ pageNum: 1, pageSize: 1000 })
    periodOptions.value = res.rows.map((item: any) => ({
      value: item.periodId,
      label: item.periodName
    }))
  } catch (error) {
    console.error('加载时段选项失败', error)
  }
}

// 路线表单
const routeForm = ref({
  routeId: '',
  routeName: '',
  routeCode: '',
  deptId: '',
  routeCategory: '',
  cycleId: '',
  periodId: '',
  isEnabled: '1',
  remark: '',
  version: '',
  lockCount: 0
})

// 表单校验规则
const routeRules = {
  routeName: [{ required: true, message: '路线名称不能为空', trigger: 'blur' }],
  routeCode: [{ required: true, message: '路线编号不能为空', trigger: 'blur' }],
  deptId: [{ required: true, message: '所属部门不能为空', trigger: 'change' }],
  isEnabled: [{ required: true, message: '请选择是否启用', trigger: 'change' }]
}

// 对话框状态
const dialog = reactive({
  title: '',
  open: false
})

const detailDialog = reactive({
  open: false
})

const detailRoute = ref({})

// 查询列表
function getList() {
  loading.value = true
  listRoute(queryParams.value).then((response: any) => {
    routeList.value = response.rows
    total.value = response.total
    loading.value = false
  }).catch(() => {
    loading.value = false
  })
}

// 搜索
function handleQuery() {
  queryParams.value.pageNum = 1
  getList()
}

// 重置
function resetQuery() {
  queryParams.value = {
    pageNum: 1,
    pageSize: 10,
    routeName: '',
    routeCode: '',
    deptId: '',
    routeCategory: '',
    isEnabled: '',
    lockStatus: ''
  }
  handleQuery()
}

// 多选框选中数据
function handleSelectionChange(selection: any[]) {
  ids.value = selection.map(item => item.routeId)
  single.value = selection.length != 1
  multiple.value = selection.length < 1
}

// 新增
function handleAdd() {
  reset()
  dialog.open = true
  dialog.title = '新增路线'
}

// 修改
function handleUpdate(row?: any) {
  reset()
  const routeId = row?.routeId || ids.value[0]
  getRoute(routeId).then((response: any) => {
    // 从response.data获取数据
    const data = response.data || response
    routeForm.value = {
      routeId: data.routeId,
      routeName: data.routeName,
      routeCode: data.routeCode,
      deptId: data.deptId,
      routeCategory: data.routeCategory || '',
      cycleId: data.cycleId,
      periodId: data.periodId,
      isEnabled: String(data.isEnabled),
      remark: data.remark || '',
      version: data.version,
      lockCount: data.lockCount || 0
    }
    dialog.open = true
    dialog.title = '修改路线'
  })
}

// 删除
function handleDelete(row?: any) {
  const routeIds = row?.routeId || ids.value
  proxy.$modal.confirm('是否确认删除路线ID为"' + routeIds + '"的数据项？').then(() => {
    return delRoute(routeIds)
  }).then(() => {
    getList()
    proxy.$modal.msgSuccess('删除成功')
  }).catch(() => {})
}

// 详情
async function handleDetail(row: any) {
  try {
    const res = await getRoute(row.routeId)
    detailRoute.value = res.data
    detailDialog.open = true
  } catch (error) {
    console.error('获取路线详情失败', error)
  }
}

// 提交表单
function submitForm() {
  proxy.$refs['routeFormRef'].validate((valid: boolean) => {
    if (valid) {
      if (routeForm.value.routeId != '') {
        updateRoute(routeForm.value).then(() => {
          proxy.$modal.msgSuccess('修改成功')
          dialog.open = false
          getList()
        })
      } else {
        addRoute(routeForm.value).then(() => {
          proxy.$modal.msgSuccess('新增成功')
          dialog.open = false
          getList()
        })
      }
    }
  })
}

// 表单重置
function reset() {
  routeForm.value = {
    routeId: '',
    routeName: '',
    routeCode: '',
    deptId: '',
    routeCategory: '',
    cycleId: '',
    periodId: '',
    isEnabled: '1',
    remark: '',
    version: '',
    lockCount: 0
  }
  // 只有在表单存在时才重置验证状态
  if (proxy.$refs['routeFormRef']) {
    proxy.$refs['routeFormRef'].resetFields()
  }
}

// 取消
function cancel() {
  dialog.open = false
  reset()
}

// 从列表页直接管理点位
async function handleManagePoints(row: any) {
  try {
    // 获取路线详情（包含已绑定的点位列表）
    const res = await getRoute(row.routeId)
    const routeDetail = res.data

    // 打开点位选择对话框
    if (pointSelectDialogRef.value) {
      pointSelectDialogRef.value.openDialog(routeDetail.routeId, routeDetail.deptId, routeDetail.points || [])
    }
  } catch (error) {
    console.error('获取路线详情失败', error)
    proxy.$modal.msgError('获取路线详情失败')
  }
}

// 添加点位（从详情页）
function handleAddPoint() {
  if (pointSelectDialogRef.value) {
    pointSelectDialogRef.value.openDialog(detailRoute.value.routeId, detailRoute.value.deptId, detailRoute.value.points || [])
  }
}

// 点位选择确认回调
async function onPointsSelected(selectedPoints: any[], routeId?: number) {
  if (!selectedPoints || selectedPoints.length === 0) return

  const targetRouteId = routeId || detailRoute.value.routeId

  try {
    const points = selectedPoints.map((p: any) => ({
      pointId: p.pointId,
      isPhotoRequired: p.isPhotoRequired || false
    }))
    await addPointsToRoute(targetRouteId, points)
    proxy.$modal.msgSuccess('添加点位成功')

    // 如果routeId存在，说明是从列表页调用的，刷新列表；否则刷新详情
    if (routeId) {
      // 刷新列表
      getList()
    } else {
      // 刷新详情
      const res = await getRoute(detailRoute.value.routeId)
      detailRoute.value = res.data
    }
  } catch (error) {
    console.error('添加点位失败', error)
  }
}

// 上移
async function handleMoveUp(row: any) {
  try {
    await movePointUp(row.routePointId)
    proxy.$modal.msgSuccess('上移成功')
    const res = await getRoute(detailRoute.value.routeId)
    detailRoute.value = res.data
  } catch (error) {
    console.error('上移失败', error)
  }
}

// 下移
async function handleMoveDown(row: any) {
  try {
    await movePointDown(row.routePointId)
    proxy.$modal.msgSuccess('下移成功')
    const res = await getRoute(detailRoute.value.routeId)
    detailRoute.value = res.data
  } catch (error) {
    console.error('下移失败', error)
  }
}

// 移除点位
async function handleRemovePoint(row: any) {
  try {
    await proxy.$modal.confirm('确定要从路线中移除该点位吗？')
    await removePointFromRoute(detailRoute.value.routeId, row.pointId)
    proxy.$modal.msgSuccess('删除成功')
    const res = await getRoute(detailRoute.value.routeId)
    detailRoute.value = res.data
  } catch (error) {
    // 用户取消或请求失败
  }
}

// 初始化
onMounted(() => {
  getList()
  loadDeptTree()
  loadCycleOptions()
  loadPeriodOptions()
})
</script>
