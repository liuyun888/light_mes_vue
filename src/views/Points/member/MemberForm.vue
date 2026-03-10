<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle">
    <el-form
      ref="formRef"
      v-loading="formLoading"
      :model="formData"
      :rules="formRules"
      label-width="140px"
    >
      <el-row :gutter="20">
        <el-col :lg="12" :sm="24">
          <el-form-item label="角色组">
            <el-input value="默认组" disabled />
          </el-form-item>
        </el-col>
        <el-col :lg="12" :sm="24">
          <el-form-item label="用户名" prop="username">
            <el-input v-model="formData.username" placeholder="请输入用户名" clearable />
          </el-form-item>
        </el-col>
        <el-col :lg="12" :sm="24">
          <el-form-item label="昵称" prop="nickname">
            <el-input v-model="formData.nickname" placeholder="请输入昵称" clearable />
          </el-form-item>
        </el-col>
        <el-col :lg="12" :sm="24">
          <el-form-item label="密码" prop="password">
            <el-input
              type="password"
              v-model="formData.password"
              placeholder="不修改密码请留空"
              clearable
            />
          </el-form-item>
        </el-col>
        <el-col :lg="12" :sm="24">
          <el-form-item label="电子邮箱" prop="email">
            <el-input v-model="formData.email" placeholder="请输入电子邮箱" clearable />
          </el-form-item>
        </el-col>
        <el-col :lg="12" :sm="24">
          <el-form-item label="手机号" prop="mobile">
            <el-input v-model="formData.mobile" placeholder="请输入手机号" clearable />
          </el-form-item>
        </el-col>
        <el-col :lg="24" :sm="24">
          <el-form-item label="头像" prop="avatar">
            <div class="avatar-uploader">
              <img :src="formData.avatar" class="avatar" v-show="formData.avatar" />
              <el-icon v-show="!formData.avatar"><Plus /></el-icon>
            </div>
            <!-- <el-upload
              action=""
              ref="upload"
              :limit="1"
              :show-file-list="false"
              :on-change="changeFile"
              :auto-upload="false"
              :on-success="handleAvatarSuccess"
              accept=".gif, .jpg, .jpeg, .png"
            >
              <template #trigger>
                <div class="avatar-uploader">
                  <img :src="formData.avatar" class="avatar" v-show="formData.avatar" />
                  <el-icon v-show="!formData.avatar"><Plus /></el-icon>
                </div>
              </template>
            </el-upload> -->
            <el-button type="primary" size="small" style="margin: 63px 0 0 10px" @click="openImageForm"
              >修改</el-button
            >
          </el-form-item>
        </el-col>
        <el-col :lg="12" :sm="24">
          <el-form-item label="等级" prop="level">
            <el-input-number
              v-model="formData.level"
              controls-position="right"
              clearable
              style="width: 100%"
            />
          </el-form-item>
        </el-col>
        <el-col :lg="12" :sm="24">
          <el-form-item label="性别" prop="gender">
            <el-radio-group v-model="formData.gender">
              <el-radio :label="'男'" :value="1">男</el-radio>
              <el-radio :label="'女'" :value="0">女</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
        <el-col :lg="12" :sm="24">
          <el-form-item label="生日" prop="birthday">
            <el-date-picker
              v-model="formData.birthday"
              type="date"
              value-format="YYYY-MM-DD"
              style="width: 100%"
            />
          </el-form-item>
        </el-col>
        <el-col :lg="12" :sm="24">
          <el-form-item label="格言" prop="bio">
            <el-input v-model="formData.bio" placeholder="请输入格言" clearable />
          </el-form-item>
        </el-col>
        <el-col :lg="12" :sm="24">
          <el-form-item label="余额" prop="money">
            <el-input-number
              :min="0"
              v-model="formData.money"
              controls-position="right"
              clearable
              style="width: 100%"
            />
          </el-form-item>
        </el-col>
        <el-col :lg="12" :sm="24">
          <el-form-item label="积分" prop="score">
            <el-input-number
              :min="0"
              v-model="formData.score"
              controls-position="right"
              clearable
              style="width: 100%"
            />
          </el-form-item>
        </el-col>
        <el-col :lg="12" :sm="24">
          <el-form-item label="连续登录天数" prop="successions">
            <el-input-number
              :min="0"
              v-model="formData.successions"
              controls-position="right"
              clearable
              disabled
              style="width: 100%"
            />
          </el-form-item>
        </el-col>
        <el-col :lg="12" :sm="24">
          <el-form-item label="最大连续登录天数" prop="maxsuccessions">
            <el-input-number
              :min="0"
              v-model="formData.maxsuccessions"
              controls-position="right"
              clearable
              disabled
              style="width: 100%"
            />
          </el-form-item>
        </el-col>
        <el-col :lg="12" :sm="24">
          <el-form-item label="上次登录时间" prop="prevtime">
            <el-date-picker
              v-model="formData.prevtime"
              type="date"
              value-format="YYYY-MM-DD"
              disabled
              style="width: 100%"
            />
          </el-form-item>
        </el-col>
        <el-col :lg="12" :sm="24">
          <el-form-item label="登录时间" prop="logintime">
            <el-date-picker
              v-model="formData.logintime"
              type="date"
              value-format="YYYY-MM-DD"
              disabled
              style="width: 100%"
            />
          </el-form-item>
        </el-col>
        <el-col :lg="12" :sm="24">
          <el-form-item label="登录IP" prop="loginip">
            <el-input v-model="formData.loginip" placeholder="请输入登录IP" clearable disabled />
          </el-form-item>
        </el-col>
        <el-col :lg="12" :sm="24">
          <el-form-item label="失败次数" prop="loginfailure">
            <el-input-number
              :min="0"
              v-model="formData.loginfailure"
              controls-position="right"
              clearable
              disabled
              style="width: 100%"
            />
          </el-form-item>
        </el-col>
        <el-col :lg="12" :sm="24">
          <el-form-item label="加入IP" prop="joinip">
            <el-input v-model="formData.joinip" placeholder="请输入加入IP" clearable disabled />
          </el-form-item>
        </el-col>
        <el-col :lg="12" :sm="24">
          <el-form-item label="加入时间" prop="jointime">
            <el-date-picker
              v-model="formData.jointime"
              type="date"
              value-format="YYYY-MM-DD"
              disabled
              style="width: 100%"
            />
          </el-form-item>
        </el-col>
        <el-col :lg="12" :sm="24">
          <el-form-item label="状态" prop="status">
            <el-radio-group v-model="formData.status">
              <el-radio :label="'正常'" :value="'1'">正常</el-radio>
              <el-radio :label="'隐藏'" :value="'0'">隐藏</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <template #footer>
      <el-button :disabled="formLoading" type="primary" @click="submitForm">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
  <!-- 上传图片弹出层 -->
  <ql-upload-avatar ref="QlUploadImgRef" @change-img="changeImg"/>
