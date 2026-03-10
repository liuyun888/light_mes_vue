<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle" width="900">
    <el-form
      ref="formRef"
      v-loading="formLoading"
      :model="formData"
      :rules="formRules"
      label-width="160px"
    >
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="部门名称" prop="name">
            <el-input v-model="formData.name" placeholder="请输入部门名称" clearable />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="部门简称" prop="orgShortname">
            <el-input v-model="formData.orgShortname" placeholder="请输入机构简称" clearable />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="部门代码" prop="orgCode">
            <el-input v-model="formData.orgCode" placeholder="请输入机构代码" clearable />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="负责人" prop="leaderUserId">
            <el-select-v2
              v-model="formData.leaderUserId"
              placeholder="请选择负责人"
              clearable
              filterable
              :options="userLists"
              :value-on-clear="() => undefined"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="所属机构" prop="parentOrgId">
            <el-tree-select
              v-model="formData.parentOrgId"
              :data="deptList"
              :props="defaultProps"
              check-strictly
              node-key="id"
              placeholder="请选择所属机构"
              clearable
              filterable
              :disabled="formType.value !== 'create'"
              @change="getDivisonTree"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="上级部门" prop="parentId">
            <el-tree-select
              v-model="formData.parentId"
              :data="parentdeptList"
              :props="defaultProps"
              check-strictly
              default-expand-all
              placeholder="请选择上级部门"
              value-key="deptId"
              clearable
              filterable
              :disabled="formType.value !== 'create'"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="是否停用" prop="isNotused">
            <el-radio-group v-model="formData.isNotused">
              <el-radio
                v-for="dict in getIntDictOptions('enable_status')"
                :key="dict.value"
                :value="dict.value"
              >
                {{ dict.label }}
              </el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <template #footer>
      <el-button type="primary" @click="submitForm">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import {getIntDictOptions} from '@/utils/dict'
import { defaultProps, handleTree } from '@/utils/tree'
import * as DeptApi from '@/api/system/dept'
import { CommonStatusEnum } from '@/utils/constants'
import { FormRules } from 'element-plus'
import { userLists, userListsInit } from '@/utils/dictLists' // 下拉框数据

defineOptions({ name: 'SystemDeptForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData:any = ref({
  id: undefined,
  name: undefined,
  orgShortname: undefined,
  orgCode: undefined,
  leaderUserId: undefined,
  parentOrgId: undefined,
  parentId: undefined,
  isNotused: undefined,
})
const formRules = reactive<FormRules>({
  name: [{ required: true, message: '部门名称不能为空', trigger: 'blur' }],
  orgShortname: [{ required: true, message: '部门简称不能为空', trigger: 'blur' }],
  orgCode: [{ required: true, message: '部门代码不能为空', trigger: 'blur' }],
  parentOrgId: [{ required: true, message: '所属机构不能为空', trigger: 'change' }],
  isNotused: [{ required: true, message: '是否停用不能为空', trigger: 'change' }]
})
const formRef = ref() // 表单 Ref
const deptList = ref() // 树形结构
const parentdeptList = ref() // 树形结构

// 获取当前用户的所属机构
import { useUserStore } from '@/store/modules/user'
const userStore = useUserStore()

/** 打开弹窗 */
const open = async (type: string, id?: number) => {
  // 下拉框数据实时更新
  userListsInit()
  
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  // 修改时，设置数据
  if (id) {
    formLoading.value = true
    try {
      formData.value = await DeptApi.getDept(id)
    } finally {
      formLoading.value = false
    }
  } else {
    formData.value.parentOrgId = userStore.user.deptId
  }
  parentdeptList.value = [{id: 1, name: '顶级部门'}]
  // 获得部门树
  await getTree()
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗

/** 提交表单 */
const emit = defineEmits(['success']) // 定义 success 事件，用于操作成功后的回调
const submitForm = async () => {
  // 校验表单
  if (!formRef) return
  const valid = await formRef.value.validate()
  if (!valid) return
  // 提交请求
  formLoading.value = true
  try {
    const data = formData.value as unknown as DeptApi.DeptVO
    if (formType.value === 'create') {
      await DeptApi.createDivision(data)
      message.success(t('common.createSuccess'))
    } else {
      await DeptApi.updateDivision(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    // 发送操作成功的事件
    emit('success')
  } finally {
    formLoading.value = false
  }
}

/** 重置表单 */
const resetForm = () => {
  formData.value = {
  id: undefined,
  name: undefined,
  orgShortname: undefined,
  orgCode: undefined,
  leaderUserId: undefined,
  parentOrgId: undefined,
  parentId: undefined,
  isNotused: undefined,
  }
  formRef.value?.resetFields()
}

/** 获得机构树 */
const getTree = async () => {
  // 所属机构
  const data = await DeptApi.getDropList()
  deptList.value = handleTree(data)
}
/** 获得部门树 */
const getDivisonTree = async () => {
  if (formData.value.parentOrgId) {
    const data2:any = await DeptApi.getSimpleDept2List(formData.value.parentOrgId)
    data2.push({id: 1, name: '顶级部门'})
    parentdeptList.value = handleTree(data2)
  } else {
    parentdeptList.value = [{id: 1, name: '顶级部门'}]
  }
  formData.value.parentId = undefined
}
</script>
