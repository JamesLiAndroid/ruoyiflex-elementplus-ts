<template>
  <el-dialog :title="'选择巡检点'" v-model="open" width="1200px" append-to-body>
    <!-- 搜索表单 -->
    <div class="search-form">
      <el-form :model="searchForm" :inline="true" label-width="80px">
        <el-form-item label="点位编号" prop="pointCode">
          <el-input
            v-model="searchForm.pointCode"
            placeholder="请输入点位编号"
            clearable
            style="width: 150px"
            @input="handleDebouncedSearch"
          >
            <template #suffix>
              <el-icon v-if="isSearching" class="is-loading">
                <i-ep-loading />
              </el-icon>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item label="点位名称" prop="pointName">
          <el-input
            v-model="searchForm.pointName"
            placeholder="请输入点位名称"
            clearable
            style="width: 150px"
            @input="handleDebouncedSearch"
          >
            <template #suffix>
              <el-icon v-if="isSearching" class="is-loading">
                <i-ep-loading />
              </el-icon>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item label="卡ID" prop="cardId">
          <el-input
            v-model="searchForm.cardId"
            placeholder="请输入卡ID"
            clearable
            style="width: 150px"
            @input="handleSearch"
          />
        </el-form-item>
        <el-form-item label="卡编号" prop="cardCode">
          <el-input
            v-model="searchForm.cardCode"
            placeholder="请输入卡编号"
            clearable
            style="width: 150px"
            @input="handleSearch"
          />
        </el-form-item>
        <el-form-item label="设备类型" prop="deviceType">
          <el-select
            v-model="searchForm.deviceType"
            placeholder="请选择设备类型"
            clearable
            style="width: 150px"
            @change="handleSearch"
          >
            <el-option
              v-for="dict in device_type"
              :key="dict.value"
              :label="dict.label"
              :value="dict.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="Search" @click="handleSearch">搜索</el-button>
          <el-button icon="Refresh" @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 搜索结果表格 -->
    <el-table
      ref="pointTableRef"
      v-loading="loading"
      :data="pointList"
      @selection-change="handleSelectionChange"
      style="margin-top: 10px"
      height="450"
      :row-class-name="getRowClassName"
    >
      <el-table-column
        type="selection"
        width="55"
        align="center"
        :selectable="checkSelectable"
      />
      <el-table-column label="点位编号" prop="pointCode" width="120">
        <template #default="{ row }">
          <span v-html="highlightKeyword(row.pointCode, searchForm.pointCode)"></span>
        </template>
      </el-table-column>
      <el-table-column label="点位名称" prop="pointName" width="150">
        <template #default="{ row }">
          <span v-html="highlightKeyword(row.pointName, searchForm.pointName)"></span>
        </template>
      </el-table-column>
      <el-table-column label="卡编号" prop="cardCode" width="120" show-overflow-tooltip />
      <el-table-column label="卡ID(前8位)" prop="cardIdShort" width="100" />
      <el-table-column label="设备类型" prop="deviceTypeLabel" width="120" />
      <el-table-column label="所属部门" prop="deptName" show-overflow-tooltip />
      <el-table-column label="强制拍照" width="120" align="center">
        <template #default="{ row }">
          <el-select
            v-model="row.isPhotoRequired"
            :disabled="row.isAdded"
            size="small"
            style="width: 90px"
          >
            <el-option :value="true" label="是" />
            <el-option :value="false" label="否" />
          </el-select>
        </template>
      </el-table-column>
    </el-table>

    <!-- 空状态提示 -->
    <el-empty
      v-if="!loading && pointList.length === 0"
      description="未找到符合条件的巡检点，请调整搜索条件后重试"
      style="height: 300px"
    >
      <el-button @click="resetSearch">重置条件</el-button>
    </el-empty>

    <!-- 分页 -->
    <el-pagination
      v-show="total > 0"
      v-model:current-page="searchForm.pageNum"
      v-model:page-size="searchForm.pageSize"
      :total="total"
      :page-sizes="[10, 20, 50]"
      layout="total, sizes, prev, pager, next, jumper"
      style="margin-top: 10px"
      @size-change="handleSearch"
      @current-change="handleSearch"
    />

    <!-- 底部提示 -->
    <div style="margin-top: 10px; color: #909399; font-size: 12px;">
      已选择 {{ selectedPointIds.size }} 个点位
      <span v-if="selectedPointIds.size > 0">（跨 {{ calculatePages() }} 页）</span>
      <span v-if="existingPointIds.length > 0">（灰色行表示已绑定）</span>
    </div>

    <!-- 对话框底部按钮 -->
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="open = false">取消</el-button>
        <el-button
          type="primary"
          @click="handleConfirm"
          :disabled="selectedPointIds.size === 0"
        >
          确定（已选{{ selectedPointIds.size }}个）
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, nextTick } from 'vue'
import { searchPoints } from '@/api/inspection/route'
import type { PointSearchForm, PointSearchVO } from '@/api/inspection/route/types'
import { debounce } from 'lodash-es'

const emit = defineEmits(['confirm'])

const open = ref(false)
const loading = ref(false)
const isSearching = ref(false)
const pointList = ref<PointSearchVO[]>([])
const selectedPointIds = ref<Set<number>>(new Set())
const pointTableRef = ref()
const routeId = ref<number>()
const deptId = ref<number>()
const existingPointIds = ref<number[]>([])
const total = ref(0)

