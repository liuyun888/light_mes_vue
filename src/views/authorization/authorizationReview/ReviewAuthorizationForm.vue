<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      v-loading="formLoading"
    >
      <el-form-item label="授权机构" prop="authorizationDeptList">
        <el-tree-select
          v-model="deptValue"
          :data="deptTree"
          :props="defaultProps"
          :render-after-expand="false"
          node-key="id"
          show-checkbox
          check-strictly
          check-on-click-node
          default-expand-all
          multiple
          filterable
          placeholder="请选择授权机构"
          @check="handleCheck"
          @remove-tag="handleRemoveTag"
        />
      </el-form-item>
      <el-form-item label="授权时长（年）" prop="duration">
        <!-- <el-input
          v-model="formData.duration"
          placeholder="请输入时长"
          :disabled="formData.approveType === 1"
        /> -->
        <el-input-number
          v-model="formData.duration"
          placeholder="请输入时长"
          :disabled="formData.approveType === 1"
          :min="1"
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script setup lang="ts">
import { defaultProps, handleTree } from '@/utils/tree'
import { AuthorizationApi, AuthorizationApproveVO } from '@/api/authorization/authorizationReview'
import * as DeptApi from '@/api/system/dept'

/** 转账每月限额 表单 */
defineOptions({ name: 'ReviewAuthorizationForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const deptTree = ref() // 树形结构
const deptValue = ref()

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formData = ref({
  id: undefined,
  approveType: undefined,
  authorizationDeptList: [],
  duration: 1
})
const formRules = reactive({
  authorizationDeptList: [{ required: true, message: '授权机构不能为空', trigger: 'blur' }],
  duration: [{ required: true, message: '续约时长不能为空', trigger: 'blur' }]
})
const formRef = ref() // 表单 Ref

/** 打开弹窗 */
const open = async (type: number, id: number) => {
  if (![1, 3].includes(type)) return message.error('当前状态不支持授权审批')
  dialogVisible.value = true
  resetForm()

  // 获取详情
  await getAuthorizationInfo(id)
  // 获得部门树
  await getTree()
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗

/** 提交表单 */
const emit = defineEmits(['success']) // 定义 success 事件，用于操作成功后的回调
const submitForm = async () => {
  // 校验表单
  await formRef.value.validate()
  // 提交请求
  formLoading.value = true
  try {
    const data = formData.value as unknown as AuthorizationApproveVO
    await AuthorizationApi.approvePass(data)
    if ((formData.value.approveType = 1)) message.success(t('common.authorizationApproveSuccess'))
    else message.success(t('common.renewalApproveSuccess'))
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
    approveType: undefined,
    authorizationDeptList: [],
    duration: 1
  }
  formRef.value?.resetFields()
}

/** 获得详情 */
const getAuthorizationInfo = async (id: number) => {
  const data = await AuthorizationApi.getAuthorizatioInfo({ id })

  formData.value.id = id
  if (data.businessStatus === 1) {
    formData.value.approveType = 1
    dialogTitle.value = '授权通过'
  } else {
    formData.value.approveType = 2
    dialogTitle.value = '续签通过'
  }

  if (data.authorizationDeptList) {
    formData.value.authorizationDeptList = data.authorizationDeptList
    deptValue.value = data.authorizationDeptList.map((item) => {
      return item.id
    })
  }
}

/** 获得部门树 */
const getTree = async () => {
  deptTree.value = []
  const data = await DeptApi.getDropList()
  deptTree.value = handleTree(data)
}

/** 获取当前选中节点的id和name */
const handleCheck = (data, context) => {
  formData.value.authorizationDeptList = context.checkedNodes.map((item) => {
    return { id: item.id, name: item.name }
  })
}

/** 过滤掉被删除的 */
const handleRemoveTag = (val: any) => {
  formData.value.authorizationDeptList = formData.value.authorizationDeptList.filter(
    (item: any) => item.id !== val
  )
}
</script>
