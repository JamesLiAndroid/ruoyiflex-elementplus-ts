# DictSelect 字典选择器组件

## 概述

DictSelect 是一个基于 Element Plus `el-select` 封装的字典选择器组件，用于在表单中选择字典数据。

## 功能特性

- ✅ 自动从字典API加载数据
- ✅ 使用Pinia store缓存字典数据，减少API调用
- ✅ 支持过滤禁用状态的字典项（status='0'）
- ✅ 支持v-model双向绑定
- ✅ 支持单选/多选模式
- ✅ 支持搜索过滤
- ✅ 支持清空选择

## 基本用法

### 单选模式

```vue
<template>
  <el-form :model="form">
    <el-form-item label="巡检点类型">
      <DictSelect v-model="form.pointType" dict-type="inspection_point_type" />
    </el-form-item>
  </el-form>
</template>

<script setup lang="ts">
import { reactive } from 'vue';
import DictSelect from '@/components/DictSelect/index.vue';

const form = reactive({
  pointType: ''
});
</script>
```

### 多选模式

```vue
<template>
  <DictSelect
    v-model="form.permissions"
    dict-type="sys_permissions"
    :multiple="true"
    placeholder="请选择权限"
  />
</template>

<script setup lang="ts">
import { reactive } from 'vue';
import DictSelect from '@/components/DictSelect/index.vue';

const form = reactive({
  permissions: []
});
</script>
```

### 支持搜索

```vue
<DictSelect
  v-model="form.status"
  dict-type="sys_normal_disable"
  :filterable="true"
  placeholder="请选择状态"
/>
```

## Props 参数

| 参数 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| modelValue | v-model绑定值 | `string \| number \| string[] \| number[]` | `''` |
| dictType | 字典类型（必填） | `string` | - |
| placeholder | 占位符 | `string` | `'请选择'` |
| clearable | 是否可清空 | `boolean` | `true` |
| filterable | 是否可搜索 | `boolean` | `false` |
| disabled | 是否禁用 | `boolean` | `false` |
| size | 尺寸 | `'large' \| 'default' \| 'small'` | `'default'` |
| multiple | 是否多选 | `boolean` | `false` |
| filterDisabled | 是否过滤禁用的字典项 | `boolean` | `true` |

## Events 事件

| 事件名 | 说明 | 回调参数 |
|--------|------|----------|
| update:modelValue | 值改变时触发 | `(value: string \| number \| string[] \| number[])` |
| change | 值改变时触发 | `(value: string \| number \| string[] \| number[])` |

## 缓存机制

DictSelect 组件使用两层缓存机制：

### 1. 前端缓存（Pinia Store）

- 位置：`src/store/modules/dict.ts`
- 机制：首次加载字典数据后存入Pinia store
- 生命周期：随页面刷新清空

### 2. 后端缓存（Redis）

- 位置：`SysDictDataServiceImpl.java:138` - `@Cacheable`注解
- 缓存键：`CacheNames.SYS_DICT` + `dictType`
- 当前配置：**永久缓存**（不过期）

#### 启用1小时TTL（推荐）

根据Story 1.7要求，字典数据应在Redis中缓存1小时。启用方法：

1. 打开文件：`ruoyi-flex/ruoyi-common/ruoyi-common-core/src/main/java/com/ruoyi/common/core/constant/CacheNames.java`

2. 找到第28-38行的`SYS_DICT`定义

3. 修改为：

```java
/**
 * 数据字典
 *
 * Story 1.7 要求：字典数据应在Redis中缓存1小时（TTL=1h）
 *
 * 启用Redis缓存（1小时TTL）：取消下一行注释，并注释掉当前使用的定义
 */
String SYS_DICT = "sys_dict#1h";  // ← 修改这一行

// 当前使用：永久缓存（不过期）
// String SYS_DICT = "sys_dict";  // ← 注释掉这一行
```

4. 重启后端服务

#### TTL格式说明

格式：`cacheNames#ttl#maxIdleTime#maxSize`

示例：
- `sys_dict#1h` - 1小时后过期
- `sys_dict#30m` - 30分钟后过期
- `sys_dict#60s` - 60秒后过期
- `sys_dict#1h#30m` - 1小时后过期，空闲30分钟清理
- `sys_dict#1h#0#1000` - 1小时后过期，最大1000条

## 字典数据结构

### API返回格式（DictDataVO）

```typescript
interface DictDataVO {
  dictCode: string;      // 字典编码
  dictLabel: string;     // 字典标签（显示文本）
  dictValue: string;     // 字典值（实际值）
  cssClass: string;      // CSS样式类
  listClass: ElTagType;  // Element Plus Tag类型
  dictSort: number;      // 排序
  status: string;        // 状态（0=停用，1=启用）
  remark: string;        // 备注
}
```

