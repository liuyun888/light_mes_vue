<script lang="ts" setup>
import { fileUploadApi } from '@/api/backend/fileupload/index'
import { number } from 'vue-types'
defineOptions({ name: 'QlUploadImg' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

interface groupGo {
  id: number | string
  name: string
}
interface ImagesGo {
  id: number | string
  name: string
  url: string
}

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const dialogGroupVisible = ref(false) // 分组弹窗的是否展示
const dialogGroupTitle = ref('') // 分组弹窗的标题
const dialogToGroupVisible = ref(false) // 移动到分组弹窗的是否展示
const dialogToGroupTitle = ref('') // 移动到分组弹窗的标题
const showImgList = ref<ImagesGo[]>([]) // 文件列表
const checkedIds = ref<Number[]>([]) // 勾选文件id
const checkedImgs = ref<ImagesGo[]>([]) // 勾选文件
const groupList = ref<groupGo[]>([]) // 分组列表
const isCanDel = ref(false) // 删除修改分组是否可用
const checkedAll = ref(false) // 是否全选
const formType = ref('add') // 分组弹窗属性
const selectGroupId = ref(0) // 选择分组id
const selectGroupName = ref('全部') // 选择分组名称
const changeTogroupId = ref() // 选择分组id
const total = ref(0) // 文件总数
const queryParams = ref({
  // 查询分组对应文件
  name: '',
  sortOrder: '1',
  pageNo: 1,
  pageSize: 10
})
const formData = ref({
  // 分组弹窗数据
  name: undefined
})
const formRules = reactive({
  name: [{ required: true, message: '分组名称不能为空', trigger: 'blur' }]
})

const props = defineProps<{
  text?: string // 显示文字
}>()

const emit = defineEmits(['changeImg'])

/** 选择分组 */
const selectGroup = (val, name) => {
  selectGroupId.value = val
  selectGroupName.value = name
  // 删除修改不可用
  isCanDel.value = name !== '全部' && name !== '未分组'
  handleQuery()
}

/** 选择文件 */
const selectImg = (item) => {
  const index = checkedIds.value.indexOf(item.id)
  if (index === -1) {
    checkedIds.value.push(item.id)
    checkedImgs.value.push(item)
  } else {
    checkedIds.value.splice(index, 1)
    checkedImgs.value.splice(index, 1)
  }
}

/** 文件选中状态 */
const isCheckedImg = (val) => {
  const flag = checkedIds.value.indexOf(val) !== -1
  return flag
}

/** 全选文件 */
const changeCheckedAll = (val) => {
  checkedIds.value.splice(0, checkedIds.value.length)
  checkedImgs.value.splice(0, checkedIds.value.length)
  if (val) {
    checkedIds.value = showImgList.value.map((item) => item.id)
    checkedImgs.value = showImgList.value
  }
}

/** 查询分组对应文件列表-翻页 */
const handleSizeChange = (val: number) => {
  queryParams.value.pageSize = val
  handleQuery()
}
const handleCurrentChange = (val: number) => {
  queryParams.value.pageNo = val
  handleQuery()
}

/** 查询分组对应文件列表 */
const handleQuery = async () => {
  const params = {
    ...queryParams.value,
    gid: selectGroupId.value === 9999 ? '' : selectGroupId.value
  }
  const data = await fileUploadApi.getGroupFile(params)
  showImgList.value = data.list
  total.value = data.total
}

/** 删除文件 */
const deleteFile = async () => {
  const ids = checkedIds.value.join(',')
  await fileUploadApi.deleteFile(ids)
  message.success('删除文件成功')
  handleQuery()
}

/** 新增分组 */
const addGroup = (val) => {
  formData.value.name = val === 'add' ? undefined : selectGroupName.value
  dialogGroupVisible.value = true
  dialogGroupTitle.value = val === 'add' ? t('新增分组') : t('修改分组')
  formType.value = val
}

/** 提交分组 */
const submitGroupForm = async () => {
  if (formType.value === 'add') {
    await fileUploadApi.addFileGroup(formData.value)
    message.success('新增分组成功')
    dialogGroupVisible.value = false
    getList()
  } else if (formType.value === 'edit') {
    const params = {
      ...formData.value,
      id: selectGroupId.value
    }
    await fileUploadApi.updateFileGroup(params)
    message.success('修改分组成功')
    dialogGroupVisible.value = false
    getList()
  }
}

/** 删除分组 */
const deleteGroup = async () => {
  await fileUploadApi.deleteFileGroup(selectGroupId.value)
  message.success('删除分组成功')
  getList()
}

/** 移动文件到分组-打开弹窗 */
const openToGroupForm = () => {
  dialogToGroupVisible.value = true
  dialogToGroupTitle.value = t('移动到分组')
}

/** 移动文件到分组 */
const submitToGroupForm = async () => {
  const params = {
    fileIds: checkedIds.value,
    groupId: changeTogroupId.value
  }
  await fileUploadApi.removeToFileGroup(params)
  message.success('移动分组成功')
  dialogToGroupVisible.value = false
  checkedAll.value = false
  changeCheckedAll(false)
  getList()
}

/** 上传文件 */
const uploadFile = async (option) => {
  if (option.file) {
    const data = new FormData()
    const gid = selectGroupId.value === 0 || selectGroupId.value === 9999 ? '' : selectGroupId.value
    data.append('gid', gid)
    data.append('file', option.file)
    await fileUploadApi.updateFile(data)
    getList()
  }
}

/** 更换文件 */
const submitForm = () => {
  if (checkedIds.value) {
    emit('changeImg', checkedImgs.value)
    dialogVisible.value = false
  }
}

/** 预览文件 */
const dialogFileVisible = ref(false)
const dialogFileTitle = ref('')
const dialogFileSrc = ref('')
const dialogFileType = ref('')
const scanFile = (item) => {
  dialogFileVisible.value = true
  dialogFileTitle.value = item.name
  dialogFileSrc.value = item.url
  dialogFileType.value = item.type
}

/** 解决上传文件只允许上传一次的问题 */
const upload = ref()
const handleAvatarSuccess = (res, file) => {
  upload.value.clearFiles() //上传成功之后清除历史记录
}

/** 打开弹窗 */
const open = (scope: any) => {
  dialogVisible.value = true
  dialogTitle.value = t('上传文件')
  getList()
}

/** 查看分组列表 */
const getList = async () => {
  const data = await fileUploadApi.getFileGroup({ pageNo: 1, pageSize: 100 })
  groupList.value = data.list
  handleQuery()
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗
</script>

<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" :width="1200">
    <el-container>
      <el-aside width="220px" class="ql-upload-img">
        <!-- 分组操作 -->
        <div
          style="
            line-height: 50px;
            padding-left: 10px;
            background: -webkit-linear-gradient(top, #ecf5ff, #ffffff);
            border-right: 1px solid var(--el-menu-border-color);
            border-bottom: 1px solid var(--el-menu-border-color);
          "
        >
          <el-button type="primary" link @click="addGroup('add')"><icon-plus />新增</el-button>
          <el-button type="primary" link v-if="isCanDel" @click="addGroup('edit')"
            ><icon-edit />修改</el-button
          >
          <el-button type="primary" link v-if="isCanDel" @click="deleteGroup"
            ><icon-delete />删除</el-button
          >
        </div>
        <!-- 分组列表 -->
        <el-menu default-active="0">
          <el-menu-item index="0" @click="selectGroup(0, '全部')">全部</el-menu-item>
          <el-menu-item index="1" @click="selectGroup(9999, '未分组')">未分组</el-menu-item>
          <el-menu-item
            v-for="(item, index) of groupList"
            :key="index"
            :index="`${index + 2}`"
            @click="selectGroup(item.id, item.name)"
            >{{ item.name }}</el-menu-item
          >
        </el-menu>
      </el-aside>
      <el-main>
        <el-form :model="queryParams" :inline="true">
          <el-form-item>
            <el-input
              v-model="queryParams.name"
              placeholder="请输入文件名称"
              clearable
              class="!w-240px"
              @keyup.enter="handleQuery"
            />
          </el-form-item>
          <el-form-item>
            <el-select
              v-model="queryParams.sortOrder"
              clearable
              class="!w-240px"
              @keyup.enter="handleQuery"
            >
              <el-option value="2" label="上传时间倒序" />
              <el-option value="1" label="上传时间正序" />
              <el-option value="3" label="名称正序" />
              <el-option value="4" label="名称倒序" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <ql-button
              :btnType="'search'"
              :showType="'primary'"
              :text="'搜索'"
              @handle-click="handleQuery"
            />
          </el-form-item>
        </el-form>
        <!-- 上传文件按钮 -->
        <el-upload
          action=""
          ref="upload"
          :limit="1"
          :show-file-list="false"
          :http-request="uploadFile"
          :on-success="handleAvatarSuccess"
          accept=".docx, .xls, .xlsx, .txt, .pdf, .pptx, .gif, .bmp, .jpg, .jpeg, .png, .webp"
        >
          <template #trigger>
            <el-button type="primary">上传文件</el-button>
          </template>
        </el-upload>
        <!-- 文件列表 -->
        <div class="ql-upload-img-main">
          <div
            v-for="(item, index) of showImgList"
            :key="index"
            :class="{ imgbox: true, active: isCheckedImg(item.id) }"
            @click="selectImg(item)"
          >
            <el-link
              class="scan"
              type="primary"
              :href="item.url"
              :underline="false"
              target="_blank"
              @click.stop
              v-if="
                ['pdf', 'txt', 'gif', 'bmp', 'jpg', 'jpeg', 'png', 'webp'].indexOf(item.type) !== -1
              "
            >
              预览
            </el-link>
            <el-link
              class="scan"
              type="primary"
              download
              :href="item.url"
              :underline="false"
              target="_blank"
              @click.stop
              v-else
            >
              下载
            </el-link>

            <!-- 图片 -->
            <el-image
              v-if="['gif', 'bmp', 'jpg', 'jpeg', 'png', 'webp'].indexOf(item.type) !== -1"
              lazy
              :src="item.url"
              class="img"
            />
            <img
              src="@/assets/imgs/noText.jpg"
              alt="photo"
              class="img"
              v-else-if="item.type === 'txt'"
            />
            <img
              src="@/assets/imgs/noExl.jpg"
              alt="photo"
              class="img"
              v-else-if="['xls', 'xlsx'].indexOf(item.type) !== -1"
            />
            <img
              src="@/assets/imgs/noPdf.jpg"
              alt="photo"
              class="img"
              v-else-if="item.type === 'pdf'"
            />
            <img
              src="@/assets/imgs/noDocx.jpg"
              alt="photo"
              class="img"
              v-else-if="item.type === 'docx'"
            />
            <img
              src="@/assets/imgs/noPpt.jpg"
              alt="photo"
              class="img"
              v-else-if="item.type === 'pptx'"
            />
            <img src="@/assets/imgs/noImg.jpg" alt="photo" class="img" v-else />
            <p class="title">{{ item.name }}</p>
          </div>
        </div>
        <!-- 操作按钮 -->
        <div style="display: flex; justify-content: space-between">
          <div style="display: flex; align-items: center">
            <el-checkbox v-model="checkedAll" label="全选" @change="changeCheckedAll" />
            <el-button
              type="primary"
              link
              class="ml-5"
              @click="openToGroupForm"
              v-if="checkedIds.length > 0"
              ><icon-edit />移动</el-button
            >
            <el-button type="primary" link @click="deleteFile" v-if="checkedIds.length > 0"
              ><icon-delete />删除</el-button
            >
          </div>
          <Pagination
            :total="total"
            v-model:page="queryParams.pageNo"
            v-model:limit="queryParams.pageSize"
            @pagination="handleQuery"
          />
        </div>
      </el-main>
    </el-container>
    <template #footer>
      <el-button @click="submitForm" type="primary">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
  <!-- 新增、修改分组弹窗 -->
  <Dialog :title="dialogGroupTitle" v-model="dialogGroupVisible" :width="400">
    <el-form :model="formData" :rules="formRules" label-width="80px">
      <el-form-item label="分组名称" prop="name">
        <el-input v-model="formData.name" placeholder="请输入分组名称" clearable />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitGroupForm" type="primary">确 定</el-button>
      <el-button @click="dialogGroupVisible = false">取 消</el-button>
    </template>
  </Dialog>
  <!-- 移动文件到分组弹窗 -->
  <Dialog :title="dialogToGroupTitle" v-model="dialogToGroupVisible" :width="400">
    <el-form :rules="formRules" label-width="80px">
      <el-form-item label="选择分组" required>
        <el-select v-model="changeTogroupId" clearable class="!w-240px">
          <el-option
            :value="item.id"
            :label="item.name"
            v-for="(item, index) of groupList"
            :key="index"
          />
        </el-select>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitToGroupForm" type="primary">确 定</el-button>
      <el-button @click="dialogToGroupVisible = false">取 消</el-button>
    </template>
  </Dialog>
  <!-- 预览文件 -->
  <Dialog
    :title="dialogFileTitle"
    v-model="dialogFileVisible"
    :showFullscreen="true"
    :fullscreen="false"
  >
    <iframe
      :src="dialogFileSrc"
      width="100%"
      style="height: calc(100vh - 100px); border: none"
      v-if="['pdf'].indexOf(dialogFileType) !== -1"
    ></iframe>
    <iframe
      :src="`${dialogFileSrc}?charset=UTF-8`"
      width="100%"
      style="height: calc(100vh - 100px); border: none"
      v-else-if="['txt'].indexOf(dialogFileType) !== -1"
    ></iframe>
    <div
      style="width: 100%; display: flex; justify-content: center"
      v-else-if="['gif', 'bmp', 'jpg', 'jpeg', 'png', 'webp'].indexOf(dialogFileType) !== -1"
    >
      <img :src="dialogFileSrc" alt="" style="max-width: 100%" />
    </div>
  </Dialog>
</template>
<style lang="scss" scoped>
.ql-upload-img .el-menu {
  min-height: 400px;
}
.ql-upload-img-main {
  display: flex;
  flex-wrap: wrap;
  min-height: 300px;
  margin-bottom: 10px;
  .imgbox {
    width: 100px;
    height: 160px;
    margin: 10px 15px 0 0;
    // overflow: hidden;
    position: relative;
    cursor: pointer;
    &.active::before {
      content: '';
      position: absolute;
      z-index: 2;
      right: 0;
      bottom: 40px;
      width: 40px;
      height: 40px;
      background: url('@/assets/imgs/checked.png');
    }
    .scan {
      position: absolute;
      left: 0;
      top: 0;
      z-index: 1;
      border-radius: calc(var(--el-border-radius-base) - 1px);
      font-size: 12px;
      padding: 5px 11px;
      background-color: var(--el-color-primary-light-9);
      border: var(--el-border);
      border-color: var(--el-color-primary-light-5);
      height: 24px;
      &:hover {
        background-color: var(--el-color-primary);
        border-color: var(--el-color-primary);
        color: white;
      }
    }
    .img {
      width: 100%;
      height: 120px;
      border: 1px solid #f1f1f1;
    }
    .title {
      position: absolute;
      left: 0;
      bottom: 0;
      width: 100%;
      height: 40px;
      overflow: hidden;
      line-height: 1.2;
      text-align: center;
      display: flex;
      justify-content: center;
      align-items: center;
    }
  }}
</style>
