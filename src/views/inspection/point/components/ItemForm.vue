<template>
  <el-dialog
    :title="formTitle"
    v-model="dialogVisible"
    width="800px"
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-width="120px"
    >
      <el-form-item label="项目名称" prop="itemName">
        <el-input
          v-model="form.itemName"
          placeholder="请输入项目名称"
          maxlength="100"
          show-word-limit
        />
      </el-form-item>

      <el-form-item label="项目类型" prop="itemType">
        <el-select
          v-model="form.itemType"
          placeholder="请选择项目类型"
          @change="handleTypeChange"
          :disabled="isEdit"
        >
          <el-option label="状态型" value="status" />
          <el-option label="数值型" value="numeric" />
          <el-option label="文本型" value="text" />
        </el-select>
      </el-form-item>

      <el-form-item label="顺序号" prop="orderNum">
        <el-input-number
          v-model="form.orderNum"
          :min="1"
          :max="999"
          placeholder="不填则自动生成"
        />
      </el-form-item>

      <!-- 状态型配置 -->
      <template v-if="form.itemType === 'status'">
        <el-form-item label="可选项配置" required>
          <div style="width: 100%">
            <el-button
              type="primary"
              plain
              size="small"
              icon="Plus"
              @click="addOption"
              class="mb-2"
            >
              添加选项
            </el-button>
            <el-table :data="form.options" border size="small">
              <el-table-column label="顺序" prop="order" width="100">
                <template #default="{ row }">
                  <el-input-number
                    v-model="row.order"
                    :min="1"
                    size="small"
                    controls-position="right"
                  />
                </template>
              </el-table-column>
              <el-table-column label="选项名称" prop="name">
                <template #default="{ row }">
                  <el-input
                    v-model="row.name"
                    placeholder="请输入选项名称"
                    maxlength="20"
                    show-word-limit
                  />
                </template>
              </el-table-column>
              <el-table-column label="操作" width="100" align="center">
                <template #default="{ $index }">
                  <el-button
                    link
                    type="danger"
                    icon="Delete"
                    @click="removeOption($index)"
                  >
                    删除
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-form-item>
      </template>

      <!-- 数值型配置 -->
      <template v-if="form.itemType === 'numeric'">
        <el-form-item label="数值范围">
          <el-row :gutter="10">
            <el-col :span="8">
              <el-input-number
                v-model="form.minValue"
                placeholder="最小值"
                controls-position="right"
                style="width: 100%"
              />
            </el-col>
            <el-col :span="8">
              <el-input-number
                v-model="form.maxValue"
                placeholder="最大值"
                controls-position="right"
                style="width: 100%"
              />
            </el-col>
            <el-col :span="8">
              <el-input
                v-model="form.unit"
                placeholder="单位"
                maxlength="20"
              />
            </el-col>
          </el-row>
        </el-form-item>

        <el-form-item label="小数位数">
          <el-select
            v-model="form.decimalPlaces"
            placeholder="请选择小数位数"
          >
            <el-option label="0位" :value="0" />
            <el-option label="1位" :value="1" />
            <el-option label="2位" :value="2" />
            <el-option label="3位" :value="3" />
            <el-option label="4位" :value="4" />
          </el-select>
        </el-form-item>
      </template>

      <!-- 默认值 -->
      <el-form-item label="默认值" prop="defaultValue">
        <el-input
          v-if="form.itemType === 'text'"
          v-model="form.defaultValue"
          type="textarea"
          :rows="3"
          maxlength="500"
          show-word-limit
          placeholder="请输入默认值"
        />
        <el-input-number
          v-else-if="form.itemType === 'numeric'"
          v-model="form.defaultValue"
          controls-position="right"
          placeholder="请输入默认值"
          style="width: 100%"
        />
        <el-select
          v-else-if="form.itemType === 'status'"
          v-model="form.defaultValue"
          placeholder="请选择默认值"
          clearable
        >
          <el-option
            v-for="opt in form.options"
            :key="opt.order"
            :label="opt.name"
            :value="opt.name"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="操作描述" prop="description">
        <el-input
          v-model="form.description"
          type="textarea"
          :rows="2"
          maxlength="200"
          show-word-limit
          placeholder="请输入操作描述"
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="handleClose">取消</el-button>
      <el-button type="primary" @click="handleSubmit" :loading="submitting">
        确定
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch, onMounted } from 'vue';
import { ElMessage, ElMessageBox, FormInstance, FormRules } from 'element-plus';
import { getItem, addItem, updateItem } from '@/api/inspection/item';
import { InspectionItemForm, ItemOption } from '@/api/inspection/item/types';

// 定义Props
const props = defineProps<{
  modelValue: boolean;
  pointId: number;
  itemId?: number;
}>();

// 定义Emits
const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void;
  (e: 'success'): void;
}>();

// 响应式变量
const dialogVisible = ref(props.modelValue);
const formRef = ref<FormInstance>();
const submitting = ref(false);
const oldItemType = ref<string>('');

// 表单数据
const form = reactive<InspectionItemForm>({
  itemId: undefined,
  pointId: props.pointId,
  itemName: '',
  itemType: 'status',
  orderNum: undefined,
  defaultValue: '',
  options: [],
  minValue: undefined,
  maxValue: undefined,
  unit: '',
  decimalPlaces: 2,
  description: '',
  version: undefined
});

