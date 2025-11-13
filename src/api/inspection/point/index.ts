import request from '@/utils/request';
import { AxiosPromise } from 'axios';
import { InspectionPointVO, InspectionPointForm, InspectionPointQuery } from '@/api/inspection/point/types';

/**
 * 查询巡检点位列表
 * @param query 查询参数
 * @returns Promise
 */
export const listPoint = (query?: InspectionPointQuery): AxiosPromise<InspectionPointVO[]> => {
  return request({
    url: '/inspection/point/list',
    method: 'get',
    params: query
  });
};

/**
 * 查询巡检点位详情
 * @param pointId 点位ID
 * @returns Promise
 */
export const getPoint = (pointId: string | number): AxiosPromise<InspectionPointVO> => {
  return request({
    url: '/inspection/point/' + pointId,
    method: 'get'
  });
};

/**
 * 新增巡检点位
 * @param data 表单数据
 * @returns Promise
 */
export const addPoint = (data: InspectionPointForm) => {
  return request({
    url: '/inspection/point',
    method: 'post',
    data: data
  });
};

/**
 * 修改巡检点位
 * @param data 表单数据
 * @returns Promise
 */
export const updatePoint = (data: InspectionPointForm) => {
  return request({
    url: '/inspection/point',
    method: 'put',
    data: data
  });
};

/**
 * 删除巡检点位
 * @param pointId 点位ID或ID数组
 * @returns Promise
 */
export const delPoint = (pointId: string | number | Array<string | number>) => {
  return request({
    url: '/inspection/point/' + pointId,
    method: 'delete'
  });
};

/**
 * 导出巡检点位列表
 * @param query 查询参数
 * @returns Promise
 */
export const exportPoint = (query?: InspectionPointQuery) => {
  return request({
    url: '/inspection/point/export',
    method: 'post',
    data: query
  });
};

/**
 * 下载巡检点位导入模板
 * @returns Promise
 */
export const downloadTemplate = () => {
  return request({
    url: '/inspection/point/import/template',
    method: 'get',
    responseType: 'blob'
  });
};

/**
 * 导入巡检点位数据
 * @param file 上传的Excel文件
 * @returns Promise
 */
export const importPoint = (file: File) => {
  const formData = new FormData();
  formData.append('file', file);
  return request({
    url: '/inspection/point/import',
    method: 'post',
    data: formData,
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
};

/**
 * 导出导入失败的记录
 * @param importResult 导入结果对象
 * @returns Promise
 */
export const exportFailure = (importResult: any) => {
  return request({
    url: '/inspection/point/import/failure',
    method: 'post',
    data: importResult,
    responseType: 'blob'
  });
};
