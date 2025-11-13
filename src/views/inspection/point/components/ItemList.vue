<template>
  <div class="item-list">
    <!-- 工具栏 -->
    <el-row :gutter="10" class="mb-2">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="Plus"
          @click="handleAdd"
          v-hasPermi="['inspection:item:add']"
        >
          新增巡查项目
        </el-button>
      </el-col>
    </el-row>

    <!-- 列表表格 -->
    <el-table v-loading="loading" :data="itemList" border stripe>
      <el-table-column label="序号" type="index" width="60" align="center" />
      <el-table-column label="项目名称" prop="itemName" width="150" :show-overflow-tooltip="true" />
      <el-table-column label="项目类型" prop="itemTypeLabel" width="100" align="center" />
      <el-table-column label="顺序号" prop="orderNum" width="80" align="center" />
      <el-table-column label="配置详情" prop="configDisplay" min-width="200" :show-overflow-tooltip="true" />
      <el-table-column label="默认值" prop="defaultValue" width="120" :show-overflow-tooltip="true" />
      <el-table-column label="操作描述" prop="description" min-width="150" :show-overflow-tooltip="true" />
      <el-table-column label="操作" width="300" fixed="right" align="center">
        <template #default="{ row, $index }">
          <el-button
            link
            type="primary"
            icon="Edit"
            @click="handleEdit(row)"
            v-hasPermi="['inspection:item:edit']"
          >
            编辑
          </el-button>
          <el-button
            link
            type="danger"
            icon="Delete"
            @click="handleDelete(row)"
            v-hasPermi="['inspection:item:remove']"
          >
            删除
          </el-button>
          <el-button
            link
            type="primary"
            icon="Top"
            :disabled="$index === 0"
            @click="handleMoveUp(row)"
            v-hasPermi="['inspection:item:edit']"
          >
            上移
          </el-button>
          <el-button
            link
            type="primary"
            icon="Bottom"
            :disabled="$index === itemList.length - 1"
            @click="handleMoveDown(row)"
            v-hasPermi="['inspection:item:edit']"
          >
            下移
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 表单对话框 -->
    <ItemForm
      v-if="formVisible"
      v-model="formVisible"
      :point-id="pointId"
      :item-id="currentItemId"
      @success="loadItemList"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { listItem, delItem, moveUpItem, moveDownItem } from '@/api/inspection/item';
import { InspectionItemVO } from '@/api/inspection/item/types';
import ItemForm from './ItemForm.vue';

// 定义Props
const props = defineProps<{
  pointId: number;
}>();

// 响应式变量
const loading = ref(false);
const itemList = ref<InspectionItemVO[]>([]);
const formVisible = ref(false);
const currentItemId = ref<number | undefined>(undefined);

// 加载巡查项目列表
const loadItemList = async () => {
  loading.value = true;
  try {
    const response = await listItem(props.pointId);
    itemList.value = response.data;
  } catch (error) {
    console.error('加载巡查项目列表失败:', error);
    ElMessage.error('加载巡查项目列表失败');
  } finally {
    loading.value = false;
  }
};

// 新增
const handleAdd = () => {
  currentItemId.value = undefined;
  formVisible.value = true;
};

// 编辑
const handleEdit = (row: InspectionItemVO) => {
  currentItemId.value = row.itemId;
  formVisible.value = true;
};

// 删除
const handleDelete = async (row: InspectionItemVO) => {
  try {
    await ElMessageBox.confirm(
      `确认删除巡查项目"${row.itemName}"吗？`,
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    );

    await delItem(row.itemId!);
    ElMessage.success('删除成功');
    await loadItemList();
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('删除巡查项目失败:', error);
      ElMessage.error('删除失败');
    }
  }
};

// 上移
const handleMoveUp = async (row: InspectionItemVO) => {
  try {
    await moveUpItem(row.itemId!);
    ElMessage.success('上移成功');
    await loadItemList();
  } catch (error) {
    console.error('上移失败:', error);
    ElMessage.error('上移失败');
  }
};

// 下移
const handleMoveDown = async (row: InspectionItemVO) => {
  try {
    await moveDownItem(row.itemId!);
    ElMessage.success('下移成功');
    await loadItemList();
  } catch (error) {
    console.error('下移失败:', error);
    ElMessage.error('下移失败');
  }
};

// 组件挂载时加载数据
onMounted(() => {
  loadItemList();
});

// 暴露方法供父组件调用
defineExpose({
  loadItemList
});
</script>

<style scoped lang="scss">
.item-list {
  padding: 10px;
}
</style>
