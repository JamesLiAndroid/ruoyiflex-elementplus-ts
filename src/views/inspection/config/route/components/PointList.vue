<template>
  <div>
    <el-table :data="points" border>
      <el-table-column label="序号" prop="orderNum" width="80" align="center" />
      <el-table-column label="点位编号" prop="pointCode" />
      <el-table-column label="点位名称" prop="pointName" />
      <el-table-column label="安装位置" prop="location" show-overflow-tooltip />
      <el-table-column label="强制拍照" width="120" align="center">
        <template #default="scope">
          <el-tag :type="scope.row.isPhotoRequired ? 'success' : 'info'">
            {{ scope.row.isPhotoRequired ? '是' : '否' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="180" align="center">
        <template #default="scope">
          <el-button type="text" size="small" icon="Top" @click="handleMoveUp(scope.$index)" :disabled="scope.$index === 0">上移</el-button>
          <el-button type="text" size="small" icon="Bottom" @click="handleMoveDown(scope.$index)" :disabled="scope.$index === points.length - 1">下移</el-button>
          <el-button type="text" size="small" icon="Delete" @click="handleRemove(scope.$index)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const props = defineProps<{
  points: any[]
}>()

const emit = defineEmits(['move-up', 'move-down', 'remove'])

// 上移
function handleMoveUp(index: number) {
  emit('move-up', index)
}

// 下移
function handleMoveDown(index: number) {
  emit('move-down', index)
}

// 删除
function handleRemove(index: number) {
  emit('remove', index)
}
</script>
