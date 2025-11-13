/**
 * 巡查项目类型
 */
export type ItemType = 'status' | 'numeric' | 'text';

/**
 * 状态型可选项
 */
export interface ItemOption {
  /**
   * 选项名称
   */
  name: string;
  /**
   * 顺序号
   */
  order: number;
}

/**
 * 巡查项目视图对象
 */
export interface InspectionItemVO {
  /**
   * 项目ID
   */
  itemId?: number;

  /**
   * 关联巡检点ID
   */
  pointId: number;

  /**
   * 项目名称
   */
  itemName: string;

  /**
   * 项目类型（status=状态型，numeric=数值型，text=文本型）
   */
  itemType: ItemType;

  /**
   * 项目类型标签（中文显示）
   */
  itemTypeLabel?: string;

  /**
   * 顺序号
   */
  orderNum: number;

  /**
   * 默认值
   */
  defaultValue?: string;

  /**
   * 可选项列表（状态型使用）
   */
  options?: ItemOption[];

  /**
   * 最小值（数值型使用）
   */
  minValue?: number;

  /**
   * 最大值（数值型使用）
   */
  maxValue?: number;

  /**
   * 单位（数值型使用）
   */
  unit?: string;

  /**
   * 小数位数（数值型使用，0-4）
   */
  decimalPlaces?: number;

  /**
   * 操作描述
   */
  description?: string;

  /**
   * 配置详情显示
   */
  configDisplay?: string;

  /**
   * 乐观锁版本号
   */
  version?: number;

  /**
   * 创建时间
   */
  createTime?: string;

  /**
   * 更新时间
   */
  updateTime?: string;
}

/**
 * 巡查项目表单对象
 */
export interface InspectionItemForm {
  /**
   * 项目ID（更新时必填）
   */
  itemId?: number;

  /**
   * 关联巡检点ID
   */
  pointId: number;

  /**
   * 项目名称
   */
  itemName: string;

  /**
   * 项目类型
   */
  itemType: ItemType;

  /**
   * 顺序号（可选，不填则自动生成）
   */
  orderNum?: number;

  /**
   * 默认值
   */
  defaultValue?: string;

  /**
   * 可选项列表（状态型使用）
   */
  options?: ItemOption[];

  /**
   * 最小值（数值型使用）
   */
  minValue?: number;

  /**
   * 最大值（数值型使用）
   */
  maxValue?: number;

  /**
   * 单位（数值型使用）
   */
  unit?: string;

  /**
   * 小数位数（数值型使用，0-4）
   */
  decimalPlaces?: number;

  /**
   * 操作描述
   */
  description?: string;

  /**
   * 乐观锁版本号
   */
  version?: number;
}
