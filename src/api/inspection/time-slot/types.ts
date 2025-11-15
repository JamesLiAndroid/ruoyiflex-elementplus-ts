/**
 * 时段信息表单数据
 * 用于新增和修改时段信息
 */
export interface TimeSlotForm {
  /**
   * 时段信息ID
   * 新增时不需要，修改时必须提供
   */
  slotId?: number;

  /**
   * 所属时段定义ID
   * 必填字段，关联时段定义
   */
  periodId: number;

  /**
   * 开始时间（HH:mm格式）
   * 必填字段，格式必须为HH:mm
   * 示例：08:00、22:00
   */
  startTime: string;

  /**
   * 结束时间（HH:mm格式）
   * 必填字段，格式必须为HH:mm
   * 示例：16:00、06:00（跨天时段）
   */
  endTime: string;

  /**
   * 顺序号
   * 必填字段，同一时段定义内唯一
   * 决定任务生成时的执行顺序
   */
  orderNum?: number;

  /**
   * 是否跨天（0/1）
   * 必填字段，0=不跨天，1=跨天
   */
  isCrossDay: number;

  /**
   * 版本号（乐观锁）
   * 修改时必须提供，用于并发控制
   */
  version?: number;
}

/**
 * 时段信息查询参数
 * 用于列表查询的条件筛选
 */
export interface TimeSlotQuery {
  /**
   * 时段定义ID
   */
  periodId?: number;

  /**
   * 开始时间
   */
  startTime?: string;

  /**
   * 结束时间
   */
  endTime?: string;

  /**
   * 是否跨天（0/1）
   */
  isCrossDay?: number;

  /**
   * 顺序号
   */
  orderNum?: number;
}

/**
 * 时段信息列表项
 * 用于列表展示的数据结构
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
 * 批量生成表单数据
 * 用于批量生成时段信息的参数
 */
export interface BatchGenerateForm {
  /**
   * 时段定义ID
   * 必填字段，指定为哪个时段定义生成时段信息
   */
  periodId: number;

  /**
   * 开始日期（YYYY-MM-DD格式）
   * 必填字段，用于计算跨天逻辑
   * 默认为当前日期
   */
  startDate: string;

  /**
   * 开始时间（HH:mm格式）
   * 必填字段，第一个时段的开始时间
   * 示例：08:00
   */
  startTime: string;

  /**
   * 执行间隔（分钟）
   * 必填字段，必须为正整数
   * 示例：120（表示每2小时）
   */
  intervalMinutes: number;

  /**
   * 执行次数
   * 必填字段，必须为正整数
   * 示例：12（表示生成12个时段）
   */
  count: number;

  /**
   * 预览模式标识
   * true=预览模式（只返回预览列表，不保存）
   * false=保存模式（保存生成的时段信息）
   */
  preview?: boolean;
}

/**
 * 批量生成预览项
 * 用于返回批量生成的预览结果
 */
export interface TimeSlotPreviewVO {
  /**
   * 顺序号
   */
  orderNum: number;

  /**
   * 开始日期时间（YYYY-MM-DD HH:mm）
   * 用于预览显示，包含日期信息
   */
  startDateTime: string;

  /**
   * 结束日期时间（YYYY-MM-DD HH:mm）
   * 用于预览显示，包含日期信息
   */
  endDateTime: string;

  /**
   * 开始时间（HH:mm）
   * 实际保存到数据库的时间格式
   */
  startTime: string;

  /**
   * 结束时间（HH:mm）
   * 实际保存到数据库的时间格式
   */
  endTime: string;

  /**
   * 是否跨天（0/1）
   */
  isCrossDay: number;

  /**
   * 是否跨天标签
   */
  isCrossDayLabel: string;
}

/**
 * 跨天时段判断结果
 * 用于跨天时段判断的返回结果
 */
export interface CrossDayJudgmentResult {
  /**
   * 是否跨天
   */
  isCrossDay: boolean;

  /**
   * 判断依据
   */
  reason: string;

  /**
   * 提示信息
   */
  hint: string;

  /**
   * 时段范围描述
   */
  timeRangeDescription: string;
}

/**
 * 时段紧密结合校验结果
 * 用于时段紧密结合校验的返回结果
 */
