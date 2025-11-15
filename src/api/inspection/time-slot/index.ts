import request from '@/utils/request';
import { AxiosPromise } from 'axios';
import { TimeSlotVO, TimeSlotForm, BatchGenerateForm, TimeSlotPreviewVO, TimeSlotQuery } from './types';

/**
 * 查询时段定义的所有时段信息（按顺序号排序）
 * @param periodId 时段定义ID
 * @returns 时段信息列表
 */
export const listTimeSlot = (periodId: number): AxiosPromise<TimeSlotVO[]> => {
  return request({
    url: '/inspection/time-slot/list',
    method: 'get',
    params: { periodId }
  });
};

/**
 * 查询时段定义的所有时段信息（包含详情）
 * @param periodId 时段定义ID
 * @returns 时段信息列表（包含跨天标识）
 */
export const listTimeSlotDetail = (periodId: number): AxiosPromise<TimeSlotVO[]> => {
  return request({
    url: '/inspection/time-slot/list-detail',
    method: 'get',
    params: { periodId }
  });
};

/**
 * 获取时段信息详情
 * @param slotId 时段信息ID
 * @returns 时段信息详情
 */
export const getTimeSlot = (slotId: number): AxiosPromise<TimeSlotVO> => {
  return request({
    url: `/inspection/time-slot/${slotId}`,
    method: 'get'
  });
};

/**
 * 新增时段信息
 * @param data 时段信息表单数据
 * @returns 操作结果
 */
export const addTimeSlot = (data: TimeSlotForm): AxiosPromise<void> => {
  return request({
    url: '/inspection/time-slot',
    method: 'post',
    data: data
  });
};

/**
 * 修改时段信息
 * @param data 时段信息表单数据
 * @returns 操作结果
 */
export const updateTimeSlot = (data: TimeSlotForm): AxiosPromise<void> => {
  return request({
    url: '/inspection/time-slot',
    method: 'put',
    data: data
  });
};

/**
 * 删除时段信息
 * @param slotId 时段信息ID
 * @returns 操作结果
 */
export const deleteTimeSlot = (slotId: number): AxiosPromise<void> => {
  return request({
    url: `/inspection/time-slot/${slotId}`,
    method: 'delete'
  });
};

/**
 * 批量删除时段信息
 * @param slotIds 时段信息ID列表
 * @returns 操作结果
 */
export const batchDeleteTimeSlot = (slotIds: number[]): AxiosPromise<void> => {
  return request({
    url: '/inspection/time-slot/batch',
    method: 'delete',
    data: slotIds
  });
};

/**
 * 上移时段信息
 * 与上一个时段交换顺序号
 * @param slotId 时段信息ID
 * @returns 操作结果
 */
export const moveUpTimeSlot = (slotId: number): AxiosPromise<void> => {
  return request({
    url: `/inspection/time-slot/${slotId}/move-up`,
    method: 'put'
  });
};

/**
 * 下移时段信息
 * 与下一个时段交换顺序号
 * @param slotId 时段信息ID
 * @returns 操作结果
 */
export const moveDownTimeSlot = (slotId: number): AxiosPromise<void> => {
  return request({
    url: `/inspection/time-slot/${slotId}/move-down`,
    method: 'put'
  });
};

/**
 * 批量生成时段信息预览
 * 根据参数生成预览列表，不保存到数据库
 * @param data 批量生成参数
 * @returns 预览列表
 */
export const batchGenerateTimeSlotPreview = (data: BatchGenerateForm): AxiosPromise<TimeSlotPreviewVO[]> => {
  return request({
    url: '/inspection/time-slot/batch-generate/preview',
    method: 'post',
    data: data
  });
};

/**
 * 批量生成时段信息并保存
 * 根据参数生成时段信息并保存到数据库
 * @param data 批量生成参数
 * @returns 操作结果
 */
export const batchGenerateTimeSlotSave = (data: BatchGenerateForm): AxiosPromise<void> => {
  return request({
    url: '/inspection/time-slot/batch-generate/save',
    method: 'post',
    data: data
  });
};

