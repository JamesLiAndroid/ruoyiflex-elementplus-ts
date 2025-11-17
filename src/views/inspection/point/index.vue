<template>
  <div class="p-2">
    <el-row :gutter="20">
      <!-- 左侧部门树 -->
      <el-col :span="4" :xs="24">
        <el-card shadow="never" class="mb-2">
          <template #header>
            <span>部门列表</span>
          </template>
          <el-tree
            ref="deptTreeRef"
            :data="deptOptions"
            :props="{ label: 'label', children: 'children' }"
            :expand-on-click-node="false"
            :filter-node-method="filterNode"
            node-key="id"
            highlight-current
            default-expand-all
            @node-click="handleDeptNodeClick"
          />
        </el-card>
      </el-col>

      <!-- 右侧巡检点列表 -->
      <el-col :span="20" :xs="24">
        <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
          <div v-show="showSearch" class="search">
            <el-form ref="queryFormRef" :model="queryParams" :inline="true" label-width="80px">
              <el-form-item label="点位编号" prop="pointCode">
                <el-input v-model="queryParams.pointCode" placeholder="请输入点位编号" clearable style="width: 200px" @keyup.enter="handleQuery" />
              </el-form-item>
              <el-form-item label="点位名称" prop="pointName">
                <el-input v-model="queryParams.pointName" placeholder="请输入点位名称" clearable style="width: 200px" @keyup.enter="handleQuery" />
              </el-form-item>
              <el-form-item label="卡ID" prop="cardId">
                <el-input v-model="queryParams.cardId" placeholder="请输入卡ID" clearable style="width: 200px" @keyup.enter="handleQuery" />
              </el-form-item>
              <el-form-item label="所在区域" prop="region">
                <el-input v-model="queryParams.region" placeholder="请输入所在区域" clearable style="width: 200px" @keyup.enter="handleQuery" />
              </el-form-item>
              <el-form-item label="状态" prop="status">
                <el-select v-model="queryParams.status" placeholder="请选择状态" clearable style="width: 200px">
                  <el-option v-for="dict in sys_normal_disable" :key="dict.value" :label="dict.label" :value="dict.value"></el-option>
                </el-select>
              </el-form-item>
              <el-form-item>
                <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
                <el-button icon="Refresh" @click="resetQuery">重置</el-button>
              </el-form-item>
            </el-form>
          </div>
        </transition>

        <el-card shadow="never">
          <template #header>
            <el-row :gutter="10" class="mb8">
              <el-col :span="1.5">
                <el-button v-hasPermi="['inspection:point:add']" type="primary" plain icon="Plus" @click="handleAdd">新增</el-button>
              </el-col>
              <el-col :span="1.5">
                <el-button v-hasPermi="['inspection:point:edit']" type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()"
                  >修改</el-button
                >
              </el-col>
              <el-col :span="1.5">
                <el-button v-hasPermi="['inspection:point:remove']" type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()"
                  >删除</el-button
                >
              </el-col>
              <el-col :span="1.5">
                <el-button v-hasPermi="['inspection:point:import']" type="success" plain icon="Top" @click="handleImport">导入</el-button>
              </el-col>
              <el-col :span="1.5">
                <el-button v-hasPermi="['inspection:point:export']" type="warning" plain icon="Download" @click="handleExport">导出</el-button>
              </el-col>
              <el-col :span="1.5">
                <el-button v-hasPermi="['inspection:point:qrcode:batch']" type="primary" plain icon="Grid" @click="handleBatchQrcode">批量生成二维码</el-button>
              </el-col>
              <right-toolbar v-model:showSearch="showSearch" @query-table="getList"></right-toolbar>
            </el-row>
          </template>

          <el-table v-loading="loading" :data="pointList" @selection-change="handleSelectionChange">
            <el-table-column type="selection" width="55" align="center" />
            <el-table-column v-if="false" label="点位ID" align="center" prop="pointId" />
            <el-table-column label="点位编号" align="center" prop="pointCode" :show-overflow-tooltip="true" />
            <el-table-column label="点位名称" align="center" prop="pointName" :show-overflow-tooltip="true" />
            <el-table-column label="卡ID" align="center" prop="cardId" :show-overflow-tooltip="true" />
            <el-table-column label="卡编号" align="center" prop="cardCode" :show-overflow-tooltip="true" />
            <el-table-column label="所属部门" align="center" prop="deptName" :show-overflow-tooltip="true" />
            <el-table-column label="所在区域" align="center" prop="region" :show-overflow-tooltip="true" />
            <el-table-column label="安装位置" align="center" prop="location" :show-overflow-tooltip="true" />
            <el-table-column label="状态" align="center" prop="status">
              <template #default="scope">
                <dict-tag :options="sys_normal_disable" :value="scope.row.status" />
              </template>
            </el-table-column>
            <el-table-column label="创建时间" align="center" prop="createTime" width="180">
              <template #default="scope">
                <span>{{ parseTime(scope.row.createTime, '{y}-{m}-{d} {h}:{i}:{s}') }}</span>
              </template>
            </el-table-column>
            <el-table-column label="操作" align="center" width="320" class-name="small-padding fixed-width">
              <template #default="scope">
                <el-tooltip content="修改" placement="top">
                  <el-button v-hasPermi="['inspection:point:edit']" link type="primary" icon="Edit" @click="handleUpdate(scope.row)"></el-button>
                </el-tooltip>
                <el-tooltip content="删除" placement="top">
                  <el-button v-hasPermi="['inspection:point:remove']" link type="primary" icon="Delete" @click="handleDelete(scope.row)"></el-button>
                </el-tooltip>
                <el-tooltip content="巡查项目" placement="top">
                  <el-button v-hasPermi="['inspection:item:list']" link type="primary" icon="List" @click="handleManageItems(scope.row)"></el-button>
                </el-tooltip>
                <el-tooltip content="生成二维码" placement="top">
                  <el-button v-hasPermi="['inspection:point:query']" link type="primary" icon="Grid" @click="handleQrcode(scope.row)"></el-button>
                </el-tooltip>
              </template>
            </el-table-column>
          </el-table>

          <pagination
            v-show="total > 0"
            v-model:page="queryParams.pageNum"
            v-model:limit="queryParams.pageSize"
            :total="total"
            @pagination="getList"
          />
        </el-card>
      </el-col>
    </el-row>

    <!-- 添加或修改巡检点位对话框 -->
    <el-dialog v-model="dialog.visible" :title="dialog.title" width="600px" append-to-body>
      <el-form ref="pointFormRef" :model="form" :rules="rules" label-width="100px">
        <el-row>
          <el-col :span="12">
            <el-form-item label="点位编号" prop="pointCode">
              <el-input v-model="form.pointCode" placeholder="请输入点位编号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="点位名称" prop="pointName">
              <el-input v-model="form.pointName" placeholder="请输入点位名称" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="卡ID" prop="cardId">
              <el-input v-model="form.cardId" placeholder="请输入NFC卡片UID" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="卡编号" prop="cardCode">
              <el-input v-model="form.cardCode" placeholder="请输入卡编号" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="经度" prop="longitude">
              <el-input-number v-model="form.longitude" :precision="6" :step="0.000001" :min="-180" :max="180" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="纬度" prop="latitude">
              <el-input-number v-model="form.latitude" :precision="6" :step="0.000001" :min="-90" :max="90" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="所属部门" prop="deptId">
              <el-tree-select
                v-model="form.deptId"
                :data="deptOptions"
                :props="{ value: 'id', label: 'label', children: 'children' }"
                value-key="id"
                placeholder="请选择所属部门"
                check-strictly
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态" prop="status">
              <el-radio-group v-model="form.status">
                <el-radio v-for="dict in sys_normal_disable" :key="dict.value" :label="dict.value">{{ dict.label }}</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="所在区域" prop="region">
              <el-input v-model="form.region" placeholder="请输入所在区域" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="安装位置" prop="location">
              <el-input v-model="form.location" placeholder="请输入安装位置" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="24">
            <el-form-item label="备注" prop="remark">
              <el-input v-model="form.remark" type="textarea" placeholder="请输入备注" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item v-show="false" label="乐观锁版本" prop="version">
          <el-input v-model="form.version" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button :loading="buttonLoading" type="primary" @click="submitForm">确 定</el-button>
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 导入对话框 -->
    <el-dialog v-model="upload.open" :title="upload.title" width="400px" append-to-body>
      <el-upload
        ref="uploadRef"
        :limit="1"
        accept=".xlsx, .xls"
        :headers="upload.headers"
        :action="upload.url"
        :disabled="upload.isUploading"
        :on-progress="handleFileUploadProgress"
        :on-success="handleFileSuccess"
        :on-error="handleFileError"
        :auto-upload="false"
        drag
      >
        <el-icon class="el-icon--upload">
          <i-ep-upload-filled />
        </el-icon>
        <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
        <template #tip>
          <div class="text-center el-upload__tip">
            <span>仅允许导入xls、xlsx格式文件。</span>
            <el-link type="primary" :underline="false" style="font-size: 12px; vertical-align: baseline" @click="importTemplate">下载模板</el-link>
          </div>
        </template>
      </el-upload>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitFileForm">确 定</el-button>
          <el-button @click="upload.open = false">取 消</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 巡查项目管理对话框 -->
    <el-dialog v-model="itemDialog.visible" :title="itemDialog.title" width="1200px" append-to-body :close-on-click-modal="false">
      <ItemList v-if="itemDialog.visible" :point-id="itemDialog.pointId" />
    </el-dialog>

    <!-- 二维码预览对话框 -->
    <QrcodeDialog v-model="qrcodeDialog.visible" :point="qrcodeDialog.point" />

    <!-- 批量生成二维码对话框 -->
    <BatchQrcodeDialog v-model="batchQrcodeDialog.visible" />
  </div>
