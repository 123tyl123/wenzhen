<!-- 医疗病情表单 - 复杂医疗表单的复用模板 -->
<script setup lang="ts">
import { ref, computed } from 'vue'
import { showToast } from 'vant'
import { useFormValidation, createMedicalFormRules } from '../Form/composables'
import type { ConsultIllness } from '@/types/consult'
import { timeOptions, flagOptions } from '@/services/constants'
import type { MedicalImage, IllnessFormProps } from '../types/form'
import { useDebounce, useClickDebounce } from '../Form/composables'

const { execute: debouncedValidate } = useDebounce((field) => validate(field), 300)

interface Props extends IllnessFormProps {
  initialData?: Partial<ConsultIllness>
  loading?: boolean
  readonly?: boolean
}

interface Emits {
  submit: [data: ConsultIllness]
  cancel: []
}

const props = withDefaults(defineProps<Props>(), {
  loading: false,
  readonly: false
})

const emit = defineEmits<Emits>()

// 初始化表单数据
const initialFormData = {
  illnessDesc: props.initialData?.illnessDesc || '',
  illnessTime: props.initialData?.illnessTime,
  consultFlag: props.initialData?.consultFlag,
  pictures: props.initialData?.pictures || []
}

// 使用表单验证
const { formData, errors, validate, validateAll, isValid } = useFormValidation(initialFormData, {
  rules: createMedicalFormRules(),
  validateOnBlur: true
})

// 是否处于提交中
const isSubmitting = ref(false)

/**
 * 提交表单
 */
const { isAllowed: canSubmit } = useClickDebounce(1000)
const handleSubmit = async () => {
  if (!canSubmit()) {
    return
  }
  // 执行全面验证
  const result = await validateAll()

  if (!result.isValid) {
    showToast('请填写完整且正确的信息')
    return
  }

  isSubmitting.value = true
  try {
    // 触发提交事件
    emit('submit', formData.value as ConsultIllness)
  } finally {
    isSubmitting.value = false
  }
}

/**
 * 取消表单
 */
const handleCancel = () => {
  emit('cancel')
}

/**
 * 表单是否禁用
 */
const formDisabled = computed(() => props.readonly || props.loading || isSubmitting.value)
</script>

<template>
  <form class="cp-illness-form" @submit.prevent="handleSubmit">
    <!-- 医生提示区 -->
    <slot name="tips">
      <div class="form-tips van-hairline--bottom">
        <img class="tip-img" src="@/assets/avatar-doctor.svg" />
        <div class="tip-info">
          <p class="tip-title">在线医生</p>
          <p class="tip-text">请描述你的疾病或症状、是否用药、就诊经历，需要我听过什么样的帮助</p>
          <p class="tip-safe">
            <cp-icon name="consult-safe" />
            <span>内容仅医生可见</span>
          </p>
        </div>
      </div>
    </slot>

    <!-- 表单字段 -->
    <div class="form-content">
      <!-- 病情描述 -->
      <cp-form-field
        label="病情描述"
        required
        :error="errors.illnessDesc"
        help="请详细描述您的症状，至少10个字"
        layout="vertical"
      >
        <van-field
          v-model="formData.illnessDesc"
          type="textarea"
          placeholder="请详细描述您的病情，病情描述不能为空"
          rows="4"
          maxlength="500"
          show-word-limit
          :disabled="formDisabled"
          @click-input="debouncedValidate('illnessDesc')"
          @blur="validate('illnessDesc')"
        />
      </cp-form-field>

      <!-- 症状持续时间 -->
      <cp-form-field label="本次患病多久了?" required :error="errors.illnessTime" layout="vertical">
        <cp-radio-btn
          v-model="formData.illnessTime"
          :options="timeOptions"
          type="medical"
          required
          size="md"
          :disabled="formDisabled"
          @change="debouncedValidate('illnessTime')"
        />
      </cp-form-field>

      <!-- 是否就诊过 -->
      <cp-form-field
        label="此次病情是否去医院就诊过"
        required
        :error="errors.consultFlag"
        layout="vertical"
      >
        <cp-radio-btn
          v-model="formData.consultFlag"
          :options="flagOptions"
          type="medical"
          required
          size="md"
          :disabled="formDisabled"
          @change="debouncedValidate('consultFlag')"
        />
      </cp-form-field>

      <!-- 上传医疗影像 -->
      <cp-form-field
        label="上传影像资料"
        :error="errors.pictures"
        help="支持上传诊疗报告、处方等，最多9张图，最大5MB"
        layout="vertical"
      >
        <cp-medical-upload
          v-model="formData.pictures"
          :max-count="9"
          :disabled="formDisabled"
          accept="image/*"
        />
      </cp-form-field>
    </div>

    <!-- 操作按钮 -->
    <slot name="actions">
      <div class="form-actions">
        <van-button
          type="primary"
          block
          round
          size="large"
          :loading="isSubmitting"
          :disabled="isSubmitting"
          @click="handleSubmit"
        >
          下一步
        </van-button>
        <van-button plain block round size="large" :disabled="isSubmitting" @click="handleCancel">
          取消
        </van-button>
      </div>
    </slot>
  </form>
</template>

<style lang="scss" scoped>
.cp-illness-form {
  padding-top: 46px;
  background: white;

  .form-tips {
    display: flex;
    padding: 15px;
    margin-bottom: 0;

    .tip-img {
      width: 52px;
      height: 52px;
      border-radius: 4px;
      overflow: hidden;
      margin-top: 10px;
      flex-shrink: 0;
    }

    .tip-info {
      flex: 1;
      padding-left: 12px;

      .tip-title {
        font-size: 16px;
        font-weight: 500;
        margin-bottom: 5px;
        color: var(--cp-text1);
      }

      .tip-text {
        padding: 12px;
        background: var(--cp-bg);
        color: var(--cp-text3);
        font-size: 13px;
        margin-bottom: 10px;
        border-radius: 4px;
        line-height: 1.6;
      }

      .tip-safe {
        font-size: 10px;
        color: var(--cp-text3);
        display: flex;
        align-items: center;

        :deep(.cp-icon) {
          font-size: 12px;
          margin-right: 2px;
          flex-shrink: 0;
        }
      }
    }
  }

  .form-content {
    padding: 15px;
    background: white;

    :deep(.van-field) {
      padding: 0;

      &::after {
        border-bottom: none;
      }
    }

    :deep(.cp-form-field) {
      margin-bottom: 20px;

      &:last-child {
        margin-bottom: 0;
      }
    }
  }

  .form-actions {
    padding: 15px;
    gap: 10px;
    display: flex;
    flex-direction: column;
    margin-bottom: 30px;

    // :deep(.van-button) {
    //   font-size: 16px;
    //   height: 44px;
    //   border-radius: 8px;

    //   &--disabled {
    //     opacity: 0.6;
    //   }
    // }
  }
}

@media (max-width: 600px) {
  .cp-illness-form {
    .form-tips {
      flex-direction: column;
      padding: 12px;

      .tip-img {
        align-self: center;
        margin-top: 0;
        margin-bottom: 12px;
      }

      .tip-info {
        padding-left: 0;
      }
    }

    .form-content {
      padding: 12px;
    }

    .form-actions {
      padding: 12px;
    }
  }
}
</style>