/**
 * 获取下一个顺序号
 * 用于新增时段信息时自动生成顺序号
 * @param periodId 时段定义ID
 * @returns 下一个顺序号
 */
export const getNextOrderNum = (periodId: number): AxiosPromise<number> => {
  return request({
    url: '/inspection/time-slot/next-order-num',
    method: 'get',
    params: { periodId }
  });
};

/**
 * 检查顺序号是否唯一
 * @param periodId 时段定义ID
 * @param orderNum 顺序号
 * @param excludeSlotId 排除的时段信息ID（修改时排除自身）
 * @returns 是否唯一
 */
export const checkOrderNumUnique = (periodId: number, orderNum: number, excludeSlotId?: number): AxiosPromise<boolean> => {
  return request({
    url: '/inspection/time-slot/check-order-num-unique',
    method: 'get',
    params: { periodId, orderNum, excludeSlotId }
  });
};

/**
 * 验证时段信息
 * 校验时段信息的合法性（跨天逻辑等）
 * @param data 时段信息表单数据
 * @returns 验证结果
 */
export const validateTimeSlot = (data: TimeSlotForm): AxiosPromise<void> => {
  return request({
    url: '/inspection/time-slot/validate',
    method: 'post',
    data: data
  });
};

/**
 * 判断是否为跨天时段
 * @param startTime 开始时间
 * @param endTime 结束时间
 * @returns 是否跨天
 */
export const isCrossDaySlot = (startTime: string, endTime: string): AxiosPromise<boolean> => {
  return request({
    url: '/inspection/time-slot/is-cross-day',
    method: 'get',
    params: { startTime, endTime }
  });
};

/**
 * 统计时段信息数量（按时段定义）
 * @param periodId 时段定义ID
 * @returns 时段信息数量
 */
export const countTimeSlotsByPeriod = (periodId: number): AxiosPromise<number> => {
  return request({
    url: '/inspection/time-slot/count-by-period',
    method: 'get',
    params: { periodId }
  });
};

/**
 * 统计跨天时段数量（按时段定义）
 * @param periodId 时段定义ID
 * @returns 跨天时段数量
 */
export const countCrossDayTimeSlots = (periodId: number): AxiosPromise<number> => {
  return request({
    url: '/inspection/time-slot/count-cross-day-by-period',
    method: 'get',
    params: { periodId }
  });
};

/**
 * 统计非跨天时段数量（按时段定义）
 * @param periodId 时段定义ID
 * @returns 非跨天时段数量
 */
export const countNonCrossDayTimeSlots = (periodId: number): AxiosPromise<number> => {
  return request({
    url: '/inspection/time-slot/count-non-cross-day-by-period',
    method: 'get',
    params: { periodId }
  });
};

/**
 * 校验时段紧密结合
 * 检查所有时段是否紧密连接，无时间间隙
 * @param periodId 时段定义ID
 * @returns 校验结果
 */
export const validateTimeSlotTightness = (periodId: number): AxiosPromise<boolean> => {
  return request({
    url: `/inspection/time-slot/validate-tightness/${periodId}`,
    method: 'get'
  });
};

/**
 * 获取时段紧密结合校验结果
 * 返回详细的校验信息
 * @param periodId 时段定义ID
 * @returns 校验结果信息
 */
export const getTimeSlotTightnessValidationResult = (periodId: number): AxiosPromise<string> => {
  return request({
    url: `/inspection/time-slot/tightness-validation-result/${periodId}`,
    method: 'get'
  });
};

/**
 * 刷新缓存
 * @returns 操作结果
 */
export const refreshTimeSlotCache = (): AxiosPromise<void> => {
  return request({
    url: '/inspection/time-slot/refresh-cache',
    method: 'put'
  });
};

/**
 * 清理缓存
 * @returns 操作结果
 */
export const clearTimeSlotCache = (): AxiosPromise<void> => {
  return request({
    url: '/inspection/time-slot/clear-cache',
    method: 'delete'
  });
};