</template>

<script setup name="InspectionPoint" lang="ts">
import { listPoint, getPoint, delPoint, addPoint, updatePoint, downloadTemplate, importPoint } from '@/api/inspection/point';
import { InspectionPointVO, InspectionPointQuery, InspectionPointForm } from '@/api/inspection/point/types';
import { treeselect as getDeptTreeselect } from '@/api/system/dept';
import { globalHeaders } from '@/utils/request';
import ItemList from './components/ItemList.vue';
import QrcodeDialog from './components/QrcodeDialog.vue';
import BatchQrcodeDialog from './components/BatchQrcodeDialog.vue';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { sys_normal_disable } = toRefs<any>(proxy?.useDict('sys_normal_disable'));

const pointList = ref<InspectionPointVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);
const deptOptions = ref<any[]>([]);

const queryFormRef = ref<ElFormInstance>();
const pointFormRef = ref<ElFormInstance>();
const deptTreeRef = ref<ElTreeInstance>();
const uploadRef = ref<ElUploadInstance>();

/** 导入参数 */
const upload = reactive<ImportOption>({
  // 是否显示弹出层（导入）
  open: false,
  // 弹出层标题（导入）
  title: '',
  // 是否禁用上传
  isUploading: false,
  // 设置上传的请求头部
  headers: globalHeaders(),
  // 上传的地址
  url: import.meta.env.VITE_APP_BASE_API + '/inspection/point/import'
});

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const itemDialog = reactive({
  visible: false,
  title: '',
  pointId: 0
});