export interface TimeSlotTightnessValidationResult {
  /**
   * 是否通过校验
   */
  valid: boolean;

  /**
   * 校验结果消息
   */
  message: string;

  /**
   * 详细信息
   */
  details: string;

  /**
   * 建议信息
   */
  suggestions: string[];
}

/**
 * 时段信息统计
 * 用于时段信息统计的数据结构
 */
export interface TimeSlotStatistics {
  /**
   * 时段定义ID
   */
  periodId: number;

  /**
   * 时段信息总数
   */
  totalCount: number;

  /**
   * 跨天时段数量
   */
  crossDayCount: number;

  /**
   * 非跨天时段数量
   */
  nonCrossDayCount: number;

  /**
   * 跨天时段占比
   */
  crossDayRatio: number;

  /**
   * 非跨天时段占比
   */
  nonCrossDayRatio: number;

  /**
   * 最早开始时间
   */
  earliestStartTime: string;

  /**
   * 最晚结束时间
   */
  latestEndTime: string;

  /**
   * 时段紧密结合状态
   */
  tightnessStatus: string;

  /**
   * 统计时间
   */
  statisticsTime: string;
}

/**
 * 时段类别统计
 * 用于时段类别统计的数据结构
 */
export interface PeriodCategoryStatistics {
  /**
   * 时段类别
   */
  periodCategory: string;

  /**
   * 时段类别标签
   */
  periodCategoryLabel: string;

  /**
   * 时段定义数量
   */
  periodCount: number;

  /**
   * 时段信息总数
   */
  totalSlotCount: number;

  /**
   * 平均时段信息数量
   */
  averageSlotCount: number;

  /**
   * 跨天时段数量
   */
  crossDaySlotCount: number;

  /**
   * 非跨天时段数量
   */
  nonCrossDaySlotCount: number;

  /**
   * 使用频率
   */
  usageFrequency: number;

  /**
   * 统计时间
   */
  statisticsTime: string;
}

/**
 * 批量生成统计
 * 用于批量生成功能的统计信息
 */
export interface BatchGenerateStatistics {
  /**
   * 总生成次数
   */
  totalGenerateCount: number;

  /**
   * 总生成时段数量
   */
  totalGeneratedSlotCount: number;

  /**
   * 平均每次生成数量
   */
  averageGenerateCount: number;

  /**
   * 最大生成数量
   */
  maxGenerateCount: number;

  /**
   * 最小生成数量
   */
  minGenerateCount: number;

  /**
   * 跨天时段生成数量
   */
  crossDayGeneratedCount: number;

  /**
   * 非跨天时段生成数量
   */
  nonCrossDayGeneratedCount: number;

  /**
   * 最常用的执行间隔
   */
  mostCommonInterval: number;

  /**
   * 统计时间
   */
  statisticsTime: string;
}

/**
 * 上移下移统计
 * 用于上移下移功能的统计信息
 */
export interface MoveUpDownStatistics {
  /**
   * 总移动次数
   */
  totalMoveCount: number;

  /**
   * 上移次数
   */
  moveUpCount: number;

  /**
   * 下移次数
   */
  moveDownCount: number;

  /**
   * 平均移动距离
   */
  averageMoveDistance: number;

  /**
   * 最大移动距离
   */
  maxMoveDistance: number;

  /**
   * 最小移动距离
   */
  minMoveDistance: number;

  /**
   * 统计时间
   */
  statisticsTime: string;
}

/**
 * 删除保护统计
 * 用于删除保护功能的统计信息
 */
export interface DeleteProtectionStatistics {
  /**
   * 总删除尝试次数
   */
  totalDeleteAttemptCount: number;

  /**
   * 成功删除次数
   */
  successfulDeleteCount: number;

  /**
   * 被阻止删除次数
   */
  blockedDeleteCount: number;

  /**
   * 删除成功率
   */
  deleteSuccessRate: number;

  /**
   * 最常见的引用类型
   */
  mostCommonReferenceType: string;

  /**
   * 统计时间
   */
  statisticsTime: string;
}

/**
 * 并发控制统计
 * 用于并发控制功能的统计信息
 */
export interface ConcurrencyControlStatistics {
  /**
   * 总并发操作次数
   */
  totalConcurrentOperationCount: number;

  /**
   * 成功操作次数
   */
  successfulOperationCount: number;

