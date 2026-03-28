/**
 * 企业级表单组件库 - 类型定义
 * 用于医疗场景的复杂表单处理
 */

// ==================== 基础类型 ====================

/** 表单数据 */
export interface FormData {
  [key: string]: any
}

/** 验证规则 */
export interface ValidationRule {
  /** 是否必填 */
  required?: boolean
  /** 最小长度 */
  minLength?: number
  /** 最大长度 */
  maxLength?: number
  /** 正则表达式 */
  pattern?: RegExp
  /** 自定义验证函数 */
  validator?: (value: any) => boolean | Promise<boolean>
  /** 错误提示消息 */
  message: string
}

/** 表单字段配置 */
export interface FormFieldProps {
  label: string
  required?: boolean
  error?: string
  help?: string
  layout?: 'vertical' | 'horizontal'
  tooltip?: string
}

/** 选项类型 */
export interface SelectOption<T = string | number> {
  label: string
  value: T
  disabled?: boolean
  description?: string
}

// ==================== 医疗场景类型 ====================

/** 医疗表单数据 */
export interface MedicalFormData {
  /** 病情描述 */
  illnessDesc: string
  /** 症状持续时间 */
  illnessTime?: number
  /** 是否就诊过：0-就诊过，1-没就诊过 */
  consultFlag?: 0 | 1
  /** 患者上传的医疗影像 */
  pictures: MedicalImage[]
  /** 其他附件 */
  attachments?: Attachment[]
}

/** 医疗影像 */
export interface MedicalImage {
  url: string
  id?: string
  uploadTime?: number
  name?: string
  type?: 'diagnosis' | 'prescription' | 'report' | 'other'
  size?: number
}

/** 文件附件 */
export interface Attachment {
  url: string
  name: string
  type: string
  size: number
  uploadTime?: number
}

// ==================== 组件属性类型 ====================

/** 单选按钮组件属性 */
export interface RadioBtnProps {
  options: SelectOption[]
  modelValue?: string | number
  disabled?: boolean
  required?: boolean
  size?: 'sm' | 'md' | 'lg'
  type?: 'default' | 'medical'
  label?: string
}

/** 医疗上传组件属性 */
export interface MedicalUploadProps {
  modelValue: MedicalImage[]
  maxCount?: number
  maxSize?: number
  accept?: string
  multiple?: boolean
  uploadText?: string
  disabled?: boolean
  showTip?: boolean
  tipText?: string
  autoUpload?: boolean
}

/** 病情表单属性 */
export interface IllnessFormProps {
  initialData?: Partial<MedicalFormData>
  loading?: boolean
  readonly?: boolean
}

// ==================== 事件类型 ====================

/** 表单验证结果 */
export interface ValidationResult {
  isValid: boolean
  errors: Record<string, string>
  data?: FormData
}

/** 表单上传事件 */
export interface UploadEvent {
  file: File
  progress: number
  uploadedSize: number
  totalSize: number
}

/** 表单提交事件 */
export interface FormSubmitEvent {
  data: FormData
  isValid: boolean
  errors: Record<string, string>
}