/**
 * 生成时段信息
 * 根据参数生成单个时段信息（预览模式）
 * @param periodId 时段定义ID
 * @param startTime 开始时间
 * @param endTime 结束时间
 * @param orderNum 顺序号
 * @param isCrossDay 是否跨天
 * @returns 时段信息业务对象
 */
export const generateTimeSlot = (
  periodId: number,
  startTime: string,
  endTime: string,
  orderNum: number,
  isCrossDay: number
): AxiosPromise<TimeSlotForm> => {
  return request({
    url: '/inspection/time-slot/generate',
    method: 'post',
    params: { periodId, startTime, endTime, orderNum, isCrossDay }
  });
};

/**
 * 计算时间差（分钟）
 * 计算两个HH:mm格式时间之间的分钟差
 * @param startTime 开始时间
 * @param endTime 结束时间
 * @returns 时间差（分钟）
 */
export const calculateTimeDifference = (startTime: string, endTime: string): AxiosPromise<number> => {
  return request({
    url: '/inspection/time-slot/calculate-time-difference',
    method: 'get',
    params: { startTime, endTime }
  });
};

/**
 * 时间加法
 * 将HH:mm格式时间加上指定分钟数
 * @param time 原始时间
 * @param minutes 要加的分钟数
 * @returns 新的时间
 */
export const addMinutes = (time: string, minutes: number): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/add-minutes',
    method: 'get',
    params: { time, minutes }
  });
};

/**
 * 验证时间格式
 * 验证HH:mm格式的时间字符串是否合法
 * @param time 时间字符串
 * @returns 是否合法
 */
export const validateTimeFormat = (time: string): AxiosPromise<boolean> => {
  return request({
    url: '/inspection/time-slot/validate-time-format',
    method: 'get',
    params: { time }
  });
};

/**
 * 获取时段类型提示
 * 根据时段类别生成提示信息
 * @param periodCategory 时段类别
 * @returns 提示信息
 */
export const getPeriodCategoryHint = (periodCategory: string): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/period-category-hint',
    method: 'get',
    params: { periodCategory }
  });
};

/**
 * 获取建议时段数量
 * 根据时段类别获取建议的时段数量
 * @param periodCategory 时段类别
 * @returns 建议时段数量
 */
export const getSuggestedSlotCount = (periodCategory: string): AxiosPromise<number> => {
  return request({
    url: '/inspection/time-slot/suggested-slot-count',
    method: 'get',
    params: { periodCategory }
  });
};

/**
 * 获取时段类别描述
 * 根据时段类别获取描述信息
 * @param periodCategory 时段类别
 * @returns 描述信息
 */
export const getPeriodCategoryDescription = (periodCategory: string): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/period-category-description',
    method: 'get',
    params: { periodCategory }
  });
};

/**
 * 获取所有时段类别
 * 获取所有支持的时段类别
 * @returns 时段类别列表
 */
export const getAllPeriodCategories = (): AxiosPromise<string[]> => {
  return request({
    url: '/inspection/time-slot/all-period-categories',
    method: 'get'
  });
};

/**
 * 验证时段类别
 * 验证时段类别是否有效
 * @param periodCategory 时段类别
 * @returns 是否有效
 */
export const validatePeriodCategory = (periodCategory: string): AxiosPromise<boolean> => {
  return request({
    url: '/inspection/time-slot/validate-period-category',
    method: 'get',
    params: { periodCategory }
  });
};

/**
 * 获取跨天提示信息
 * 生成跨天时段的提示信息
 * @param startTime 开始时间
 * @param endTime 结束时间
 * @returns 提示信息
 */
export const getCrossDayHint = (startTime: string, endTime: string): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/cross-day-hint',
    method: 'get',
    params: { startTime, endTime }
  });
};

/**
 * 获取不跨天提示信息
 * 生成不跨天时段的提示信息
 * @param startTime 开始时间
 * @param endTime 结束时间
 * @returns 提示信息
 */
