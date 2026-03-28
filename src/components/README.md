# 企业级医疗业务组件库文档

## 📚 概述

基于 Vant UI 二次封装的企业级医疗业务组件库，为复杂医疗表单场景提供高效复用解决方案。

### 核心特性

✅ **统一表单验证系统** - 医疗场景专用验证规则  
✅ **类型安全** - 完整的 TypeScript 类型支持  
✅ **可访问性** - ARIA 标准支持，无障碍友好  
✅ **易于复用** - 预制医疗表单和通用 composables  
✅ **性能优化** - 异步验证、虚拟滚动支持  

---

## 🚀 快速开始

### 基础导入

```typescript
// 直接导入需要的组件
import { 
  CpFormField, 
  CpIllnessForm, 
  CpMedicalUpload,
  CpRadioBtn,
  useFormValidation 
} from '@/components'
```

### 简单使用示例

```vue
<!-- 单个组件使用 -->
<template>
  <cp-radio-btn
    v-model="selectedValue"
    :options="[
      { label: '选项1', value: 1 },
      { label: '选项2', value: 2 }
    ]"
    type="medical"
  />
</template>

<script setup>
import { ref } from 'vue'
import { CpRadioBtn } from '@/components'

const selectedValue = ref(1)
</script>
```

---

## 📦 组件库清单

### 表单组件 (Form)

#### **CpFormField** - 表单字段容器

用于包装表单输入，提供标签、错误提示、帮助文本。

```vue
<CpFormField
  label="病情描述"
  required
  error="病情描述不能为空"
  help="请详细描述您的症状，至少10个字"
  layout="vertical"
>
  <input v-model="formData.description" />
</CpFormField>
```

**属性：**
- `label: string` - 字段标签
- `required?: boolean` - 是否必填
- `error?: string` - 错误提示
- `help?: string` - 帮助文本
- `layout?: 'vertical' | 'horizontal'` - 布局方式
- `tooltip?: string` - 工具提示

#### **CpIllnessForm** - 病情表单（预制）

医疗场景的完整病情表单，包含：
- 病情描述文本区
- 症状时长选择
- 是否就诊过选择
- 医疗影像上传

```vue
<CpIllnessForm
  :initial-data="store.consult"
  :loading="isSubmitting"
  @submit="handleSubmit"
  @cancel="handleCancel"
/>
```

**事件：**
- `@submit(data: ConsultIllness)` - 表单提交
- `@cancel()` - 取消操作

**插槽：**
- `#tips` - 自定义医生提示区
- `#actions` - 自定义操作按钮

### 输入组件 (Input)

#### **CpRadioBtn** - 单选按钮组

医疗场景优化的单选按钮，支持多种样式和尺寸。

```vue
<CpRadioBtn
  v-model="form.consultFlag"
  :options="[
    { label: '就诊过', value: 0, description: '已去医院就医' },
    { label: '没就诊过', value: 1, description: '未去医院就医' }
  ]"
  type="medical"
  size="lg"
  required
/>
```

**属性：**
- `v-model: string | number` - 绑定值
- `options: SelectOption[]` - 选项列表
- `type?: 'default' | 'medical'` - 样式类型
- `size?: 'sm' | 'md' | 'lg'` - 尺寸
- `required?: boolean` - 是否必填
- `disabled?: boolean` - 是否禁用

**事件：**
- `@update:modelValue(value)` - 值变更
- `@change(value)` - 值变更（同时触发）

### 医疗组件 (Medical)

#### **CpMedicalUpload** - 医疗影像上传

专为医疗场景设计的图片上传组件，支持进度提示和类型标记。

```vue
<CpMedicalUpload
  v-model="form.pictures"
  :max-count="9"
  :max-size="5 * 1024 * 1024"
  accept="image/*"
  tip-text="最多上传9张图片，单张不超过5MB"
/>
```

**属性：**
- `v-model: MedicalImage[]` - 医疗影像列表
- `maxCount?: number` - 最大上传数（默认9）
- `maxSize?: number` - 单文件最大字节数
- `accept?: string` - 接受的文件类型
- `uploadText?: string` - 上传按钮文案
- `showTip?: boolean` - 显示提示（默认true）
- `tipText?: string` - 提示文本内容
- `disabled?: boolean` - 禁用上传