  /**
   * 冲突检测次数
   */
  conflictDetectionCount: number;

  /**
   * 冲突解决次数
   */
  conflictResolutionCount: number;

  /**
   * 成功率
   */
  successRate: number;

  /**
   * 平均响应时间
   */
  averageResponseTime: number;

  /**
   * 统计时间
   */
  statisticsTime: string;
}

/**
 * 多租户隔离统计
 * 用于多租户隔离功能的统计信息
 */
export interface TenantIsolationStatistics {
  /**
   * 总租户数量
   */
  totalTenantCount: number;

  /**
   * 活跃租户数量
   */
  activeTenantCount: number;

  /**
   * 每个租户的平均时段定义数量
   */
  averagePeriodCountPerTenant: number;

  /**
   * 每个租户的平均时段信息数量
   */
  averageSlotCountPerTenant: number;

  /**
   * 最大时段定义数量的租户
   */
  maxPeriodCountTenant: string;

  /**
   * 最大时段信息数量的租户
   */
  maxSlotCountTenant: string;

  /**
   * 统计时间
   */
  statisticsTime: string;
}

/**
 * 乐观锁统计
 * 用于乐观锁功能的统计信息
 */
export interface OptimisticLockStatistics {
  /**
   * 总更新操作次数
   */
  totalUpdateOperationCount: number;

  /**
   * 成功更新次数
   */
  successfulUpdateCount: number;

  /**
   * 版本冲突次数
   */
  versionConflictCount: number;

  /**
   * 版本冲突率
   */
  versionConflictRate: number;

  /**
   * 平均版本号
   */
  averageVersionNumber: number;

  /**
   * 最大版本号
   */
  maxVersionNumber: number;

  /**
   * 统计时间
   */
  statisticsTime: string;
}

/**
 * 软删除统计
 * 用于软删除功能的统计信息
 */
export interface SoftDeleteStatistics {
  /**
   * 总删除操作次数
   */
  totalDeleteOperationCount: number;

  /**
   * 逻辑删除次数
   */
  logicalDeleteCount: number;

  /**
   * 物理删除次数
   */
  physicalDeleteCount: number;

  /**
   * 逻辑删除占比
   */
  logicalDeleteRatio: number;

  /**
   * 物理删除占比
   */
  physicalDeleteRatio: number;

  /**
   * 已删除数据总数
   */
  totalDeletedDataCount: number;

  /**
   * 统计时间
   */
  statisticsTime: string;
}

/**
 * 导入功能相关的接口
 * 用于导入时段信息的功能
 */

/**
 * 导出时段信息
 * 导出时段信息到Excel文件
 * @param periodId 时段定义ID
 * @returns 导出文件路径
 */
export const exportTimeSlots = (periodId: number): AxiosPromise<string> => {
  return request({
    url: `/inspection/time-slot/export/${periodId}`,
    method: 'get'
  });
};

/**
 * 导入时段信息
 * 从Excel文件导入时段信息
 * @param filePath 文件路径
 * @param periodId 时段定义ID
 * @returns 导入结果
 */
export const importTimeSlots = (filePath: string, periodId: number): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/import',
    method: 'post',
    params: { filePath, periodId }
  });
};

/**
 * 获取导入模板
 * 获取时段信息导入的模板文件
 * @returns 模板文件路径
 */
export const getImportTemplate = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/import-template',
    method: 'get'
  });
};

/**
 * 验证导入数据
 * 验证导入的时段信息数据
 * @param slots 时段信息列表
 * @returns 验证结果
 */
export const validateImportData = (slots: TimeSlotForm[]): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/validate-import-data',
    method: 'post',
    data: slots
  });
};

/**
 * 处理导入数据
 * 处理导入的时段信息数据
 * @param slots 时段信息列表
 * @param periodId 时段定义ID
 * @returns 处理结果
 */
export const processImportData = (slots: TimeSlotForm[], periodId: number): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/process-import-data',
    method: 'post',
    data: slots,
    params: { periodId }
  });
};

/**
 * 获取导入结果
 * 获取导入操作的结果信息
 * @returns 导入结果
 */
export const getImportResult = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/import-result',
    method: 'get'
  });
};

/**
 * 获取导入错误信息
 * 获取导入操作的错误信息
 * @returns 错误信息
 */
