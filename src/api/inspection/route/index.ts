import request from '@/utils/request';
import { AxiosPromise } from 'axios';
import { RouteVO, RouteForm, RouteQuery } from './types';

/**
 * 查询巡检路线列表
 */
export const listRoute = (query?: RouteQuery): AxiosPromise<RouteVO[]> => {
  return request({
    url: '/inspection/route/list',
    method: 'get',
    params: query
  });
};

/**
 * 查询所有巡检路线（不分页）
 */
export const listAllRoute = (): AxiosPromise<RouteVO[]> => {
  return request({
    url: '/inspection/route/list-all',
    method: 'get'
  });
};

/**
 * 获取路线详情
 */
export const getRoute = (routeId: number): AxiosPromise<RouteVO> => {
  return request({
    url: `/inspection/route/${routeId}`,
    method: 'get'
  });
};

/**
 * 新增路线
 */
export const addRoute = (data: RouteForm): AxiosPromise<void> => {
  return request({
    url: '/inspection/route',
    method: 'post',
    data: data
  });
};

/**
 * 修改路线
 */
export const updateRoute = (data: RouteForm): AxiosPromise<void> => {
  return request({
    url: '/inspection/route',
    method: 'put',
    data: data
  });
};

/**
 * 删除路线
 */
export const deleteRoute = (routeId: number): AxiosPromise<void> => {
  return request({
    url: `/inspection/route/${routeId}`,
    method: 'delete'
  });
};

/**
 * 批量删除路线
 */
export const batchDeleteRoute = (routeIds: number[]): AxiosPromise<void> => {
  return request({
    url: '/inspection/route/batch',
    method: 'delete',
    data: routeIds
  });
};