// 计算属性
const isEdit = computed(() => !!props.itemId);
const formTitle = computed(() => (isEdit.value ? '编辑巡查项目' : '新增巡查项目'));

// 表单校验规则
const rules = reactive<FormRules>({
  itemName: [
    { required: true, message: '项目名称不能为空', trigger: 'blur' },
    { max: 100, message: '项目名称长度不能超过100个字符', trigger: 'blur' }
  ],
  itemType: [
    { required: true, message: '项目类型不能为空', trigger: 'change' }
  ],
  orderNum: [
    { type: 'number', min: 1, message: '顺序号必须大于0', trigger: 'blur' }
  ],
  description: [
    { max: 200, message: '操作描述长度不能超过200个字符', trigger: 'blur' }
  ]
});

// 监听modelValue变化
watch(
  () => props.modelValue,
  (val) => {
    dialogVisible.value = val;
  }
);

watch(dialogVisible, (val) => {
  emit('update:modelValue', val);
});

// 加载表单数据（编辑时）
const loadFormData = async () => {
  if (!props.itemId) return;

  try {
    const response = await getItem(props.itemId);
    const data = response.data;

    Object.assign(form, {
      itemId: data.itemId,
      pointId: data.pointId,
      itemName: data.itemName,
      itemType: data.itemType,
      orderNum: data.orderNum,
      defaultValue: data.defaultValue,
      options: data.options || [],
      minValue: data.minValue,
      maxValue: data.maxValue,
      unit: data.unit,
      decimalPlaces: data.decimalPlaces,
      description: data.description,
      version: data.version
    });

    oldItemType.value = data.itemType;
  } catch (error) {
    console.error('加载巡查项目详情失败:', error);
    ElMessage.error('加载数据失败');
  }
};

// 添加可选项
const addOption = () => {
  const maxOrder = form.options?.length
    ? Math.max(...form.options.map((o) => o.order))
    : 0;

  if (!form.options) {
    form.options = [];
  }

  form.options.push({
    name: '',
    order: maxOrder + 1
  });
};

// 删除可选项
const removeOption = (index: number) => {
  form.options?.splice(index, 1);
};

// 处理类型切换
const handleTypeChange = (newType: string) => {
  if (isEdit.value && oldItemType.value && newType !== oldItemType.value) {
    ElMessageBox.confirm(
      '修改项目类型将清空已配置的选项/范围，是否继续？',
      '提示',
      {
        type: 'warning',
        confirmButtonText: '确定',
        cancelButtonText: '取消'
      }
    )
      .then(() => {
        clearTypeConfig();
        oldItemType.value = newType;
      })
      .catch(() => {
        form.itemType = oldItemType.value as any;
      });
  } else {
    clearTypeConfig();
  }
};

// 清空类型配置
const clearTypeConfig = () => {
  form.options = [];
  form.minValue = undefined;
  form.maxValue = undefined;
  form.unit = '';
  form.decimalPlaces = 2;
  form.defaultValue = '';
};

// 提交表单
const handleSubmit = async () => {
  if (!formRef.value) return;

  try {
    await formRef.value.validate();

    // 状态型：校验可选项
    if (form.itemType === 'status') {
      if (!form.options || form.options.length < 2) {
        ElMessage.error('状态型巡查项目至少需要配置2个可选项');
        return;
      }
      if (form.options.length > 10) {
        ElMessage.error('状态型巡查项目最多配置10个可选项');
        return;
      }
      // 校验可选项名称不为空
      const hasEmptyName = form.options.some((opt) => !opt.name.trim());
      if (hasEmptyName) {
        ElMessage.error('可选项名称不能为空');
        return;
      }
    }

    // 数值型：校验范围
    if (form.itemType === 'numeric') {
      if (
        form.minValue !== undefined &&
        form.maxValue !== undefined &&
        form.minValue >= form.maxValue
      ) {
        ElMessage.error('最小值必须小于最大值');
        return;
      }
    }

    submitting.value = true;

    // 准备提交数据
    const submitData: InspectionItemForm = {
      ...form
    };

    // 数值型默认值转换为字符串
    if (form.itemType === 'numeric' && form.defaultValue !== undefined) {
      submitData.defaultValue = String(form.defaultValue);
    }

    if (isEdit.value) {
      await updateItem(submitData);
      ElMessage.success('更新成功');
    } else {
      await addItem(submitData);
      ElMessage.success('创建成功');
    }

    emit('success');
    handleClose();
  } catch (error: any) {
    console.error('提交表单失败:', error);
    if (error !== 'cancel') {
      ElMessage.error('操作失败');
    }
  } finally {
    submitting.value = false;
  }
};

// 关闭对话框
const handleClose = () => {
  formRef.value?.resetFields();
  dialogVisible.value = false;
};

// 组件挂载时加载数据
onMounted(() => {
  if (isEdit.value) {
    loadFormData();
  }
});
</script>

<style scoped lang="scss">
.mb-2 {
  margin-bottom: 8px;
}
</style>
