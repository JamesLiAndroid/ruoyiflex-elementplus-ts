/**
 * 时段定义表单数据
 * 用于新增和修改时段定义
 */
export interface TimePeriodForm {
  /**
   * 时段定义ID
   * 新增时不需要，修改时必须提供
   */
  periodId?: number;

  /**
   * 时段名称
   * 必填字段，长度限制50字符
   * 示例：早中晚三班、24小时值班、白夜班
   */
  periodName: string;

  /**
   * 时段类别
   * 必填字段，数据字典值
   * 示例：THREE_SHIFT、TWO_SHIFT、FULL_DAY、SINGLE_SHIFT
   */
  periodCategory: string;

  /**
   * 备注
   * 可选字段，长度限制500字符
   * 用于补充说明时段定义的用途或特点
   */
  remark?: string;

  /**
   * 版本号（乐观锁）
   * 修改时必须提供，用于并发控制
   */
  version?: number;
}

/**
 * 时段定义查询参数
 * 用于列表查询的条件筛选
 */
export interface TimePeriodQuery {
  /**
   * 时段名称（模糊查询）
   */
  periodName?: string;

  /**
   * 时段类别
   */
  periodCategory?: string;

  /**
   * 创建时间范围 - 开始时间
   * 格式：yyyy-MM-dd
   */
  createTimeBegin?: string;

  /**
   * 创建时间范围 - 结束时间
   * 格式：yyyy-MM-dd
   */
  createTimeEnd?: string;
}

/**
 * 时段定义分页查询参数
 * 用于分页查询的条件筛选和分页信息
 */
export interface TimePeriodPageQuery extends TimePeriodQuery {
  /**
   * 页码
   * 从1开始
   */
  pageNum: number;

  /**
   * 每页条数
   */
  pageSize: number;
}

/**
 * 时段定义列表项
 * 用于列表展示的数据结构
 */
export interface TimePeriodVO {
  /**
   * 时段定义ID
   */
  periodId: number;

  /**
   * 时段名称
   */
  periodName: string;

  /**
   * 时段类别（数据字典值）
   * 示例：THREE_SHIFT、TWO_SHIFT、FULL_DAY、SINGLE_SHIFT
   */
  periodCategory: string;

  /**
   * 时段类别标签（用于前端显示）
   * 通过数据字典转换得到，如："三班倒"、"两班倒"
   */
  periodCategoryLabel: string;

  /**
   * 时段信息数量
   * 统计当前时段定义下的时段信息数量
   */
  slotCount: number;

  /**
   * 备注
   */
  remark?: string;

  /**
   * 版本号（乐观锁）
   */
  version: number;

  /**
   * 创建时间
   * 格式：yyyy-MM-dd HH:mm:ss
   */
  createTime: string;

  /**
   * 更新时间
   * 格式：yyyy-MM-dd HH:mm:ss
   */
  updateTime: string;

  /**
   * 时段信息列表
   * 当前时段定义下的所有时段信息（按需加载）
   */
  slots?: TimeSlotVO[];
}

/**
 * 时段信息视图对象
 * 嵌套在时段定义中的时段信息
 */
export interface TimeSlotVO {
  /**
   * 时段信息ID
   */
  slotId: number;

  /**
   * 所属时段定义ID
   */
  periodId: number;

  /**
   * 开始时间（HH:mm格式）
   */
  startTime: string;

  /**
   * 结束时间（HH:mm格式）
   */
  endTime: string;

  /**
   * 顺序号
   * 同一时段定义内唯一，决定任务生成时的执行顺序
   */
  orderNum: number;

  /**
   * 是否跨天（0/1）
   * 0=不跨天，1=跨天
   */
  isCrossDay: number;

  /**
   * 是否跨天标签（用于前端显示）
   * 0=不跨天，显示"否"
   * 1=跨天，显示"是"（红色高亮）
   */
  isCrossDayLabel: string;

  /**
   * 版本号（乐观锁）
   */
  version: number;

  /**
   * 创建时间
   * 格式：yyyy-MM-dd HH:mm:ss
   */
  createTime: string;

  /**
   * 更新时间
   * 格式：yyyy-MM-dd HH:mm:ss
   */
  updateTime: string;
}

/**
 * 数据字典项
 * 用于下拉选择框的数据结构
 */
export interface SysDictData {
  /**
   * 字典编码
   */
  dictCode: number;

  /**
   * 字典排序
   */
  dictSort: number;

  /**
   * 字典标签
   */
  dictLabel: string;

  /**
   * 字典键值
   */
  dictValue: string;

  /**
   * 字典类型
   */
  dictType: string;

  /**
   * 状态（0正常 1停用）
   */
  status: string;

  /**
   * 创建时间
   */
  createTime: string;

  /**
   * 备注
   */
  remark?: string;
}

/**
 * 分页响应数据
 * 统一的分页响应格式
 */
export interface TableDataInfo<T> {
  /**
   * 总记录数
   */
  total: number;

  /**
   * 列表数据
   */
  rows: T[];
}

/**
 * 通用响应数据
 * 统一的响应格式
 */
export interface R<T> {
  /**
   * 响应代码
   */
  code: number;

  /**
   * 响应消息
   */
  msg: string;

  /**
   * 响应数据
   */
  data: T;
}

/**
 * 时段类别枚举
 * 定义支持的时段类别
 */
export enum TimePeriodCategory {
  /**
   * 三班倒
   */
  THREE_SHIFT = 'THREE_SHIFT',

  /**
   * 两班倒
   */
  TWO_SHIFT = 'TWO_SHIFT',

  /**
   * 24小时
   */
  FULL_DAY = 'FULL_DAY',

  /**
   * 单班
   */
  SINGLE_SHIFT = 'SINGLE_SHIFT'
}

/**
 * 时段类别标签映射
 * 时段类别值到显示标签的映射
 */
export const TimePeriodCategoryLabels: Record<string, string> = {
  [TimePeriodCategory.THREE_SHIFT]: '三班倒',
  [TimePeriodCategory.TWO_SHIFT]: '两班倒',
  [TimePeriodCategory.FULL_DAY]: '24小时',
  [TimePeriodCategory.SINGLE_SHIFT]: '单班'
};

/**
 * 时段类别建议时段数映射
 * 时段类别到建议时段数量的映射
 */
export const TimePeriodCategorySuggestedCounts: Record<string, number> = {
  [TimePeriodCategory.THREE_SHIFT]: 3,
  [TimePeriodCategory.TWO_SHIFT]: 2,
  [TimePeriodCategory.FULL_DAY]: 12,
  [TimePeriodCategory.SINGLE_SHIFT]: 1
};

/**
 * 时段类别描述映射
 * 时段类别到描述信息的映射
 */
export const TimePeriodCategoryDescriptions: Record<string, string> = {
  [TimePeriodCategory.THREE_SHIFT]: '适用于早中晚三班倒的企业，建议配置3个时段（早班、中班、晚班）',
  [TimePeriodCategory.TWO_SHIFT]: '适用于白夜班的企业，建议配置2个时段（白班、夜班）',
  [TimePeriodCategory.FULL_DAY]: '适用于24小时连续作业的企业，建议配置12或24个时段',
  [TimePeriodCategory.SINGLE_SHIFT]: '适用于单班制的企业，建议配置1个时段'
};
