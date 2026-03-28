<!-- 医疗影像上传组件 -->
<script setup lang="ts">
import { ref, computed } from 'vue'
import { showToast } from 'vant'
import { uploadImage } from '@/services/consult'
import type { UploaderAfterRead, UploaderFileListItem } from 'vant/lib/uploader/types'
import type { MedicalImage, MedicalUploadProps } from '../types/form'

interface Props extends MedicalUploadProps {
  modelValue: MedicalImage[]
  maxCount?: number
  maxSize?: number
}

const props = withDefaults(defineProps<Props>(), {
  maxCount: 9,
  maxSize: 5 * 1024 * 1024,
  accept: 'image/*',
  uploadText: '上传图片',
  showTip: true,
  tipText: '上传内容仅医生可见,最多9张图,最大5MB'
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: MedicalImage[]): void
  (e: 'before-upload', file: File): void
  (e: 'after-upload', image: MedicalImage): void
  (e: 'upload-error', error: string): void
}>()

// 本地文件列表（用于 van-uploader）
const fileList = ref<UploaderFileListItem[]>(
  props.modelValue.map((img) => ({
    url: img.url,
    file: undefined
  }))
)

// 上传中的文件
const uploadingFiles = ref<Set<string>>(new Set())

/**
 * 文件选择后的处理
 */
const handleAfterRead: UploaderAfterRead = (item) => {
  if (Array.isArray(item)) return
  if (!item.file) return

  // 检查数量限制
  if (props.modelValue.length >= props.maxCount) {
    showToast(`最多上传${props.maxCount}张图片`)
    return
  }

  // 检查文件大小
  if (item.file.size > props.maxSize) {
    showToast(`文件大小不能超过${(props.maxSize / 1024 / 1024).toFixed(0)}MB`)
    return
  }

  // 触发上传前事件
  emit('before-upload', item.file)

  // 开始上传
  item.status = 'uploading'
  item.message = '上传中...'

  const fileId = Math.random().toString(36).substring(2, 11)
  uploadingFiles.value.add(fileId)

  uploadImage(item.file)
    .then((res) => {
      // 更新文件状态
      item.status = 'done'
      item.message = undefined
      item.url = res.data.url

      // 构建医疗影像对象
      const medicalImage: MedicalImage = {
        url: res.data.url,
        id: res.data.id,
        uploadTime: Date.now(),
        name: item.file?.name,
        type: 'diagnosis',
        size: item.file?.size
      }

      // 更新表单数据
      const newImages = [...props.modelValue, medicalImage]
      emit('update:modelValue', newImages)
      emit('after-upload', medicalImage)

      showToast('上传成功')
    })
    .catch((err) => {
      item.status = 'failed'
      item.message = '上传失败'
      const errorMsg = err?.message || '上传失败，请重试'
      emit('upload-error', errorMsg)
      showToast(errorMsg)
    })
    .finally(() => {
      uploadingFiles.value.delete(fileId)
    })
}

/**
 * 删除图片处理
 */
const handleDeleteImg = (item: UploaderFileListItem) => {
  const newImages = props.modelValue.filter((pic) => pic.url !== item.url)
  emit('update:modelValue', newImages)
}

/**
 * 是否处于上传中
 */
const isUploading = computed(() => uploadingFiles.value.size > 0)

/**
 * 是否处于禁用状态
 */
const isDisabled = computed(() => props.disabled || isUploading.value)

/**
 * 是否显示提示文本
 */
const shouldShowTip = computed(() => props.showTip && props.modelValue.length === 0)

// 监听 modelValue 变化，同步到本地文件列表
function syncFileList() {
  fileList.value = props.modelValue.map((img) => ({
    url: img.url,
    file: undefined
  }))
}

// 初始化和监听
syncFileList()
</script>

<template>
  <div class="cp-medical-upload">
    <!-- 上传器 -->
    <van-uploader
      v-model="fileList"
      :upload-icon="isUploading ? undefined : 'photo-o'"
      :upload-text="uploadText"
      :max-count="maxCount"
      :max-size="maxSize"
      :after-read="handleAfterRead"
      @delete="handleDeleteImg"
      :disabled="isDisabled"
      :accept="accept"
      class="uploader"
    />

    <!-- 提示文本 -->
    <p v-if="shouldShowTip" class="tip">
      <van-icon name="info-o" />
      {{ tipText }}
    </p>

    <!-- 上传统计 -->
    <div v-if="modelValue.length > 0" class="upload-stats">
      <span class="count">已上传 {{ modelValue.length }}/{{ maxCount }} 张图片</span>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.cp-medical-upload {
  .uploader {
    :deep() {
      .van-uploader {
        &__preview {
          &-delete {
            left: -6px;
            top: -6px;
            border-radius: 50%;
            background-color: var(--cp-primary);
            width: 20px;
            height: 20px;
            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);

            &-icon {
              transform: scale(0.9) translate(-22%, 22%);
            }
          }

          &-image {
            border-radius: 8px;
            overflow: hidden;
            border: 1px solid #f0f0f0;
            transition: var(--cp-transition);

            &:hover {
              box-shadow: 0 2px 8px rgba(0, 0, 0, 0.12);
            }
          }
        }

        &__upload {
          border-radius: 8px;
          border: 1px dashed #d9d9d9;
          transition: var(--cp-transition);

          &:hover:not(.van-button--disabled) {
            border-color: var(--cp-primary);
            background-color: var(--cp-plain);
          }
        }

        &__upload-icon {
          color: var(--cp-text3);
          font-size: 28px;
        }

        &__upload-text {
          margin-top: 8px;
          font-size: 14px;
          color: var(--cp-text2);
        }
      }
    }
  }

  .tip {
    margin-top: 12px;
    padding: 8px 12px;
    background-color: #f0f9ff;
    border-left: 3px solid var(--cp-primary);
    color: var(--cp-text3);
    font-size: 12px;
    display: flex;
    align-items: center;
    gap: 6px;
    border-radius: 4px;

    :deep(.van-icon) {
      font-size: 14px;
      color: var(--cp-primary);
      flex-shrink: 0;
    }
  }

  .upload-stats {
    margin-top: 8px;
    text-align: right;

    .count {
      font-size: 12px;
      color: var(--cp-text3);
    }
  }
}
</style>