**事件：**
- `@update:modelValue(images)` - 图片列表变更
- `@before-upload(file)` - 上传前
- `@after-upload(image)` - 上传成功
- `@upload-error(error)` - 上传失败

---

## 🔧 Composables（可复用逻辑）

### **useFormValidation** - 表单验证

提供完整的表单验证能力，支持异步验证。

```typescript
const { 
  formData, 
  errors, 
  validate, 
  validateAll,
  isValid,
  isDirty,
  setFieldValue,
  setFieldError,
  reset
} = useFormValidation(
  { name: '', email: '' },
  {
    rules: {
      name: [{ required: true, message: '姓名不能为空' }],
      email: [{ 
        required: true, 
        pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        message: '邮箱格式不正确'
      }]
    },
    validateOnBlur: true
  }
)

// 使用
const handleSubmit = async () => {
  const result = await validateAll()
  if (result.isValid) {
    // 提交数据
  }
}

// 单字段验证
validate('name')

// 设置字段值
setFieldValue('name', 'John')

// 重置表单
reset()
```

**返回值：**
- `formData: Ref<FormData>` - 表单数据
- `errors: Ref<Record<string, string>>` - 错误信息
- `touched: Ref<Record<string, boolean>>` - 已触碰字段
- `validating: Ref<boolean>` - 验证中状态
- `isValid: ComputedRef<boolean>` - 是否全部有效
- `isDirty: ComputedRef<boolean>` - 是否有字段被修改
- `validate(field: string)` - 验证单字段
- `validateAll()` - 验证全表单
- `reset()` - 重置表单
- `setFieldValue(field, value)` - 设置字段值
- `setFieldError(field, error)` - 设置字段错误
- `markFieldTouched(field)` - 标记字段为已触碰

### 医疗验证规则预设

```typescript
import { createMedicalFormRules, createMedicalImageRules } from '@/components'

// 病情表单规则
const medicalRules = createMedicalFormRules()
// 输出：
// {
//   illnessDesc: [{ required, minLength: 10, maxLength: 500 }],
//   illnessTime: [{ required }],
//   consultFlag: [{ required }]
// }

// 图片验证规则
const imageRules = createMedicalImageRules()
```

---

## 📝 类型定义

### 核心类型

```typescript
// SelectOption - 选项类型
export interface SelectOption<T = string | number> {
  label: string
  value: T
  disabled?: boolean
  description?: string  // 医疗场景帮助文本
}

// MedicalImage - 医疗影像
export interface MedicalImage {
  url: string
  id?: string
  uploadTime?: number
  name?: string
  type?: 'diagnosis' | 'prescription' | 'report' | 'other'
  size?: number
}

// ConsultIllness - 病情表单数据
export interface ConsultIllness {
  illnessDesc: string          // 病情描述
  illnessTime?: number         // 症状时长
  consultFlag?: 0 | 1          // 是否就诊过
  pictures: MedicalImage[]     // 医疗影像
}
```

---

## 🎨 最佳实践

### 1. 医疗表单验证

```vue
<script setup>
import { useFormValidation, createMedicalFormRules } from '@/components'

const { formData, errors, validateAll } = useFormValidation(
  { 
    illnessDesc: '',
    illnessTime: undefined,
    consultFlag: undefined,
    pictures: []
  },
  {
    rules: createMedicalFormRules(),
    validateOnBlur: true
  }
)

const handleSubmit = async () => {
  const result = await validateAll()
  if (result.isValid) {
    // 提交数据到服务器
    await submitConsultation(result.data)
  }
}
</script>

<template>
  <cp-illness-form
    :initial-data="initialData"
    @submit="handleSubmit"
  />
</template>
```

### 2. 自定义表单