### 组件内部格式（DictDataOption）

```typescript
interface DictDataOption {
  label: string;         // 显示文本
  value: string;         // 实际值
  elTagType?: ElTagType; // Tag类型
  elTagClass?: string;   // CSS样式类
  disabled?: boolean;    // 是否禁用（status='0'时为true）
}
```

## 常见问题

### 1. 字典数据不显示

**原因**：字典类型不存在或API调用失败

**解决**：
1. 检查`dictType`参数是否正确
2. 查看浏览器控制台是否有API错误
3. 确认后端字典数据已配置

### 2. 选择后值没有变化

**原因**：未使用v-model绑定

**解决**：
```vue
<!-- ❌ 错误 -->
<DictSelect :value="form.type" dict-type="inspection_type" />

<!-- ✅ 正确 -->
<DictSelect v-model="form.type" dict-type="inspection_type" />
```

### 3. 停用的字典项仍然显示

**原因**：`filterDisabled`设置为false

**解决**：
```vue
<!-- 过滤停用项（默认） -->
<DictSelect v-model="form.type" dict-type="inspection_type" />

<!-- 显示所有项（包括停用） -->
<DictSelect v-model="form.type" dict-type="inspection_type" :filter-disabled="false" />
```

### 4. 缓存数据不刷新

**原因**：字典数据已更新，但缓存未清除

**解决**：
1. **前端清除**：刷新页面（Pinia缓存会清空）
2. **后端清除**：调用API `/system/dict/type/refreshCache` 清除Redis缓存
3. **自动清除**：新增/修改/删除字典数据时会自动清除缓存（`@CacheEvict`注解）

## 完整示例

```vue
<template>
  <el-dialog v-model="dialogVisible" title="新增巡检点">
    <el-form :model="form" :rules="rules" ref="formRef" label-width="120px">
      <el-form-item label="点位名称" prop="pointName">
        <el-input v-model="form.pointName" placeholder="请输入点位名称" />
      </el-form-item>

      <el-form-item label="点位类型" prop="pointType">
        <DictSelect
          v-model="form.pointType"
          dict-type="inspection_point_type"
          placeholder="请选择点位类型"
        />
      </el-form-item>

      <el-form-item label="巡检周期" prop="inspectionCycle">
        <DictSelect
          v-model="form.inspectionCycle"
          dict-type="inspection_cycle"
          :filterable="true"
        />
      </el-form-item>

      <el-form-item label="状态" prop="status">
        <DictSelect
          v-model="form.status"
          dict-type="sys_normal_disable"
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="dialogVisible = false">取消</el-button>
      <el-button type="primary" @click="submitForm">确定</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue';
import DictSelect from '@/components/DictSelect/index.vue';
import type { FormInstance, FormRules } from 'element-plus';

const dialogVisible = ref(false);
const formRef = ref<FormInstance>();

const form = reactive({
  pointName: '',
  pointType: '',
  inspectionCycle: '',
  status: '1'
});

const rules = reactive<FormRules>({
  pointName: [{ required: true, message: '请输入点位名称', trigger: 'blur' }],
  pointType: [{ required: true, message: '请选择点位类型', trigger: 'change' }],
  inspectionCycle: [{ required: true, message: '请选择巡检周期', trigger: 'change' }]
});

const submitForm = async () => {
  if (!formRef.value) return;
  await formRef.value.validate((valid) => {
    if (valid) {
      console.log('提交表单', form);
      // 调用API保存数据
    }
  });
};
</script>
```

## 维护说明

### 添加新字典类型

1. **后端**：在数据库`sys_dict_type`和`sys_dict_data`表中添加新字典数据
2. **前端**：无需修改代码，直接使用新的`dict-type`值即可

### 修改字典数据

1. 通过字典管理页面（`/system/dict`）修改
2. 修改后会自动清除Redis缓存（`@CacheEvict`）
3. 前端刷新页面后会加载最新数据

## 相关文件

- 组件源码：`src/components/DictSelect/index.vue`
- 字典Store：`src/store/modules/dict.ts`
- 字典API：`src/api/system/dict/data/index.ts`
- 后端Service：`ruoyi-flex/ruoyi-system/src/main/java/com/ruoyi/system/service/impl/SysDictDataServiceImpl.java`
- 缓存配置：`ruoyi-flex/ruoyi-common/ruoyi-common-core/src/main/java/com/ruoyi/common/core/constant/CacheNames.java`
