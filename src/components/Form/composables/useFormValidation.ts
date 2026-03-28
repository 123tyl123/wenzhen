/**
 * 表单验证 Composable
 * 提供统一的医疗表单验证逻辑
 */

import { ref, computed, reactive } from 'vue'
import type { FormData, ValidationRule, ValidationResult } from '@/components/types/form'

interface UseFormValidationOptions {
  /** 验证规则定义 */
  rules?: Record<string, ValidationRule[]>
  /** 初始化时是否验证 */
  validateOnInit?: boolean
  /** 失焦时是否验证 */
  validateOnBlur?: boolean
}

/**
 * 表单验证 Composable
 * @param initialData 初始表单数据
 * @param options 选项配置
 * @returns 表单验证相关的响应式数据和方法
 */
export function useFormValidation(initialData: FormData, options: UseFormValidationOptions = {}) {
  const { rules = {}, validateOnInit = false, validateOnBlur = true } = options

  // 表单数据
  const formData = ref<FormData>({ ...initialData })

  // 错误信息
  const errors = ref<Record<string, string>>({})

  // 已触碰字段（用于控制何时显示错误）
  const touched = ref<Record<string, boolean>>({})

  // 验证中状态
  const validating = ref(false)

  /**
   * 单字段验证
   */
  const validate = async (field: string): Promise<boolean> => {
    const fieldRules = rules[field]
    if (!fieldRules || fieldRules.length === 0) {
      delete errors.value[field]
      return true
    }

    const value = formData.value[field]

    for (const rule of fieldRules) {
      // 检查必填
      if (rule.required) {
        if (value === undefined || value === null || value === '') {
          errors.value[field] = rule.message
          return false
        }
      }

      // 如果值为空且不是必填，跳过其他验证
      if (!rule.required && (value === undefined || value === null || value === '')) {
        delete errors.value[field]
        return true
      }

      // 检查最小长度
      if (rule.minLength && String(value).length < rule.minLength) {
        errors.value[field] = rule.message
        return false
      }

      // 检查最大长度
      if (rule.maxLength && String(value).length > rule.maxLength) {
        errors.value[field] = rule.message
        return false
      }

      // 检查正则匹配
      if (rule.pattern && !rule.pattern.test(String(value))) {
        errors.value[field] = rule.message
        return false
      }

      // 自定义验证函数
      if (rule.validator) {
        const result = await rule.validator(value)
        if (!result) {
          errors.value[field] = rule.message
          return false
        }
      }
    }

    delete errors.value[field]
    return true
  }

  /**
   * 全表单验证
   */
  const validateAll = async (): Promise<ValidationResult> => {
    validating.value = true
    try {
      const fieldKeys = Object.keys(rules)
      const results = await Promise.all(fieldKeys.map((field) => validate(field)))

      const isValid = results.every((result) => result)

      return {
        isValid,
        errors: { ...errors.value },
        data: isValid ? { ...formData.value } : undefined
      }
    } finally {
      validating.value = false
    }
  }

  /**
   * 重置表单
   */
  const reset = () => {
    formData.value = { ...initialData }
    errors.value = {}
    touched.value = {}
  }

  /**
   * 清空错误
   */
  const clearErrors = () => {
    errors.value = {}
  }

  /**
   * 设置字段错误
   */
  const setFieldError = (field: string, error: string) => {
    errors.value[field] = error
  }

  /**
   * 设置表单数据
   */
  const setFieldValue = (field: string, value: any) => {
    formData.value[field] = value
  }

  /**
   * 标记字段为已触碰
   */
  const markFieldTouched = (field: string) => {
    touched.value[field] = true
  }

  /**
   * 是否所有校验通过
   */
  const isValid = computed(() => Object.keys(errors.value).length === 0)

  /**
   * 是否有任何字段被触碰
   */
  const isDirty = computed(() => Object.keys(touched.value).length > 0)

  /**
   * 失焦事件处理（可选）
   */
  const handleBlur = (field: string) => {
    markFieldTouched(field)
    if (validateOnBlur) {
      validate(field)
    }
  }

  return {
    // 数据
    formData,
    errors,
    touched,
    validating,

    // 计算属性
    isValid,
    isDirty,

    // 方法
    validate,
    validateAll,
    reset,
    clearErrors,
    setFieldError,
    setFieldValue,
    markFieldTouched,
    handleBlur
  }
}

/**
 * 创建医疗表单验证规则
 * 预定义的医疗场景验证规则
 */
export const createMedicalFormRules = () => ({
  illnessDesc: [
    {
      required: true,
      message: '病情描述不能为空'
    },
    {
      minLength: 10,
      message: '病情描述至少10个字符'
    },
    {
      maxLength: 500,
      message: '病情描述不超过500字'
    }
  ],
  illnessTime: [
    {
      required: true,
      message: '请选择症状持续时间'
    }
  ],
  consultFlag: [
    {
      required: true,
      message: '请选择是否已经就诊'
    }
  ]
})

/**
 * 创建医疗图片验证规则
 */
export const createMedicalImageRules = () => ({
  pictures: [
    {
      required: false,
      validator: (value: any[]) => {
        // 图片数量限制
        if (Array.isArray(value) && value.length > 9) {
          return false
        }
        return true
      },
      message: '最多上传9张图片'
    }
  ]
})
