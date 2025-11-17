/**
 * 巡检路线表单数据
 * 用于新增和修改巡检路线
 */
export interface RouteForm {
  /**
   * 路线ID
   */
  routeId?: number;

  /**
   * 路线名称
   */
  routeName: string;

  /**
   * 所属部门ID
   */
  deptId: number;

  /**
   * 路线描述
   */
  description?: string;

  /**
   * 状态
   */
  status?: string;

  /**
   * 版本号（乐观锁）
   */
  version?: number;
}

/**
 * 巡检路线查询参数
 */
export interface RouteQuery {
  /**
   * 路线名称（模糊查询）
   */
  routeName?: string;

  /**
   * 部门ID
   */
  deptId?: number;

  /**
   * 状态
   */
  status?: string;
}

/**
 * 巡检路线列表项
 */
export interface RouteVO {
  /**
   * 路线ID
   */
  routeId: number;

  /**
   * 路线名称
   */
  routeName: string;

  /**
   * 所属部门ID
   */
  deptId: number;

  /**
   * 所属部门名称
   */
  deptName?: string;

  /**
   * 路线描述
   */
  description?: string;

  /**
   * 状态
   */
  status: string;

  /**
   * 创建时间
   */
  createTime: string;

  /**
   * 更新时间
   */
  updateTime: string;
}
