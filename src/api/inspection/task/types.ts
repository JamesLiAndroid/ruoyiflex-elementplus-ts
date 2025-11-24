// ==================== Story 3.4: 任务生成相关 ====================

// 任务生成表单
export interface TaskGenerationForm {
  startDate: string
  endDate: string
  deptId: number
  routeIds: number[]
  overwrite: boolean
}

// 任务预估结果
export interface TaskEstimationVO {
  totalEstimated: number
  existingCount: number
  willGenerate: number
  willOverwrite: number
  details: RouteEstimationDetail[]
}

export interface RouteEstimationDetail {
  routeId: number
  routeName: string
  estimatedCount: number
  existingCount: number
  willGenerateCount: number
  cycleType: string
  cycleName: string
  description: string
}

// 任务生成进度
export interface TaskGenerationProgressVO {
  taskId: string
  status: string
  percentage: number
  currentStep: string
  processedCount: number
  totalCount: number
  successCount: number
  skipCount: number
  failCount: number
  overwriteCount: number
  elapsedTimeMs: number
  estimatedRemainingMs: number
  logs: GenerationLog[]
  errorMessage?: string
}

export interface GenerationLog {
  time: string
  level: string
  routeName: string
  taskDate: string
  message: string
}

// ==================== Story 3.6: 任务列表查看相关 ====================

// 任务查询参数
export interface InspectionTaskQuery {
  startDate?: string
  endDate?: string
  deptId?: number
  routeId?: number
  statuses?: string[]
  cycleType?: string
  routeName?: string
  pageNum?: number
  pageSize?: number
}

// 任务列表项
export interface InspectionTaskVO {
  taskId: number
  tenantId: number
  deptId: number
  deptName: string
  routeId: number
  routeName: string
  routeCode: string
  cycleId: number
  cycleName: string
  cycleType: string
  periodId: number
  periodName: string
  taskDate: string
  status: string
  pointCount: number
  version: number
  createTime: string
  createBy: number
  createByName: string
}

// 任务详情
export interface InspectionTaskDetailVO {
  taskId: number
  deptId: number
  deptName: string
  routeId: number
  routeName: string
  routeCode: string
  cycleId: number
  cycleName: string
  cycleType: string
  periodId: number
  periodName: string
  taskDate: string
  cycleSnapshot: string
  periodSnapshot: string
  cycleSnapshotData?: Record<string, any>
  periodSnapshotData?: Record<string, any>
  status: string
  version: number
  createTime: string
  createBy: number
  createByName: string
  updateTime?: string
  updateByName?: string
  points: TaskPointVO[]
}

// 任务巡检点
export interface TaskPointVO {
  pointId: number
  pointCode: string
  pointName: string
  cardId: string
  cardCode: string
  deviceType: string
  deviceTypeLabel: string
  isPhotoRequired: number
  sequenceNum: number
  region: string
  location: string
}