```vue
<template>
  <form @submit.prevent="handleSubmit" class="custom-form">
    <!-- 病人姓名 -->
    <cp-form-field
      label="患者姓名"
      required
      :error="errors.patientName"
    >
      <input
        v-model="formData.patientName"
        @blur="validate('patientName')"
      />
    </cp-form-field>

    <!-- 症状选择 -->
    <cp-form-field
      label="主要症状"
      required
      :error="errors.symptoms"
    >
      <cp-radio-btn
        v-model="formData.symptom"
        :options="symptomOptions"
        type="medical"
      />
    </cp-form-field>

    <!-- 病情照片 -->
    <cp-form-field label="参考图片">
      <cp-medical-upload v-model="formData.images" />
    </cp-form-field>

    <!-- 提交 -->
    <button type="submit" :disabled="!isValid">
      提交
    </button>
  </form>
</template>

<script setup>
import {
  CpFormField,
  CpRadioBtn,
  CpMedicalUpload,
  useFormValidation
} from '@/components'

const { formData, errors, validate, validateAll, isValid } = useFormValidation(
  {
    patientName: '',
    symptom: '',
    images: []
  },
  {
    rules: {
      patientName: [{ required: true, minLength: 2 }],
      symptom: [{ required: true }]
    }
  }
)

const symptomOptions = [
  { label: '发热', value: 'fever' },
  { label: '咳嗽', value: 'cough' },
  { label: '腹泻', value: 'diarrhea' }
]

const handleSubmit = async () => {
  const result = await validateAll()
  if (result.isValid) {
    console.log('提交数据:', result.data)
  }
}
</script>
```

### 3. 医疗数据类型化

```typescript
// 扩展医疗表单类型
export interface ExtendedConsultIllness extends ConsultIllness {
  patientId: string
  departmentId: string
  attachments: Attachment[]
}

// 在 composable 中使用
const { formData, validateAll } = useFormValidation<ExtendedConsultIllness>(
  initialData,
  { rules: customRules }
)
```

### 4. 无障碍友好的表单

组件库内置 ARIA 支持，无需特殊配置：

```vue
<!-- 自动生成的 ARIA 属性 -->
<cp-radio-btn
  aria-label="选择症状持续时间"
  :options="timeOptions"
/>
<!-- 内部生成：
  role="radio"
  aria-checked="true"
  aria-label="选择 一周内"
-->
```

---

## 🔍 常见问题

### Q: 如何自定义验证规则？

```typescript
const customRules = {
  phone: [
    { required: true, message: '电话不能为空' },
    { 
      pattern: /^1[3-9]\d{9}$/,
      message: '请输入有效的手机号'
    },
    {
      validator: async (value) => {
        // 异步验证：检查号码是否已注册
        const result = await checkPhoneExists(value)
        return !result.exists
      },
      message: '该手机号已被注册'
    }
  ]
}
```

### Q: 如何处理大量图片上传？

```vue
<CpMedicalUpload
  v-model="images"
  :max-count="20"
  @after-upload="handleImageUploaded"
  @upload-error="handleUploadError"
/>
```

### Q: 表单如何与后端交互？

```typescript
const handleSubmit = async (data: ConsultIllness) => {
  try {
    showLoadingToast('提交中...')
    const response = await submitIllnessForm(data)
    showToast('提交成功')
    // 存储数据或跳转
    store.setIllness(response.data)
  } catch (error) {
    showToast(`提交失败: ${error.message}`)
  }
}
```

---

## 📊 组件库文件结构

```
src/components/
├── Form/
│   ├── CpFormField.vue              # 表单字段容器
│   ├── CpIllnessForm.vue            # 病情表单
│   └── composables/
│       ├── useFormValidation.ts     # 表单验证逻辑
│       └── index.ts                 # 导出入口
├── Medical/
│   └── CpMedicalUpload.vue          # 医疗上传
├── Input/
│   └── CpRadioBtn.vue               # 单选按钮（已优化）
├── types/
│   └── form.ts                      # 类型定义
├── CpIcon.vue                       # 图标组件
├── CpNavBar.vue                     # 导航栏
├── index.ts                         # 统一导出入口
└── ...其他组件
```

---

## 🚀 性能优化建议

1. **异步加载组件**
   ```typescript
   const CpMedicalUpload = defineAsyncComponent(
     () => import('@/components/Medical/CpMedicalUpload.vue')
   )
   ```

2. **虚拟滚动大列表**
   - 对于超过 100 条记录的列表，考虑使用虚拟滚动

3. **防抖验证**
   ```typescript
   import { useDebounceFn } from '@vueuse/core'
   
   const debouncedValidate = useDebounceFn(
     () => validate('email'),
     500
   )
   ```

---

## 📞 技术支持

遇到问题？检查：
- 是否正确导入了组件和 types
- 是否提供了所有必需 props
- 浏览器控制台是否有错误信息
- 类型定义是否完整

---

**最后更新：2026年3月**  
**版本：1.0.0**