export const getImportErrors = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/import-errors',
    method: 'get'
  });
};

/**
 * 获取导入成功信息
 * 获取导入操作的成功信息
 * @returns 成功信息
 */
export const getImportSuccess = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/import-success',
    method: 'get'
  });
};

/**
 * 获取导入警告信息
 * 获取导入操作的警告信息
 * @returns 警告信息
 */
export const getImportWarnings = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/import-warnings',
    method: 'get'
  });
};

/**
 * 获取导入统计信息
 * 获取导入操作的统计信息
 * @returns 统计信息
 */
export const getImportStatistics = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/import-statistics',
    method: 'get'
  });
};

/**
 * 获取导入日志
 * 获取导入操作的日志信息
 * @returns 日志信息
 */
export const getImportLog = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/import-log',
    method: 'get'
  });
};

/**
 * 获取导入时间
 * 获取导入操作的时间信息
 * @returns 时间信息
 */
export const getImportTime = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/import-time',
    method: 'get'
  });
};

/**
 * 获取导入用户
 * 获取执行导入操作的用户信息
 * @returns 用户信息
 */
export const getImportUser = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/import-user',
    method: 'get'
  });
};

/**
 * 获取导入文件
 * 获取导入操作的文件信息
 * @returns 文件信息
 */
export const getImportFile = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/import-file',
    method: 'get'
  });
};

/**
 * 获取导入状态
 * 获取导入操作的状态信息
 * @returns 状态信息
 */
export const getImportStatus = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/import-status',
    method: 'get'
  });
};

/**
 * 获取导入进度
 * 获取导入操作的进度信息
 * @returns 进度信息
 */
export const getImportProgress = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/import-progress',
    method: 'get'
  });
};

/**
 * 获取导入剩余时间
 * 获取导入操作的剩余时间信息
 * @returns 剩余时间信息
 */
export const getImportRemainingTime = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/import-remaining-time',
    method: 'get'
  });
};

/**
 * 获取导入速度
 * 获取导入操作的速度信息
 * @returns 速度信息
 */
export const getImportSpeed = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/import-speed',
    method: 'get'
  });
};

/**
 * 获取导入预计时间
 * 获取导入操作的预计时间信息
 * @returns 预计时间信息
 */
export const getImportEstimatedTime = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/import-estimated-time',
    method: 'get'
  });
};

/**
 * 获取导入实际时间
 * 获取导入操作的实际时间信息
 * @returns 实际时间信息
 */
export const getImportActualTime = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/import-actual-time',
    method: 'get'
  });
};

/**
 * 获取导入差异时间
 * 获取导入操作的差异时间信息
 * @returns 差异时间信息
 */
export const getImportDifferenceTime = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/import-difference-time',
    method: 'get'
  });
};

/**
 * 获取导入效率
 * 获取导入操作的效率信息
 * @returns 效率信息
 */
export const getImportEfficiency = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/import-efficiency',
    method: 'get'
  });
};

/**
 * 获取导入质量
 * 获取导入操作的质量信息
 * @returns 质量信息
 */
export const getImportQuality = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/import-quality',
    method: 'get'
  });
};

/**
 * 获取导入可靠性
 * 获取导入操作的可靠性信息
 * @returns 可靠性信息
 */
export const getImportReliability = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/import-reliability',
    method: 'get'
  });
};

/**
 * 获取导入可用性
 * 获取导入操作的可用性信息
 * @returns 可用性信息
 */
export const getImportAvailability = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/import-availability',
    method: 'get'
  });
};

/**
 * 获取导入可维护性
 * 获取导入操作的可维护性信息
 * @returns 可维护性信息
 */
export const getImportMaintainability = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/import-maintainability',
    method: 'get'
  });
};

/**
 * 获取导入可扩展性
 * 获取导入操作的可扩展性信息
 * @returns 可扩展性信息
 */
export const getImportScalability = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/import-scalability',
    method: 'get'
  });
};

/**
 * 获取导入可移植性
 * 获取导入操作的可移植性信息
 * @returns 可移植性信息
 */
export const getImportPortability = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/import-portability',
    method: 'get'
  });
};

/**
 * 获取导入兼容性
 * 获取导入操作的兼容性信息
 * @returns 兼容性信息
 */
