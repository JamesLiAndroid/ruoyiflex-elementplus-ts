import request from '@/utils/request';
import { AxiosPromise } from 'axios';
import { CycleVO, CycleForm, CycleQuery, CyclePageQuery, CyclePreviewVO, CyclePreviewQuery } from './types';
import { TableDataInfo } from '@/utils/ruoyi';

/**
 * 查询巡检周期列表（分页）
 * @param query 分页查询参数
 * @returns 分页结果
 */
export const listCycle = (query?: CyclePageQuery): AxiosPromise<TableDataInfo<CycleVO[]>> => {
  return request({
    url: '/inspection/cycle/list',
    method: 'get',
    params: query
  });
};

/**
 * 查询所有巡检周期（不分页）
 * @param cycleName 周期名称（可选，模糊查询）
 * @param cycleType 周期类型（可选）
 * @param isEnabled 是否启用（可选）
 * @returns 周期列表
 */
export const listAllCycle = (cycleName?: string, cycleType?: string, isEnabled?: number): AxiosPromise<CycleVO[]> => {
  return request({
    url: '/inspection/cycle/list-all',
    method: 'get',
    params: { cycleName, cycleType, isEnabled }
  });
};

/**
 * 获取周期详情
 * @param cycleId 周期ID
 * @returns 周期详情（包含时段定义信息）
 */
export const getCycle = (cycleId: number): AxiosPromise<CycleVO> => {
  return request({
    url: `/inspection/cycle/${cycleId}`,
    method: 'get'
  });
};

/**
 * 获取周期基本信息
 * @param cycleId 周期ID
 * @returns 周期基本信息（不包含关联信息）
 */
export const getCycleBasic = (cycleId: number): AxiosPromise<CycleVO> => {
  return request({
    url: `/inspection/cycle/${cycleId}/basic`,
    method: 'get'
  });
};

/**
 * 新增巡检周期
 * @param data 周期表单数据
 * @returns 操作结果
 */
export const addCycle = (data: CycleForm): AxiosPromise<void> => {
  return request({
    url: '/inspection/cycle',
    method: 'post',
    data: data
  });
};

/**
 * 修改巡检周期
 * @param data 周期表单数据
 * @returns 操作结果
 */
export const updateCycle = (data: CycleForm): AxiosPromise<void> => {
  return request({
    url: '/inspection/cycle',
    method: 'put',
    data: data
  });
};

/**
 * 删除巡检周期
 * @param cycleId 周期ID
 * @returns 操作结果
 */
export const deleteCycle = (cycleId: number): AxiosPromise<void> => {
  return request({
    url: `/inspection/cycle/${cycleId}`,
    method: 'delete'
  });
};

/**
 * 批量删除巡检周期
 * @param cycleIds 周期ID列表
 * @returns 操作结果
 */
export const batchDeleteCycle = (cycleIds: number[]): AxiosPromise<void> => {
  return request({
    url: '/inspection/cycle/batch',
    method: 'delete',
    data: cycleIds
  });
};

/**
 * 查询周期引用的任务列表
 * @param cycleId 周期ID
 * @returns 任务名称列表
 */
export const getCycleReferences = (cycleId: number): AxiosPromise<string[]> => {
  return request({
    url: `/inspection/cycle/${cycleId}/references`,
    method: 'get'
  });
};

/**
 * 检查周期名称是否唯一
 * @param cycleName 周期名称
 * @param excludeCycleId 排除的周期ID（修改时排除自身）
 * @returns 是否唯一
 */
export const checkCycleNameUnique = (cycleName: string, excludeCycleId?: number): AxiosPromise<boolean> => {
  return request({
    url: '/inspection/cycle/check-name-unique',
    method: 'get',
    params: { cycleName, excludeCycleId }
  });
};

/**
 * 获取周期锁定状态
 * @param cycleId 周期ID
 * @returns 锁定状态信息
 */
export const getCycleLockStatus = (cycleId: number): AxiosPromise<CycleVO> => {
  return request({
    url: `/inspection/cycle/${cycleId}/lock-status`,
    method: 'get'
  });
};

/**
 * 切换周期启用状态
 * @param cycleId 周期ID
 * @param isEnabled 启用状态
 * @param version 版本号（乐观锁）
 * @returns 操作结果
 */
export const toggleCycleStatus = (cycleId: number, isEnabled: number, version: number): AxiosPromise<void> => {
  return request({
    url: `/inspection/cycle/${cycleId}/toggle-status`,
    method: 'put',
    params: { isEnabled, version }
  });
};

/**
 * 获取周期类型列表
 * @returns 周期类型列表（数据字典）
 */
export const getCycleTypes = (): AxiosPromise<string[]> => {
  return request({
    url: '/inspection/cycle/types',
    method: 'get'
  });
};

/**
 * 增加周期锁定计数
 * 任务生成引擎调用此接口锁定周期配置
 * @param cycleId 周期ID
 * @param version 版本号（乐观锁）
 * @returns 操作结果
 */
export const lockCycle = (cycleId: number, version: number): AxiosPromise<void> => {
  return request({
    url: `/inspection/cycle/${cycleId}/lock`,
    method: 'put',
    params: { version }
  });
};

/**
 * 减少周期锁定计数
 * 任务完成或删除时调用此接口解锁周期配置
 * @param cycleId 周期ID
 * @param version 版本号（乐观锁）
 * @returns 操作结果
 */
export const unlockCycle = (cycleId: number, version: number): AxiosPromise<void> => {
  return request({
    url: `/inspection/cycle/${cycleId}/unlock`,
    method: 'put',
    params: { version }
  });
};

/**
 * 获取周期统计信息
 * @param cycleId 周期ID
 * @returns 统计信息
 */
export const getCycleStatistics = (cycleId: number): AxiosPromise<CycleVO> => {
  return request({
    url: `/inspection/cycle/${cycleId}/statistics`,
    method: 'get'
  });
};

/**
 * 刷新缓存
 * @returns 操作结果
 */
export const refreshCycleCache = (): AxiosPromise<void> => {
  return request({
    url: '/inspection/cycle/refresh-cache',
    method: 'put'
  });
};

/**
 * 清理缓存
 * @returns 操作结果
 */
export const clearCycleCache = (): AxiosPromise<void> => {
  return request({
    url: '/inspection/cycle/clear-cache',
    method: 'delete'
  });
};

/**
 * 预览巡检周期执行日期
 * 根据周期配置计算未来的执行日期列表
 * @param cycleId 周期ID
 * @param previewCount 预览数量（默认10，最大100）
 * @returns 预览结果（包含周期配置信息和执行日期列表）
 */
export const previewCycle = (cycleId: number, previewCount?: number): AxiosPromise<CyclePreviewVO> => {
  return request({
    url: `/inspection/cycle/${cycleId}/preview`,
    method: 'post',
    params: { previewCount: previewCount || 10 }
  });
};
