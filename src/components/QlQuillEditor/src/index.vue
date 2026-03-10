<template>
  <div>
    <div ref="editorContainer"></div>
    <div class="resize-handle"></div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch, defineProps, defineEmits } from 'vue'
import Quill from 'quill'
import 'quill/dist/quill.snow.css' // 引入样式

const props = defineProps({
  modelValue: String, // 使用 v-model 时的默认 prop
  options: { type: Object, default: () => ({}) } // 自定义配置
})

const emit = defineEmits(['handleChange'])

const editorContainer = ref(null)
let quill = null

// 初始化编辑器
onMounted(() => {
  const defaultOptions = {
    theme: 'snow',
    modules: {
      toolbar: [
        ['bold', 'italic', 'underline', 'strike'], // 加粗 斜体 下划线 删除线
        ['blockquote', 'code-block'], // 引用  代码块
        [{ header: 1 }, { header: 2 }], // 1、2 级标题
        [{ list: 'ordered' }, { list: 'bullet' }], // 有序、无序列表
        [{ script: 'sub' }, { script: 'super' }], // 上标/下标
        [{ indent: '-1' }, { indent: '+1' }], // 缩进
        [{ direction: 'rtl' }], // 文本方向
        [{ size: [] }], // 字体大小
        [{ header: [1, 2, 3, 4, 5, 6] }], // 标题
        [{ color: [] }, { background: [] }], // 字体颜色、字体背景颜色
        [{ font: [] }], // 字体种类
        [{ align: [] }], // 对齐方式
        ['clean'], // 清除文本格式
        ['image'] // 链接、图片、视频
      ]
    },
    ...props.options
  }

  quill = new Quill(editorContainer.value, defaultOptions)

  // 初始化内容
  quill.root.innerHTML = props.modelValue || ''

  // 监听内容变化
  quill.on('text-change', () => {
    const content = quill.root.innerHTML
    emit('handleChange', content)
  })
})

// 监听外部内容变化
watch(
  () => props.modelValue,
  (newVal) => {
    if (newVal !== quill.root.innerHTML) {
      quill.root.innerHTML = newVal
    }
  }
)
watch(
  () => props.fonts,
  (newFonts) => {
    quill.getModule('toolbar').updateHistory('font', newFonts)
  }
)

// 销毁实例
onBeforeUnmount(() => {
  if (quill) {
    quill.off('text-change') // 移除事件监听
    quill = null
  }
})
</script>
<style lang="scss">
.el-form-item__content > div:first-child {
  height: 100%;
}
.ql-toolbar.ql-snow {
  background: #f9f5f5;
  border-radius: 3px 3px 0 0;
}
.ql-container.ql-snow {
  width: 100%;
  height: calc(100% - 80px);
  border-radius: 0 0 3px 3px;
}
.ql-container {
  resize: vertical;
  overflow: auto;
  min-height: 200px;
}
.resize-handle {
  display: block;
  width: 100%;
  background-color: #f1f1f1;
  border-top: 1px solid #ddd;
  cursor: ns-resize;
  height: 8px;
}
</style>