</template>
<script lang="ts" setup>
import { Plus } from '@element-plus/icons-vue'
import { CommonStatusEnum } from '@/utils/constants'
import { MemberApi, MemberVO } from '@/api/hdream/member/index'

defineOptions({ name: 'PointsMemberForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref<Partial<MemberVO>>({})
const formRules = reactive({
  username: [{ required: true, message: '用户名不能为空', trigger: 'blur' }],
  nickname: [{ required: true, message: '昵称不能为空', trigger: 'blur' }],
  mobile: [{ required: true, message: '手机号不能为空', trigger: 'blur' }]
})
const formRef = ref() // 表单 Ref

/** 打开弹窗 */
const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  // 修改时，设置数据
  if (id) {
    formLoading.value = true
    try {
      formData.value = await MemberApi.getMember(id)
    } finally {
      formLoading.value = false
    }
  }
}

/** 重置表单 */
const resetForm = () => {
  formData.value = {}
  formRef.value?.resetFields()
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗

/** 打开上传图片弹窗 */
const QlUploadImgRef = ref()
const openImageForm = () => {
  QlUploadImgRef.value.open()
}
/** 更改图片地址 */
const changeImg = async(res) => {
  formData.value.avatar = res[0].url
}

/** 解决上传文件只允许上传一次的问题 */
const upload = ref()
const handleAvatarSuccess = (res, file) => {
  upload.value.clearFiles() //上传成功之后清除历史记录
}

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
    const params = JSON.parse(JSON.stringify(formData.value))
    if (!params.password) {
      delete params.password
    }
    await MemberApi.updateMember(params)
    message.success(t('common.updateSuccess'))
    dialogVisible.value = false
    // 发送操作成功的事件
    emit('success')
  } finally {
    formLoading.value = false
  }
}
</script>
<style lang="scss" scoped>
.avatar-uploader {
  position: relative;
  width: 100px;
  height: 100px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  border: 1px solid #dcdfe6;
  border-radius: 5px;
  overflow: hidden;
  .avatar {
    position: absolute;
    z-index: 0;
    width: 100%;
    height: 100%;
    border: none;
    box-shadow: none;
  }
  .el-icon {
    font-size: 20px;
  }
}
</style>
