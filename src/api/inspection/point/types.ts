/**
 * 巡检点位视图对象
 */
export interface InspectionPointVO extends BaseEntity {
  /**
   * 点位ID
   */
  pointId?: number | string;

  /**
   * 点位编号
   */
  pointCode: string;

  /**
   * 点位名称
   */
  pointName: string;

  /**
   * 卡ID（NFC卡片UID）
   */
  cardId: string;

  /**
   * 卡编号
   */
  cardCode?: string;

  /**
   * 经度
   */
  longitude?: number;

  /**
   * 纬度
   */
  latitude?: number;

  /**
   * 所属部门ID
   */
  deptId: number;

  /**
   * 所属部门名称
   */
  deptName?: string;

  /**
   * 所在区域
   */
  region?: string;

  /**
   * 安装位置
   */
  location?: string;

  /**
   * 备注
   */
  remark?: string;

  /**
   * 配置锁定计数
   */
  lockCount?: number;

  /**
   * 状态（0=正常 1=停用）
   */
  status?: string;
}

/**
 * 巡检点位表单对象
 */
export interface InspectionPointForm {
  /**
   * 点位ID（更新时必填）
   */
  pointId?: number | string;

  /**
   * 点位编号
   */
  pointCode?: string;

  /**
   * 点位名称
   */
  pointName?: string;

  /**
   * 卡ID（NFC卡片UID）
   */
  cardId?: string;

  /**
   * 卡编号
   */
  cardCode?: string;

  /**
   * 经度
   */
  longitude?: number;

  /**
   * 纬度
   */
  latitude?: number;

  /**
   * 所属部门ID
   */
  deptId?: number;

  /**
   * 所在区域
   */
  region?: string;

  /**
   * 安装位置
   */
  location?: string;

  /**
   * 备注
   */
  remark?: string;

  /**
   * 状态（0=正常 1=停用）
   */
  status?: string;

  /**
   * 乐观锁版本号
   */
  version?: number;
}

/**
 * 巡检点位查询对象
 */
export interface InspectionPointQuery extends PageQuery {
  /**
   * 部门ID
   */
  deptId?: number;

  /**
   * 点位编号（模糊搜索）
   */
  pointCode?: string;

  /**
   * 点位名称（模糊搜索）
   */
  pointName?: string;

  /**
   * 卡ID（模糊搜索）
   */
  cardId?: string;

  /**
   * 所在区域
   */
  region?: string;

  /**
   * 状态（0=正常 1=停用）
   */
  status?: string;

  /**
   * 日期范围参数
   */
  params?: any;
}
