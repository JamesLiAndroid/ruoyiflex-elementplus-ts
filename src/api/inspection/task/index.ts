import request from '@/utils/request'
import type {
  TaskGenerationForm,
  TaskEstimationVO,
  TaskGenerationProgressVO,
  InspectionTaskQuery,
  InspectionTaskVO,
  InspectionTaskDetailVO,
  TaskPointVO
} from './types'

// ==================== Story 3.4: 任务生成相关 ====================

// 预估生成任务数量
export function estimateGeneration(data: TaskGenerationForm) {
  return request({
    url: '/inspection/task/estimate',
    method: 'post',
    data: data
  })
}

// 异步生成任务
export function generateTasksAsync(data: TaskGenerationForm) {
  return request({
    url: '/inspection/task/generate-async',
    method: 'post',
    data: data
  })
}

// 查询生成进度
export function getGenerationProgress(taskId: string) {
  return request({
    url: `/inspection/task/generation-progress/${taskId}`,
    method: 'get'
  })
}

// 取消任务生成
export function cancelGeneration(taskId: string) {
  return request({
    url: `/inspection/task/generation/${taskId}`,
    method: 'delete'
  })
}

// ==================== Story 3.6: 任务列表查看相关 ====================

// 查询任务列表（分页）
export function getTaskList(query: InspectionTaskQuery) {
  return request<any>({
    url: '/inspection/task/list',
    method: 'get',
    params: query
  })
}

// 查询任务详情
export function getTaskDetail(taskId: number) {
  return request<InspectionTaskDetailVO>({
    url: `/inspection/task/${taskId}`,
    method: 'get'
  })
}

// 查询任务的巡检点列表（展开行使用）
export function getTaskPoints(taskId: number) {
  return request<TaskPointVO[]>({
    url: `/inspection/task/${taskId}/points`,
    method: 'get'
  })
}

// 批量删除任务
export function deleteTask(taskIds: number | number[]) {
  return request({
    url: `/inspection/task/${taskIds}`,
    method: 'delete'
  })
}

