/**
 * 周期配置基类
 * 所有周期类型配置的父类
 */
export interface CycleConfigJson {
  /**
   * 周期类型
   * 取值：DAILY、WEEKLY、MONTHLY、YEARLY、AD_HOC
   */
  type: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY' | 'AD_HOC';
}

/**
 * 每日周期配置
 * 每日周期不需要额外配置
 */
export interface DailyCycleConfig extends CycleConfigJson {
  type: 'DAILY';
}

/**
 * 每周周期配置
 */
export interface WeeklyCycleConfig extends CycleConfigJson {
  type: 'WEEKLY';
  /**
   * 执行星期数组
   * 值范围1-7，1=周一，2=周二，...，7=周日
   * 示例：[1,3,5] 表示每周一、三、五执行
   */
  weekdays: number[];
}

/**
 * 每月周期配置
 */
export interface MonthlyCycleConfig extends CycleConfigJson {
  type: 'MONTHLY';
  /**
   * 执行日期数组
   * 值范围1-31，表示每月第几天
   * 示例：[1,15,31] 表示每月1日、15日、31日执行
   */
  days: number[];
  /**
   * 无效日期处理策略
   * SKIP：跳过无效日期（如2月31日不生成任务）
   * LAST_DAY：使用当月最后一天（如2月31日改为2月28/29日）
   */
  invalidDayStrategy: 'SKIP' | 'LAST_DAY';
}

/**
 * 每年周期配置
 */
export interface YearlyCycleConfig extends CycleConfigJson {
  type: 'YEARLY';
  /**
   * 执行月份和日期数组
   * 格式：MM-DD，如"01-01"表示1月1日
   * 示例：["01-01","06-01","10-01"] 表示每年1月1日、6月1日、10月1日执行
   */
  dates: string[];
  /**
   * 无效日期处理策略
   * SKIP：跳过无效日期（如非闰年的2月29日不生成任务）
   * LAST_DAY：使用当月最后一天（如非闰年2月29日改为2月28日）
   */
  invalidDayStrategy: 'SKIP' | 'LAST_DAY';
}

/**
 * 临时周期配置
 */
export interface AdHocCycleConfig extends CycleConfigJson {
  type: 'AD_HOC';
  /**
   * 执行日期数组
   * 格式：YYYY-MM-DD
   * 示例：["2025-11-05","2025-11-15"] 表示在2025年11月5日和15日执行
   */
  dates: string[];
}

/**
 * 周期配置联合类型
 */
export type CycleConfig = DailyCycleConfig | WeeklyCycleConfig | MonthlyCycleConfig | YearlyCycleConfig | AdHocCycleConfig;

/**
 * 巡检周期表单数据
 * 用于新增和修改巡检周期
 */
export interface CycleForm {
  /**
   * 巡检周期ID
   * 新增时不需要，修改时必须提供
   */
  cycleId?: number;

  /**
   * 周期名称
   * 必填字段，同一租户内唯一
   */
  cycleName: string;

  /**
   * 周期类型
   * 必填字段，数据字典值：DAILY、WEEKLY、MONTHLY、YEARLY、AD_HOC
   */
  cycleType: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY' | 'AD_HOC';

  /**
   * 生效日期
   * 必填字段，格式：YYYY-MM-DD
   */
  effectiveDate: string;

  /**
   * 失效日期
   * 可选字段，格式：YYYY-MM-DD，为空表示永久有效
   */
  expiryDate?: string;

  /**
   * 是否启用
   * 必填字段，0=禁用，1=启用
   */
  isEnabled: 0 | 1;

  /**
   * 备注
   * 可选字段
   */
  remark?: string;

  /**
   * 版本号（乐观锁）
   * 修改时必须提供，用于并发控制
   */
  version?: number;

  // === 周期类型特定配置字段 ===
  // 用于前端表单提交时的便利性，最终会序列化为config_json

  /**
   * 执行星期数组（WEEKLY类型使用）
   * 值范围1-7，1=周一，2=周二，...，7=周日
   */
  weekdays?: number[];

  /**
   * 执行日期数组（MONTHLY类型使用）
   * 值范围1-31
   */
  days?: number[];

  /**
   * 无效日期处理策略（MONTHLY、YEARLY类型使用）
   * SKIP或LAST_DAY
   */
  invalidDayStrategy?: 'SKIP' | 'LAST_DAY';

  /**
   * 执行日期数组（YEARLY、AD_HOC类型使用）
   * YEARLY类型格式：["01-01","06-01"]
   * AD_HOC类型格式：["2025-11-05","2025-11-15"]
   */
  dates?: string[];
}

/**
 * 巡检周期查询参数
 * 用于列表查询的条件筛选
 */
export interface CycleQuery {
  /**
   * 周期名称（模糊查询）
   */
  cycleName?: string;

  /**
   * 周期类型
   */
  cycleType?: string;

  /**
   * 部门ID
   */
  deptId?: number;

  /**
   * 是否启用
   */
  isEnabled?: number;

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
 * 巡检周期分页查询参数
 * 用于分页查询的条件筛选和分页信息
 */
export interface CyclePageQuery extends CycleQuery {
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
 * 巡检周期列表项
 * 用于列表展示的数据结构
 */
export interface CycleVO {
  /**
   * 巡检周期ID
   */
  cycleId: number;

  /**
   * 周期名称
   */
  cycleName: string;

  /**
   * 周期类型（数据字典值）
   */
  cycleType: string;

  /**
   * 周期类型标签（用于前端显示）
   * 通过数据字典转换得到，如："每日"、"每周"、"每月"
   */
  cycleTypeLabel?: string;

  /**
   * 周期配置JSON
   */
  configJson?: string;

  /**
   * 生效日期
   */
  effectiveDate?: string;

  /**
   * 失效日期
   */
  expiryDate?: string;

  /**
   * 是否启用
   * 0=禁用，1=启用
   */
  isEnabled: number;

  /**
   * 是否启用标签（用于前端显示）
   * "启用" 或 "禁用"
   */
  isEnabledLabel?: string;

  /**
   * 锁定计数器
   * 记录有多少个任务正在使用该周期配置
   */
  lockCount: number;

  /**
   * 版本号（乐观锁）
   */
  version: number;

  /**
   * 备注
   */
  remark?: string;

  /**
   * 租户ID
   */
  tenantId?: number;

  /**
   * 删除标记
   */
  isDeleted: number;

  // === 周期类型特定配置字段 ===
  // 反序列化后的配置数据

  /**
   * 执行星期数组（WEEKLY类型）
   */
  weekdays?: number[];

  /**
   * 执行日期数组（MONTHLY类型）
   */
  days?: number[];

  /**
   * 无效日期处理策略（MONTHLY、YEARLY类型）
   */
  invalidDayStrategy?: 'SKIP' | 'LAST_DAY';

  /**
   * 执行日期数组（YEARLY、AD_HOC类型）
   */
  dates?: string[];
}