const qrcodeDialog = reactive({
  visible: false,
  point: null as InspectionPointVO | null
});

const batchQrcodeDialog = reactive({
  visible: false
});

const initFormData: InspectionPointForm = {
  pointId: undefined,
  pointCode: undefined,
  pointName: undefined,
  cardId: undefined,
  cardCode: undefined,
  longitude: undefined,
  latitude: undefined,
  deptId: undefined,
  region: undefined,
  location: undefined,
  status: '0',
  remark: undefined,
  version: 0
};

const data = reactive<PageData<InspectionPointForm, InspectionPointQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    pointCode: undefined,
    pointName: undefined,
    cardId: undefined,
    region: undefined,
    status: undefined,
    params: {}
  },
  rules: {
    pointCode: [
      { required: true, message: '点位编号不能为空', trigger: 'blur' },
      { min: 1, max: 50, message: '点位编号长度必须介于 1 和 50 之间', trigger: 'blur' }
    ],
    pointName: [
      { required: true, message: '点位名称不能为空', trigger: 'blur' },
      { min: 1, max: 100, message: '点位名称长度必须介于 1 和 100 之间', trigger: 'blur' }
    ],
    cardId: [
      { required: true, message: '卡ID不能为空', trigger: 'blur' },
      { min: 1, max: 50, message: '卡ID长度必须介于 1 和 50 之间', trigger: 'blur' }
    ],
    deptId: [{ required: true, message: '所属部门不能为空', trigger: 'change' }],
    status: [{ required: true, message: '状态不能为空', trigger: 'change' }]
  }
});

const { queryParams, form, rules } = toRefs(data);

/** 查询部门下拉树结构 */
const getDeptTree = async () => {
  try {
    const res = await getDeptTreeselect();
    deptOptions.value = res.data;
  } catch (error) {
    console.error('获取部门树失败:', error);
    deptOptions.value = [];
  }
};

/** 查询巡检点位列表 */
const getList = async () => {
  loading.value = true;
  const res = await listPoint(queryParams.value);
  pointList.value = res.rows;
  total.value = res.total;
  loading.value = false;
};

/** 取消按钮 */
const cancel = () => {
  reset();
  dialog.visible = false;
};

