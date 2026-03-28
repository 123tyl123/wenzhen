<!-- 表单字段容器组件 -->
<script setup lang="ts">
import { computed } from 'vue'
import type { FormFieldProps } from '../types/form'

interface Props extends FormFieldProps {
  label: string
  required?: boolean
  error?: string
  help?: string
  layout?: 'vertical' | 'horizontal'
  tooltip?: string
}

const props = withDefaults(defineProps<Props>(), {
  layout: 'vertical'
})

const hasError = computed(() => !!props.error)
const showMessage = computed(() => props.error || (props.help && !props.error))
</script>

<template>
  <div class="cp-form-field" :class="[`layout-${layout}`, { error: hasError }]">
    <!-- 标签 -->
    <label class="label">
      <span v-if="required" class="required" aria-label="必填">*</span>
      <span class="label-text">{{ label }}</span>
      <span v-if="tooltip" class="tooltip" :title="tooltip">?</span>
    </label>

    <!-- 内容区 -->
    <div class="content">
      <slot />

      <!-- 错误提示 -->
      <transition name="fade">
        <div v-if="error" class="error-msg" role="alert">
          <span class="icon">!</span>
          {{ error }}
        </div>
      </transition>

      <!-- 帮助文本 -->
      <transition name="fade">
        <div v-if="help && !error" class="help-text">
          <span class="icon">i</span>
          {{ help }}
        </div>
      </transition>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.cp-form-field {
  margin-bottom: 16px;

  &.layout-vertical {
    display: flex;
    flex-direction: column;

    .label {
      margin-bottom: 8px;
    }
  }

  &.layout-horizontal {
    display: flex;
    align-items: flex-start;
    gap: 12px;

    .label {
      min-width: 100px;
      padding-top: 12px;
      text-align: right;
    }

    .content {
      flex: 1;
    }
  }

  .label {
    display: flex;
    align-items: center;
    font-weight: 500;
    color: var(--cp-text1);
    font-size: 14px;

    .required {
      color: var(--cp-primary);
      margin-right: 4px;
      font-weight: 600;
    }

    .tooltip {
      margin-left: 4px;
      padding: 0 4px;
      width: 18px;
      height: 18px;
      line-height: 18px;
      text-align: center;
      background: #e6f7ff;
      color: #1890ff;
      border-radius: 50%;
      font-size: 12px;
      cursor: help;
    }
  }

  .content {
    position: relative;

    :deep(input),
    :deep(textarea),
    :deep(.van-upload),
    :deep(.van-field) {
      width: 100%;
    }
  }

  .error-msg,
  .help-text {
    margin-top: 6px;
    font-size: 12px;
    display: flex;
    align-items: center;
    gap: 4px;

    .icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 16px;
      height: 16px;
      border-radius: 50%;
      font-weight: bold;
      flex-shrink: 0;
    }
  }

  .error-msg {
    color: var(--cp-danger);

    .icon {
      background: var(--cp-danger);
      color: white;
    }
  }

  .help-text {
    color: var(--cp-text3);

    .icon {
      background: #f0f0f0;
      color: var(--cp-text3);
    }
  }

  /* 医疗场景强调样式 */
  &.error {
    :deep(.van-field),
    :deep(input),
    :deep(textarea) {
      border-color: var(--cp-danger) !important;
    }
  }
}

/* 过渡动画 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