export const getNonCrossDayHint = (startTime: string, endTime: string): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/non-cross-day-hint',
    method: 'get',
    params: { startTime, endTime }
  });
};

/**
 * 获取时段范围描述
 * 生成时间范围的描述字符串
 * @param startTime 开始时间
 * @param endTime 结束时间
 * @param isCrossDay 是否跨天
 * @returns 时间范围描述
 */
export const getTimeRangeDescription = (startTime: string, endTime: string, isCrossDay: boolean): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/time-range-description',
    method: 'get',
    params: { startTime, endTime, isCrossDay }
  });
};

/**
 * 判断时间是否在指定范围内
 * 判断时间是否在开始时间和结束时间之间
 * @param time 要判断的时间
 * @param startTime 开始时间
 * @param endTime 结束时间
 * @param isCrossDay 是否跨天
 * @returns 是否在范围内
 */
export const isTimeInRange = (time: string, startTime: string, endTime: string, isCrossDay: boolean): AxiosPromise<boolean> => {
  return request({
    url: '/inspection/time-slot/is-time-in-range',
    method: 'get',
    params: { time, startTime, endTime, isCrossDay }
  });
};

/**
 * 获取所有统计信息
 * 获取所有相关的统计信息
 * @returns 综合统计信息
 */
export const getAllStatistics = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/all-statistics',
    method: 'get'
  });
};

/**
 * 获取时段类别统计
 * 获取各时段类别的使用统计
 * @returns 统计信息
 */
export const getPeriodCategoryStatistics = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/period-category-statistics',
    method: 'get'
  });
};

/**
 * 获取时段信息统计
 * 获取时段信息的使用统计
 * @returns 统计信息
 */
export const getTimeSlotStatistics = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/time-slot-statistics',
    method: 'get'
  });
};

/**
 * 获取跨天时段统计
 * 获取跨天时段的使用统计
 * @returns 统计信息
 */
export const getCrossDaySlotStatistics = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/cross-day-slot-statistics',
    method: 'get'
  });
};

/**
 * 获取非跨天时段统计
 * 获取非跨天时段的使用统计
 * @returns 统计信息
 */
export const getNonCrossDaySlotStatistics = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/non-cross-day-slot-statistics',
    method: 'get'
  });
};

/**
 * 获取时段紧密结合统计
 * 获取时段紧密结合的使用统计
 * @returns 统计信息
 */
export const getTimeSlotTightnessStatistics = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/time-slot-tightness-statistics',
    method: 'get'
  });
};

/**
 * 获取批量生成统计
 * 获取批量生成功能的使用统计
 * @returns 统计信息
 */
export const getBatchGenerateStatistics = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/batch-generate-statistics',
    method: 'get'
  });
};

/**
 * 获取上移下移统计
 * 获取上移下移功能的使用统计
 * @returns 统计信息
 */
export const getMoveUpDownStatistics = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/move-up-down-statistics',
    method: 'get'
  });
};

/**
 * 获取删除保护统计
 * 获取删除保护功能的使用统计
 * @returns 统计信息
 */
export const getDeleteProtectionStatistics = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/delete-protection-statistics',
    method: 'get'
  });
};

/**
 * 获取并发控制统计
 * 获取并发控制功能的使用统计
 * @returns 统计信息
 */
export const getConcurrencyControlStatistics = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/concurrency-control-statistics',
    method: 'get'
  });
};

/**
 * 获取多租户隔离统计
 * 获取多租户隔离功能的使用统计
 * @returns 统计信息
 */
export const getTenantIsolationStatistics = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/tenant-isolation-statistics',
    method: 'get'
  });
};

/**
 * 获取乐观锁统计
 * 获取乐观锁功能的使用统计
 * @returns 统计信息
 */
export const getOptimisticLockStatistics = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/optimistic-lock-statistics',
    method: 'get'
  });
};

/**
 * 获取软删除统计
 * 获取软删除功能的使用统计
 * @returns 统计信息
 */
export const getSoftDeleteStatistics = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/soft-delete-statistics',
    method: 'get'
  });
};
