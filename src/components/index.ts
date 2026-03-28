/**
 * 企业级医疗业务组件库 - 统一导出入口
 *
 * 使用方式：
 * import { CpRadioBtn, CpFormField, CpIllnessForm } from '@/components'
 */

// ==================== Form 相关组件 ====================
export { default as CpFormField } from './Form/CpFormField.vue'
export { default as CpIllnessForm } from './Form/CpIllnessForm.vue'

// ==================== Input 相关组件 ====================
export { default as CpRadioBtn } from './CpRadioBtn.vue'

// ==================== Medical 相关组件 ====================
export { default as CpMedicalUpload } from './Medical/CpMedicalUpload.vue'

// ==================== UI 基础组件 ====================
export { default as CpIcon } from './CpIcon.vue'
export { default as CpNavBar } from './CpNavBar.vue'
export { default as CpConsultMore } from './CpConsultMore.vue'
export { default as CpPaySheet } from './CpPaySheet.vue'

// ==================== Composables 导出 ====================
export * from './Form/composables'

// ==================== 类型定义导出 ====================
export type * from './types/form'
