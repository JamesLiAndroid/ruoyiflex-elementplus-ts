<template>
  <el-select
    v-model="selectedValue"
    :placeholder="placeholder"
    :clearable="clearable"
    :filterable="filterable"
    :disabled="disabled"
    :size="size"
    :multiple="multiple"
    style="width: 100%"
  >
    <el-option
      v-for="item in dictOptions"
      :key="item.value"
      :label="item.label"
      :value="item.value"
      :disabled="item.disabled"
    />
  </el-select>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';
import { getDicts } from '@/api/system/dict/data';
import { useDictStore } from '@/store/modules/dict';

/**
 * DictSelect 字典选择器组件
 *
 * 功能说明：
 * 1. 自动从字典API加载数据
 * 2. 使用Pinia store缓存字典数据，减少API调用
 * 3. 支持过滤禁用状态的字典项（status='0'）
 * 4. 支持v-model双向绑定
 * 5. 支持单选/多选模式
 *
 * 使用示例：
 * <DictSelect v-model="formData.pointType" dict-type="inspection_point_type" />
 * <DictSelect v-model="formData.status" dict-type="sys_normal_disable" :multiple="true" />
 */

interface Props {
  // v-model绑定值
  modelValue?: string | number | string[] | number[];
  // 字典类型（必填）
  dictType: string;
  // 占位符
  placeholder?: string;
  // 是否可清空
  clearable?: boolean;
  // 是否可搜索
  filterable?: boolean;
  // 是否禁用
  disabled?: boolean;
  // 尺寸
  size?: 'large' | 'default' | 'small';
  // 是否多选
  multiple?: boolean;
  // 是否过滤禁用的字典项（status='0'）
  filterDisabled?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  placeholder: '请选择',
  clearable: true,
  filterable: false,
  disabled: false,
  size: 'default',
  multiple: false,
  filterDisabled: true
});

const emit = defineEmits(['update:modelValue', 'change']);

const dictStore = useDictStore();
const dictOptions = ref<DictDataOption[]>([]);

// 双向绑定的计算属性
const selectedValue = computed({
  get: () => props.modelValue,
  set: (val) => {
    emit('update:modelValue', val);
    emit('change', val);
  }
});

/**
 * 加载字典数据
 * 优先从缓存读取，缓存不存在则调用API并存入缓存
 */
const loadDictData = async () => {
  if (!props.dictType) {
    console.warn('DictSelect: dictType is required');
    return;
  }

  // 1. 尝试从缓存读取
  const cached = dictStore.getDict(props.dictType);
  if (cached && cached.length > 0) {
    dictOptions.value = processDictOptions(cached);
    return;
  }

  // 2. 缓存不存在，调用API
  try {
    const { data } = await getDicts(props.dictType);

    // 3. 转换API返回的DictDataVO为DictDataOption格式
    const options: DictDataOption[] = data.map((item: any) => ({
      label: item.dictLabel,
      value: item.dictValue,
      elTagType: item.listClass,
      elTagClass: item.cssClass,
      disabled: item.status === '0' // status='0'表示停用
    }));

    // 4. 存入缓存
    dictStore.setDict(props.dictType, options);

    // 5. 处理并赋值
    dictOptions.value = processDictOptions(options);
  } catch (error) {
    console.error(`DictSelect: Failed to load dict [${props.dictType}]`, error);
    dictOptions.value = [];
  }
};

/**
 * 处理字典选项
 * 根据filterDisabled配置过滤禁用项
 */
const processDictOptions = (options: DictDataOption[]): DictDataOption[] => {
  if (props.filterDisabled) {
    return options.filter((item: any) => item.disabled !== true);
  }
  return options;
};

// 组件挂载时加载数据
onMounted(() => {
  loadDictData();
});

// 监听dictType变化，重新加载数据
watch(() => props.dictType, () => {
  loadDictData();
});
</script>

<style scoped>
/* 无需额外样式，使用Element Plus默认样式 */
</style>
