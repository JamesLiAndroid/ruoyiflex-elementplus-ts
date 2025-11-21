import request from '@/utils/request'
import type { RouteQuery, RouteForm, RouteVO, RoutePointForm, PointSearchForm, PointSearchVO } from './types'

// 查询路线列表
export function listRoute(query: RouteQuery) {
  return request({
    url: '/inspection/route/list',
    method: 'get',
    params: query
  })
}

// 查询路线详情
export function getRoute(routeId: number) {
  return request({
    url: `/inspection/route/${routeId}`,
    method: 'get'
  })
}

// 新增路线
export function addRoute(data: RouteForm) {
  return request({
    url: '/inspection/route',
    method: 'post',
    data: data
  })
}

// 修改路线
export function updateRoute(data: RouteForm) {
  return request({
    url: '/inspection/route',
    method: 'put',
    data: data
  })
}

// 删除路线
export function delRoute(routeIds: number | number[]) {
  return request({
    url: `/inspection/route/${routeIds}`,
    method: 'delete'
  })
}

// 添加点位到路线
export function addPointsToRoute(routeId: number, points: RoutePointForm[]) {
  return request({
    url: `/inspection/route/${routeId}/points`,
    method: 'post',
    data: points
  })
}

// 移除点位
export function removePointFromRoute(routeId: number, pointId: number) {
  return request({
    url: `/inspection/route/${routeId}/points/${pointId}`,
    method: 'delete'
  })
}

// 点位上移
export function movePointUp(routePointId: number) {
  return request({
    url: `/inspection/route/points/${routePointId}/move-up`,
    method: 'put'
  })
}

// 点位下移
export function movePointDown(routePointId: number) {
  return request({
    url: `/inspection/route/points/${routePointId}/move-down`,
    method: 'put'
  })
}

// 批量更新点位顺序
export function reorderPoints(routeId: number, points: RoutePointForm[]) {
  return request({
    url: `/inspection/route/${routeId}/points/reorder`,
    method: 'put',
    data: points
  })
}

// 搜索巡检点（用于路线配置）
export function searchPoints(data: PointSearchForm) {
  return request({
    url: '/inspection/route/point/search',
    method: 'post',
    data: data
  })
}