// 设备类型选项（从数据字典获取）
const device_type = ref([
  { value: 'transformer', label: '变压器' },
  { value: 'distribution_cabinet', label: '配电柜' },
  { value: 'water_pump', label: '水泵' },
  { value: 'switchgear', label: '开关柜' },
  { value: 'fire_equipment', label: '消防设备' },
  { value: 'air_conditioner', label: '空调设备' },
  { value: 'lighting', label: '照明设备' },
  { value: 'other', label: '其他' }
])

// 搜索表单
const searchForm = reactive<PointSearchForm>({
  pointCode: '',
  pointName: '',
  cardId: '',
  cardCode: '',
  deviceType: '',
  deptId: undefined,
  excludePointIds: [],
  pageNum: 1,
  pageSize: 10
})

// 打开对话框
function openDialog(routeIdParam: number, deptIdParam: number, existingPoints: any[]) {
  routeId.value = routeIdParam
  deptId.value = deptIdParam
  searchForm.deptId = deptIdParam

  // 记录已绑定的点位ID
  existingPointIds.value = existingPoints.map(p => p.pointId)
  searchForm.excludePointIds = existingPointIds.value

  open.value = true
  selectedPointIds.value.clear()
  resetSearch()
}

// 加载点位列表
async function loadPointList() {
  loading.value = true
  try {
    const res: any = await searchPoints(searchForm)
    pointList.value = (res.rows || []).map((item: PointSearchVO) => ({
      ...item,
      isPhotoRequired: true  // 默认强制拍照
    }))
    total.value = res.total || 0

    // 翻页后恢复选中状态
    nextTick(() => {
      pointList.value.forEach(row => {
        if (selectedPointIds.value.has(row.pointId)) {
          pointTableRef.value?.toggleRowSelection(row, true)
        }
      })
    })
  } catch (error) {
    console.error('加载点位列表失败', error)
    pointList.value = []
    total.value = 0
  } finally {
    loading.value = false
    isSearching.value = false
  }
}

// 搜索
function handleSearch() {
  searchForm.pageNum = 1
  loadPointList()
}

// 防抖搜索（300ms）
const handleDebouncedSearch = debounce(() => {
  isSearching.value = false
  handleSearch()
}, 300)

// 监听输入框输入，显示加载图标
function onInput() {
  isSearching.value = true
  handleDebouncedSearch()
}

// 重置搜索
function resetSearch() {
  searchForm.pointCode = ''
  searchForm.pointName = ''
  searchForm.cardId = ''
  searchForm.cardCode = ''
  searchForm.deviceType = ''
  searchForm.pageNum = 1
  loadPointList()
}

// 选中项变化
function handleSelectionChange(selection: PointSearchVO[]) {
  // 获取当前页所有点位ID
  const currentPageIds = pointList.value.map(p => p.pointId)

  // 移除当前页未选中的ID
  currentPageIds.forEach(id => {
    const isSelected = selection.some(s => s.pointId === id)
    if (!isSelected) {
      selectedPointIds.value.delete(id)
    }
  })

  // 添加当前页选中的ID
  selection.forEach(s => {
    selectedPointIds.value.add(s.pointId)
  })
}

// 检查是否可选（已绑定的点位不可选）
function checkSelectable(row: PointSearchVO) {
  return !row.isAdded
}

// 获取行样式（已添加的点位灰色显示）
function getRowClassName({ row }: { row: PointSearchVO }) {
  return row.isAdded ? 'disabled-row' : ''
}

// 高亮关键词
function highlightKeyword(text: string, keyword: string): string {
  if (!keyword || !text) return text

  // 转义特殊字符，防止正则表达式注入
  const escapedKeyword = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

  // 全局不区分大小写替换
  const reg = new RegExp(escapedKeyword, 'gi')

  return text.replace(reg, (match) => `<mark>${match}</mark>`)
}

// 计算跨页数
function calculatePages(): number {
  if (selectedPointIds.value.size === 0) return 0
  const pageSize = searchForm.pageSize || 10
  return Math.ceil(selectedPointIds.value.size / pageSize)
}

// 确认选择
function handleConfirm() {
  // 获取所有选中的点位ID
  const selectedIds = Array.from(selectedPointIds.value)

  // 构造返回数据（包含点位ID和强制拍照标志）
  const selectedPoints = pointList.value
    .filter(p => selectedIds.includes(p.pointId))
    .map(p => ({
      pointId: p.pointId,
      isPhotoRequired: p.isPhotoRequired || false
    }))

  // 传递选中的点位和当前路线ID
  emit('confirm', {
    points: selectedPoints,
    routeId: routeId.value
  })
  open.value = false
}

defineExpose({
  openDialog
})
</script>

<style scoped>
.search-form {
  margin-bottom: 10px;
}

:deep(mark) {
  background-color: #ffff00;
  color: #000;
  padding: 0 2px;
  border-radius: 2px;
}

:deep(.disabled-row) {
  background-color: #f5f7fa;
  color: #909399;
}

:deep(.is-loading) {
  animation: rotate 1s linear infinite;
}

@keyframes rotate {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
</style>