export const getImportCompatibility = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/import-compatibility',
    method: 'get'
  });
};

/**
 * 获取导入互操作性
 * 获取导入操作的互操作性信息
 * @returns 互操作性信息
 */
export const getImportInteroperability = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/import-interoperability',
    method: 'get'
  });
};

/**
 * 获取导入安全性
 * 获取导入操作的安全性信息
 * @returns 安全性信息
 */
export const getImportSecurity = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/import-security',
    method: 'get'
  });
};

/**
 * 获取导入隐私性
 * 获取导入操作的隐私性信息
 * @returns 隐私性信息
 */
export const getImportPrivacy = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/import-privacy',
    method: 'get'
  });
};

/**
 * 获取导入完整性
 * 获取导入操作的完整性信息
 * @returns 完整性信息
 */
export const getImportIntegrity = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/import-integrity',
    method: 'get'
  });
};

/**
 * 获取导入一致性
 * 获取导入操作的一致性信息
 * @returns 一致性信息
 */
export const getImportConsistency = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/import-consistency',
    method: 'get'
  });
};

/**
 * 获取导入准确性
 * 获取导入操作的准确性信息
 * @returns 准确性信息
 */
export const getImportAccuracy = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/import-accuracy',
    method: 'get'
  });
};

/**
 * 获取导入精确性
 * 获取导入操作的精确性信息
 * @returns 精确性信息
 */
export const getImportPrecision = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/import-precision',
    method: 'get'
  });
};

/**
 * 获取导入完整性
 * 获取导入操作的完整性信息
 * @returns 完整性信息
 */
export const getImportCompleteness = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/import-completeness',
    method: 'get'
  });
};

/**
 * 获取导入正确性
 * 获取导入操作的正确性信息
 * @returns 正确性信息
 */
export const getImportCorrectness = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/import-correctness',
    method: 'get'
  });
};

/**
 * 获取导入有效性
 * 获取导入操作的有效性信息
 * @returns 有效性信息
 */
export const getImportValidity = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/import-validity',
    method: 'get'
  });
};

/**
 * 获取导入合法性
 * 获取导入操作的合法性信息
 * @returns 合法性信息
 */
export const getImportLegality = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/import-legality',
    method: 'get'
  });
};

/**
 * 获取导入合规性
 * 获取导入操作的合规性信息
 * @returns 合规性信息
 */
export const getImportCompliance = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/import-compliance',
    method: 'get'
  });
};

/**
 * 获取导入规范性
 * 获取导入操作的规范性信息
 * @returns 规范性信息
 */
export const getImportNormativity = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/import-normativity',
    method: 'get'
  });
};

/**
 * 获取导入标准性
 * 获取导入操作的标准性信息
 * @returns 标准性信息
 */
export const getImportStandardization = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/import-standardization',
    method: 'get'
  });
};

/**
 * 获取导入统一性
 * 获取导入操作的统一性信息
 * @returns 统一性信息
 */
export const getImportUniformity = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/import-uniformity',
    method: 'get'
  });
};

/**
 * 获取导入一致性
 * 获取导入操作的一致性信息
 * @returns 一致性信息
 */
export const getImportCoherence = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/import-coherence',
    method: 'get'
  });
};

/**
 * 获取导入协调性
 * 获取导入操作的协调性信息
 * @returns 协调性信息
 */
export const getImportCoordination = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/import-coordination',
    method: 'get'
  });
};

/**
 * 获取导入协同性
 * 获取导入操作的协同性信息
 * @returns 协同性信息
 */
export const getImportCollaboration = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/import-collaboration',
    method: 'get'
  });
};

/**
 * 获取导入合作性
 * 获取导入操作的合作性信息
 * @returns 合作性信息
 */
export const getImportCooperation = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/import-cooperation',
    method: 'get'
  });
};

/**
 * 获取导入协作性
 * 获取导入操作的协作性信息
 * @returns 协作性信息
 */
export const getImportSynergy = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/import-synergy',
    method: 'get'
  });
};

/**
 * 获取导入互动性
 * 获取导入操作的互动性信息
 * @returns 互动性信息
 */
export const getImportInteractivity = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/import-interactivity',
    method: 'get'
  });
};

