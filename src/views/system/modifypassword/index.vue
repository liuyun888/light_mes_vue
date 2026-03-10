<template>
  <ContentWrap>
    <!-- 搜索工作栏 -->
    <el-form
      :model="formData"
      :rules="formRules"
      v-loading="formLoading"
      ref="formRef"
      class="mt-30px mb-30px ml-30px"
      label-width="128px"
    >
      <el-form-item label="当前密码" prop="oldpassword">
        <el-input
          type="password"
          v-model="formData.oldpassword"
          class="!w-240px"
          clearable
          placeholder="请输入当前密码"
        />
      </el-form-item>
      <el-form-item label="新密码" prop="newpassword">
        <el-input
          type="password"
          v-model="formData.newpassword"
          class="!w-240px"
          clearable
          placeholder="请输入新密码"
        />
        <p class="ml-3" style="color: gray">长度8位以上，由大小写字母、数字、特殊字符组成</p>
      </el-form-item>
      <el-form-item label="确认新密码" prop="newpassword2">
        <el-input
          type="password"
          v-model="formData.newpassword2"
          class="!w-240px"
          clearable
          placeholder="请确认新密码"
        />
      </el-form-item>
      <el-form-item>
        <ql-button
          :btnType="'linkedit'"
          :showType="'primary'"
          :text="'修改密码'"
          @handle-click="submitForm"
        />
      </el-form-item>
    </el-form>
  </ContentWrap>
</template>
<script lang="ts" setup>
import * as UserApi from '@/api/system/user'
import type { FormRules } from 'element-plus'

defineOptions({ name: 'ModifyPassword' })

const message = useMessage() // 消息弹窗

const loading = ref(true) // 列表的加载中
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formData = reactive({
  oldpassword: '',
  newpassword: '',
  newpassword2: ''
})

// 基础信息验证规则
const compareToFirstPassword = (rule, value, callback) => {
  console.log(rule, value, callback)
  if (value && value !== formData.newpassword) {
    callback('两次输入的密码不一样！')
  } else {
    callback()
  }
}
const formRules = reactive<FormRules>({
  oldpassword: [
    { required: true, message: '当前密码不能为空', trigger: 'blur' },
    { min: 8, message: '当前密码长度为8位以上', trigger: 'blur' }
  ],
  newpassword: [
    { required: true, message: '新密码不能为空', trigger: 'blur' },
    { min: 8, message: '新密码长度为8位以上,由大小写字母、数字、特殊字符组成', trigger: 'blur' }
  ],
  newpassword2: [
    { required: true, message: '确认新密码不能为空', trigger: 'blur' },
    { validator: compareToFirstPassword, }
  ],
})


/** 修改操作 */
const formRef = ref()
const submitForm = async() => {
  // 校验表单
  if (!formRef) return
  const valid = await formRef.value.validate()
  if (!valid) return
  // 提交请求
  formLoading.value = true
  try {
    const params = {
      oldPassword: formData.oldpassword,
      newPassword: formData.newpassword
    }
    await UserApi.changeUserPwd(params)
    message.success('密码修改成功')
  } finally {
    formLoading.value = false
  }
}
</script>