/** 表单重置 */
const reset = () => {
  form.value = { ...initFormData };
  pointFormRef.value?.resetFields();
};

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.value.pageNum = 1;
  getList();
};

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value?.resetFields();
  handleQuery();
};

/** 多选框选中数据 */
const handleSelectionChange = (selection: InspectionPointVO[]) => {
  ids.value = selection.map((item) => item.pointId);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
};

/** 部门树节点筛选 */
const filterNode = (value: string, data: any) => {
  if (!value) return true;
  return data.label.includes(value);
};

/** 部门树节点点击事件 */
const handleDeptNodeClick = (data: any) => {
  queryParams.value.deptId = data.id;
  handleQuery();
};

/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  getDeptTree(); // 异步加载部门树，不阻塞对话框打开
  dialog.visible = true;
  dialog.title = '添加巡检点位';
};

/** 修改按钮操作 */
const handleUpdate = async (row?: InspectionPointVO) => {
  reset();
  getDeptTree(); // 异步加载部门树，不阻塞对话框打开
  const _pointId = row?.pointId || ids.value[0];
  const res = await getPoint(_pointId);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = '修改巡检点位';
};

/** 提交按钮 */
const submitForm = () => {
  pointFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      if (form.value.pointId) {
        await updatePoint(form.value).finally(() => (buttonLoading.value = false));
      } else {
        await addPoint(form.value).finally(() => (buttonLoading.value = false));
      }
      proxy?.$modal.msgSuccess(form.value.pointId ? '修改成功' : '新增成功');
      dialog.visible = false;
      await getList();
    }
  });
};

/** 删除按钮操作 */
const handleDelete = async (row?: InspectionPointVO) => {
  const _pointIds = row?.pointId || ids.value;
  await proxy?.$modal.confirm('是否确认删除巡检点位编号为"' + _pointIds + '"的数据项？').finally(() => (loading.value = false));
  await delPoint(_pointIds);
  proxy?.$modal.msgSuccess('删除成功');
  await getList();
};

/** 管理巡查项目 */
const handleManageItems = (row: InspectionPointVO) => {
  itemDialog.pointId = row.pointId as number;
  itemDialog.title = `巡查项目管理 - ${row.pointName}`;
  itemDialog.visible = true;
};

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download(
    'inspection/point/export',
    {
      ...queryParams.value
    },
    `inspection_point_${new Date().getTime()}.xlsx`
  );
};

/** 导入按钮操作 */
const handleImport = () => {
  upload.title = '巡检点位导入';
  upload.open = true;
};

/** 生成二维码 */
const handleQrcode = (row: InspectionPointVO) => {
  qrcodeDialog.point = row;
  qrcodeDialog.visible = true;
};

/** 批量生成二维码 */
const handleBatchQrcode = () => {
  batchQrcodeDialog.visible = true;
};

/** 下载模板操作 */
const importTemplate = async () => {
  try {
    const response = await downloadTemplate();
    const blob = new Blob([response as any], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `inspection_point_template_${new Date().getTime()}.xlsx`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  } catch (error) {
    proxy?.$modal.msgError('下载模板失败');
    console.error('下载模板失败:', error);
  }
};

/** 文件上传中处理 */
const handleFileUploadProgress = () => {
  upload.isUploading = true;
};

/** 文件上传成功处理 */
const handleFileSuccess = (response: any, file: UploadFile) => {
  upload.open = false;
  upload.isUploading = false;
  uploadRef.value?.handleRemove(file);

  // 显示导入结果
  if (response.code === 200) {
    proxy?.$modal.msgSuccess(response.msg || '导入成功');
  } else if (response.code === 601) {
    // 部分成功，有错误
    ElMessageBox.alert(
      `<div style='overflow: auto;overflow-x: hidden;max-height: 70vh;padding: 10px 20px 0;'>
                <p>${response.msg}</p>
                <p>成功：${response.data?.successCount || 0} 条，失败：${response.data?.failureCount || 0} 条</p>
            </div>`,
      '导入结果',
      {
        dangerouslyUseHTMLString: true,
        confirmButtonText: '确定'
      }
    );
  } else {
    proxy?.$modal.msgError(response.msg || '导入失败');
  }

  getList();
};

/** 文件上传失败处理 */
const handleFileError = () => {
  upload.isUploading = false;
  proxy?.$modal.msgError('文件上传失败，请重试');
};

/** 提交上传文件 */
function submitFileForm() {
  uploadRef.value?.submit();
}

onMounted(() => {
  getDeptTree();
  getList();
});
</script>
