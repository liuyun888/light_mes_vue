<template>
  <div class="page-wrapper min-h-screen w-full bg-[#f2f4f8] relative overflow-x-hidden pb-20">
    <div
      class="fixed inset-0 z-0 hidden md:block pc-bg-pattern opacity-60 pointer-events-none"
    ></div>

    <div
      class="absolute top-0 left-0 w-full h-[260px] bg-gradient-to-b from-[#2563eb] to-[#3b82f6] rounded-b-[35%] z-0 shadow-lg md:hidden"
    >
      <div class="absolute top-12 left-8 w-2 h-2 bg-white/40 rounded-full animate-pulse"></div>
      <div class="absolute top-28 right-10 w-4 h-4 bg-white/20 rounded-full"></div>
    </div>

    <div class="relative z-10 w-full px-5 pt-16 md:pt-24 mx-auto md:w-[640px]">
      <div class="text-center mb-16 animate__animated animate__fadeInDown">
        <h1
          class="text-xl md:text-3xl font-bold text-white md:text-gray-800 tracking-wider mb-2 drop-shadow-md md:drop-shadow-none"
        >
          官方授权查验
        </h1>
      </div>

      <el-card
        class="border-none shadow-xl rounded-2xl overflow-visible mb-8 bg-white/95 backdrop-blur-sm animate__animated animate__fadeInUp"
      >
        <div class="p-5 md:p-8">
          <el-form
            :model="queryForm"
            :rules="rules"
            ref="queryFormRef"
            @submit.prevent="handleSearch"
          >
            <el-form-item prop="certNo" class="mb-0">
              <el-input
                v-model="queryForm.certNo"
                placeholder="请输入授权编号 (例如: AUTH-8888)"
                clearable
                class="search-input-lg"
                @keyup.enter="handleSearch"
              >
                <template #prefix>
                  <span class="i-ep-search text-xl text-gray-400 ml-1"></span>
                </template>
              </el-input>
            </el-form-item>

            <div class="mt-6">
              <el-button
                type="primary"
                class="w-full"
                :size="16"
                :loading="loading"
                @click="handleSearch"
              >
                立即查询
              </el-button>
            </div>
          </el-form>
        </div>
      </el-card>
    </div>
    <Dialog title="授权证书查看" v-model="dialogVisible" width="90%" :fullscreen="false">
      <div>
        <el-image :src="url" :preview-src-list="srcList" show-progress>
          <template #viewer-error="{ activeIndex, src }">
            <div class="image-slot viewer-error">
              <el-icon><icon-picture /></el-icon>
              <span>
                this is viewer-error slot. current index: {{ activeIndex }}. src:
                {{ src }}
              </span>
            </div>
          </template>
        </el-image>
      </div>
    </Dialog>

    <el-image-viewer
      v-if="showPreview"
      show-progress
      :url-list="srcList"
      @close="showPreview = false"
    >
      <template #viewer-error="{ activeIndex, src }">
        <div class="image-slot viewer-error">
          <el-icon><icon-picture /></el-icon>
          <span>
            this is viewer-error slot. current index: {{ activeIndex }}. src:
            {{ src }}
          </span>
        </div>
      </template>
    </el-image-viewer>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { AuthorizationApi, AuthorizationGenerateVO } from '@/api/authorization/authorizationReview'

const route = useRoute()
const loading = ref(false)
const queryFormRef = ref()
const result = ref<AuthorizationGenerateVO>({
  fileName: '',
  fileUrl: '',
  userName: ''
})

const dialogVisible = ref(false)

const showPreview = ref(false)
const srcList = ref<string[]>([])
const url = ref('')

const queryForm = reactive({
  certNo: ''
})

const rules = {
  certNo: [{ required: true, message: '请输入授权编号', trigger: 'blur' }]
}

const handleSearch = async () => {
  if (!queryFormRef.value) return

  await queryFormRef.value.validate(async (valid: boolean) => {
    if (valid) {
      loading.value = true

      try {
        const res: any = await AuthorizationApi.authorizationCheck({
          authorizationCode: queryForm.certNo
        })

        if (res) {
          ElMessageBox.alert(
            `授权编码有效且正确 <strong>${res}</strong> 授权信息真实。`,
            '验证通过',
            {
              showClose: false,
              showConfirmButton: true,
              confirmButtonText: '确定',
              type: 'success',
              center: true,
              dangerouslyUseHTMLString: true
            }
          )
        } else {
          // 失败
          ElMessageBox.alert(``, '授权编码不存在', {
            showClose: false,
            showConfirmButton: false,
            showCancelButton: true,
            cancelButtonText: '关闭',
            type: 'error',
            center: true
          })
        }
      } catch (error) {
        // 失败
        ElMessageBox.alert(``, '授权编码不存在', {
          showClose: false,
          showConfirmButton: false,
          showCancelButton: true,
          cancelButtonText: '关闭',
          type: 'error',
          center: true
        })
      } finally {
        loading.value = false
      }
    }
  })
}

onMounted(() => {
  const generateCode = route.query.generateCode
  if (generateCode) {
    queryForm.certNo = generateCode as string
    // handleSearch()
  }
})
</script>

<style lang="scss" scoped>
/* PC 背景纹理 */
.pc-bg-pattern {
  background-image:
    linear-gradient(#e2e8f0 1px, transparent 1px),
    linear-gradient(90deg, #e2e8f0 1px, transparent 1px);
  background-size: 32px 32px;
}

/* 搜索框定制 */
:deep(.search-input-lg .el-input__wrapper) {
  // padding: 6px 15px;
  height: 42px;
  border-radius: 12px;
  background-color: #f8fafc;
  box-shadow: 0 0 0 1px #cbd5e1 inset !important;
  transition: all 0.3s;

  &:hover {
    background-color: #fff;
    box-shadow: 0 0 0 1px #93c5fd inset !important;
  }

  &.is-focus {
    background-color: #fff;
    box-shadow: 0 0 0 2px #2563eb inset !important;
  }
}

/* 纸质纹理 */
.cert-paper {
  background-color: #fffef9;
  background-image: url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23d4c5a0' fill-opacity='0.08'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E");
}

/* 盖章动画 */
@keyframes stampIn {
  0% {
    opacity: 0;
    transform: scale(3) rotate(20deg);
  }
  100% {
    opacity: 0.8;
    transform: scale(1) rotate(-20deg);
  }
}
.animate-stamp {
  animation: stampIn 0.4s cubic-bezier(0.5, 0, 0.75, 0) forwards;
  animation-delay: 0.3s;
  opacity: 0;
}

/* 字体优化 */
.font-serif {
  font-family: 'Songti SC', 'SimSun', 'Times New Roman', serif;
}
</style>
