// 路线查询参数
export interface RouteQuery extends PageQuery {
  routeName?: string
  routeCode?: string
  deptId?: number
  routeCategory?: string
  isEnabled?: number
}

// 路线表单
export interface RouteForm {
  routeId?: number
  routeName: string
  routeCode: string
  deptId: number
  routeCategory?: string
  cycleId?: number
  periodId?: number
  isEnabled: number
  remark?: string
  version?: number
  points?: RoutePointForm[]
}

// 路线点位表单
export interface RoutePointForm {
  pointId: number
  orderNum: number
  isPhotoRequired: boolean
}

// 路线VO
export interface RouteVO {
  routeId: number
  routeName: string
  routeCode: string
  deptId: number
  deptName: string
  routeCategory?: string
  routeCategoryLabel?: string
  cycleId?: number
  cycleName?: string
  periodId?: number
  periodName?: string
  isEnabled: number
  lockCount: number
  remark?: string
  version: number
  createTime: string
  updateTime: string
  points?: RoutePointVO[]
}

// 路线点位VO
export interface RoutePointVO {
  routePointId: number
  pointId: number
  pointCode: string
  pointName: string
  location: string
  orderNum: number
  isPhotoRequired: boolean
}

// 巡检点搜索参数（用于路线配置）
export interface PointSearchForm extends PageQuery {
  deptId?: number
  pointCode?: string
  pointName?: string
  cardId?: string
  cardCode?: string
  deviceType?: string
  excludePointIds?: number[]
}

// 巡检点搜索结果VO
export interface PointSearchVO {
  pointId: number
  pointCode: string
  pointName: string
  cardCode?: string
  cardId: string
  cardIdShort?: string
  deviceType?: string
  deviceTypeLabel?: string
  deptId: number
  deptName?: string
  isAdded?: boolean
}