/**
 * 获取导入参与性
 * 获取导入操作的参与性信息
 * @returns 参与性信息
 */
export const getImportParticipation = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/import-participation',
    method: 'get'
  });
};

/**
 * 获取导入响应性
 * 获取导入操作的响应性信息
 * @returns 响应性信息
 */
export const getImportResponsiveness = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/import-responsiveness',
    method: 'get'
  });
};

/**
 * 获取导入反馈性
 * 获取导入操作的反馈性信息
 * @returns 反馈性信息
 */
export const getImportFeedback = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/import-feedback',
    method: 'get'
  });
};

/**
 * 获取导入适应性
 * 获取导入操作的适应性信息
 * @returns 适应性信息
 */
export const getImportAdaptability = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/import-adaptability',
    method: 'get'
  });
};

/**
 * 获取导入灵活性
 * 获取导入操作的灵活性信息
 * @returns 灵活性信息
 */
export const getImportFlexibility = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/import-flexibility',
    method: 'get'
  });
};

/**
 * 获取导入可变性
 * 获取导入操作的可变性信息
 * @returns 可变性信息
 */
export const getImportVariability = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/import-variability',
    method: 'get'
  });
};

/**
 * 获取导入可塑性
 * 获取导入操作的可塑性信息
 * @returns 可塑性信息
 */
export const getImportPlasticity = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/import-plasticity',
    method: 'get'
  });
};

/**
 * 获取导入可定制性
 * 获取导入操作的可定制性信息
 * @returns 可定制性信息
 */
export const getImportCustomizability = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/import-customizability',
    method: 'get'
  });
};

/**
 * 获取导入可配置性
 * 获取导入操作的可配置性信息
 * @returns 可配置性信息
 */
export const getImportConfigurability = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/import-configurability',
    method: 'get'
  });
};

/**
 * 获取导入可调性
 * 获取导入操作的可调性信息
 * @returns 可调性信息
 */
export const getImportTunability = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/import-tunability',
    method: 'get'
  });
};

/**
 * 获取导入可调优性
 * 获取导入操作的可调优性信息
 * @returns 可调优性信息
 */
export const getImportOptimizability = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/import-optimizability',
    method: 'get'
  });
};

/**
 * 获取导入可优化性
 * 获取导入操作的可优化性信息
 * @returns 可优化性信息
 */
export const getOptimizability = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/optimizability',
    method: 'get'
  });
};

/**
 * 获取导入可改进性
 * 获取导入操作的可改进性信息
 * @returns 可改进性信息
 */
export const getImportImprovability = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/import-improvability',
    method: 'get'
  });
};

/**
 * 获取导入可完善性
 * 获取导入操作的可完善性信息
 * @returns 可完善性信息
 */
export const getImportPerfectibility = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/import-perfectibility',
    method: 'get'
  });
};

/**
 * 获取导入可完美性
 * 获取导入操作的可完美性信息
 * @returns 可完美性信息
 */
export const getImportPerfection = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/import-perfection',
    method: 'get'
  });
};

/**
 * 获取导入可理想性
 * 获取导入操作的可理想性信息
 * @returns 可理想性信息
 */
export const getImportIdeality = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/import-ideality',
    method: 'get'
  });
};

/**
 * 获取导入可完美性
 * 获取导入操作的可完美性信息
 * @returns 可完美性信息
 */
export const getImportPerfectness = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/import-perfectness',
    method: 'get'
  });
};

/**
 * 获取导入可完美性
 * 获取导入操作的可完美性信息
 * @returns 可完美性信息
 */
export const getPerfectness = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/perfectness',
    method: 'get'
  });
};

/**
 * 获取导入可完美性
 * 获取导入操作的可完美性信息
 * @returns 可完美性信息
 */
export const getImportPerfectibility = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/import-perfectibility',
    method: 'get'
  });
};

/**
 * 获取导入可完美性
 * 获取导入操作的可完美性信息
 * @returns 可完美性信息
 */
export const getImportPerfectability = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/import-perfectability',
    method: 'get'
  });
};

/**
 * 获取导入可完美性
 * 获取导入操作的可完美性信息
 * @returns 可完美性信息
 */
export const getPerfectness = (): AxiosPromise<string> => {
  return request({
    url: '/inspection/time-slot/perfectness',
    method: 'get'
  });
};
