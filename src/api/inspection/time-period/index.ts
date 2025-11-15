import request from '@/utils/request';
import { AxiosPromise } from 'axios';
import { TimePeriodVO, TimePeriodForm, TimePeriodQuery, TimePeriodPageQuery } from './types';

/**
 * 查询时段定义列表（分页）
 * @param query 分页查询参数
 * @returns 分页结果
 */
export const listTimePeriod = (query?: TimePeriodPageQuery): AxiosPromise<TableDataInfo<TimePeriodVO[]>> => {
  return request({
    url: '/inspection/time-period/list',
    method: 'get',
    params: query
  });
};

/**
 * 查询所有时段定义（不分页）
 * @param periodName 时段名称（可选，模糊查询）
 * @param periodCategory 时段类别（可选）
 * @returns 时段定义列表
 */
export const listAllTimePeriod = (periodName?: string, periodCategory?: string): AxiosPromise<TimePeriodVO[]> => {
  return request({
    url: '/inspection/time-period/list-all',
    method: 'get',
    params: { periodName, periodCategory }
  });
};

/**
 * 获取时段定义详情
 * @param periodId 时段定义ID
 * @returns 时段定义详情（包含时段信息列表）
 */
export const getTimePeriod = (periodId: number): AxiosPromise<TimePeriodVO> => {
  return request({
    url: `/inspection/time-period/${periodId}`,
    method: 'get'
  });
};

/**
 * 获取时段定义基本信息
 * @param periodId 时段定义ID
 * @returns 时段定义基本信息（不包含时段信息列表）
 */
export const getTimePeriodBasic = (periodId: number): AxiosPromise<TimePeriodVO> => {
  return request({
    url: `/inspection/time-period/${periodId}/basic`,
    method: 'get'
  });
};

/**
 * 新增时段定义
 * @param data 时段定义表单数据
 * @returns 操作结果
 */
export const addTimePeriod = (data: TimePeriodForm): AxiosPromise<void> => {
  return request({
    url: '/inspection/time-period',
    method: 'post',
    data: data
  });
};

/**
 * 修改时段定义
 * @param data 时段定义表单数据
 * @returns 操作结果
 */
export const updateTimePeriod = (data: TimePeriodForm): AxiosPromise<void> => {
  return request({
    url: '/inspection/time-period',
    method: 'put',
    data: data
  });
};

/**
 * 删除时段定义
 * @param periodId 时段定义ID
 * @returns 操作结果
 */
export const deleteTimePeriod = (periodId: number): AxiosPromise<void> => {
  return request({
    url: `/inspection/time-period/${periodId}`,
    method: 'delete'
  });
};

/**
 * 批量删除时段定义
 * @param periodIds 时段定义ID列表
 * @returns 操作结果
 */
export const batchDeleteTimePeriod = (periodIds: number[]): AxiosPromise<void> => {
  return request({
    url: '/inspection/time-period/batch',
    method: 'delete',
    data: periodIds
  });
};

/**
 * 查询时段定义的引用信息
 * @param periodId 时段定义ID
 * @returns 引用的巡检周期列表
 */
export const getTimePeriodReferences = (periodId: number): AxiosPromise<string[]> => {
  return request({
    url: `/inspection/time-period/${periodId}/references`,
    method: 'get'
  });
};

/**
 * 检查时段名称是否唯一
 * @param periodName 时段名称
 * @param excludePeriodId 排除的时段定义ID（修改时排除自身）
 * @returns 是否唯一
 */
export const checkTimePeriodNameUnique = (periodName: string, excludePeriodId?: number): AxiosPromise<boolean> => {
  return request({
    url: '/inspection/time-period/check-name-unique',
    method: 'get',
    params: { periodName, excludePeriodId }
  });
};

/**
 * 获取时段类别列表
 * @returns 时段类别列表（数据字典）
 */
export const getTimePeriodCategories = (): AxiosPromise<string[]> => {
  return request({
    url: '/inspection/time-period/categories',
    method: 'get'
  });
};

/**
 * 获取时段类别数据字典
 * @returns 时段类别数据字典
 */
export const getTimePeriodDictCategories = (): AxiosPromise<SysDictData[]> => {
  return request({
    url: '/inspection/time-period/dict/categories',
    method: 'get'
  });
};

/**
 * 获取时段定义统计信息
 * @param periodId 时段定义ID
 * @returns 统计信息
 */
export const getTimePeriodStatistics = (periodId: number): AxiosPromise<TimePeriodVO> => {
  return request({
    url: `/inspection/time-period/${periodId}/statistics`,
    method: 'get'
  });
};

/**
 * 刷新缓存
 * @returns 操作结果
 */
export const refreshTimePeriodCache = (): AxiosPromise<void> => {
  return request({
    url: '/inspection/time-period/refresh-cache',
    method: 'put'
  });
};

/**
 * 清理缓存
 * @returns 操作结果
 */
export const clearTimePeriodCache = (): AxiosPromise<void> => {
  return request({
    url: '/inspection/time-period/clear-cache',
    method: 'delete'
  });
};
