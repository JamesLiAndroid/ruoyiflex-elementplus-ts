import request from '@/utils/request';
import { AxiosPromise } from 'axios';
import { InspectionItemVO, InspectionItemForm } from '@/api/inspection/item/types';

/**
 * 查询巡检点的所有巡查项目（按顺序号排序）
 * @param pointId 巡检点ID
 * @returns Promise
 */
export const listItem = (pointId: number): AxiosPromise<InspectionItemVO[]> => {
  return request({
    url: '/inspection/item/list',
    method: 'get',
    params: { pointId }
  });
};

/**
 * 查询巡查项目详情
 * @param itemId 项目ID
 * @returns Promise
 */
export const getItem = (itemId: number): AxiosPromise<InspectionItemVO> => {
  return request({
    url: '/inspection/item/' + itemId,
    method: 'get'
  });
};

/**
 * 新增巡查项目
 * @param data 表单数据
 * @returns Promise
 */
export const addItem = (data: InspectionItemForm) => {
  return request({
    url: '/inspection/item',
    method: 'post',
    data: data
  });
};

/**
 * 修改巡查项目
 * @param data 表单数据
 * @returns Promise
 */
export const updateItem = (data: InspectionItemForm) => {
  return request({
    url: '/inspection/item',
    method: 'put',
    data: data
  });
};

/**
 * 删除巡查项目
 * @param itemId 项目ID或ID数组
 * @returns Promise
 */
export const delItem = (itemId: number | Array<number>) => {
  return request({
    url: '/inspection/item/' + itemId,
    method: 'delete'
  });
};

/**
 * 上移巡查项目
 * @param itemId 项目ID
 * @returns Promise
 */
export const moveUpItem = (itemId: number) => {
  return request({
    url: '/inspection/item/moveUp/' + itemId,
    method: 'put'
  });
};

/**
 * 下移巡查项目
 * @param itemId 项目ID
 * @returns Promise
 */
export const moveDownItem = (itemId: number) => {
  return request({
    url: '/inspection/item/moveDown/' + itemId,
    method: 'put'
  });
};
