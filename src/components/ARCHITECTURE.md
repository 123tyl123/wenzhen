# 组件库架构设计与最佳实践

## 🏗️ 架构设计思想

### 分层设计

```
企业级应用层（views/）
        ↓
业务组件层（components/Form, Medical）- 预制、高度集成
        ↓
UI基础层（components/UI）- 通用、可复用
        ↓
Vant UI 框架
        ↓
Vue 3 + TypeScript
```

### 核心设计原则

#### 1. **关注点分离（SoC）**

- **组件层**：只负责 UI 渲染和交互
- **Composable 层**：负责业务逻辑（验证、数据管理）
- **Type 层**：提供强类型检查

**示例：表单验证职责分离**

```vue
<!-- 组件层 (CpFormField.vue) -->
<!-- 只负责显示错误提示 -->
<script setup>
defineProps<{ error?: string }>()
</script>

<!-- Composable 层 (useFormValidation.ts) -->
// 负责验证逻辑，不关心 UI
export function useFormValidation(data, rules) {
  // 执行验证，返回错误信息
}

<!-- 使用层 (ConsultIllness.vue) -->
// 连接两者
const { errors, validate } = useFormValidation(form, rules)
```

#### 2. **单一职责原则（SRP）**

每个组件只做一件事：

- `CpFormField` → 只显示表单字段及错误提示
- `CpRadioBtn` → 只处理单选交互
- `CpMedicalUpload` → 只处理医疗图片上传
- `CpIllnessForm` → 组合上述组件的完整病情表单

#### 3. **开闭原则（OCP）**

组件对扩展开放，对修改关闭：

```vue
<!-- CpFormField 通过插槽扩展 -->
<cp-form-field label="自定义字段">
  <slot />  <!-- 接收任何内容 -->
</cp-form-field>

<!-- CpIllnessForm 通过插槽自定义 -->
<cp-illness-form>
  <template #tips>自定义医生提示</template>
  <template #actions>自定义按钮</template>
</cp-illness-form>
```

#### 4. **DRY 原则（Don't Repeat Yourself）**

通过 composables 消除重复代码：

```typescript
// ❌ 不好：每个表单都重复验证逻辑
const formA = ref({})
const errorsA = ref({})
const validate = (field) => { /* ... */ }

// ✅ 好：通过 composable 复用
const { formData, errors, validate } = useFormValidation(data)
```

---

## 🎯 实现模式

### 1. 组件合成模式

**简单组件 + 高级 Composable = 强大的表单系统**

```vue
<!-- 简单单选组件 -->
<CpRadioBtn v-model="value" :options="options" />

<!-- 高级病情表单 = 多个简单组件 +验证逻辑 -->
<CpIllnessForm>
  <CpFormField>
    <CpRadioBtn />  <!-- 包含的简单组件 -->
  </CpFormField>
</CpIllnessForm>
```

### 2. 通用验证模式

```typescript
// 医疗表单通用验证流程
const rules = createMedicalFormRules()

// 1. 初始化验证器
const { errors, validateAll } = useFormValidation(data, { rules })

// 2. 触发验证
const result = await validateAll()

// 3. 检查结果
if (result.isValid) {
  // 提交数据
}
```

### 3. 事件传播模式

```vue
<!-- 事件链：子组件 → 中层组件 → 使用组件 -->
<CpIllnessForm @submit="handleSubmit">
  <!-- 内部 -->
  <CpRadioBtn @change="validate()" />
</CpIllnessForm>

<!-- 最终在使用处处理 -->
<script>
const handleSubmit = (data) => {
  // 处理病情表单提交
}
</script>
```

---

## 📊 数据流向

### 医疗表单数据流

```
用户输入
    ↓
CpFormField 接收输入
    ↓
触发 @blur 或 @change 事件
    ↓
useFormValidation 验证
    ↓
errors 更新，UI 重新渲染
    ↓
用户提交
    ↓
validateAll() 全面验证
    ↓
@submit 事件触发
    ↓
父组件处理提交
    ↓
发送到服务器
```

### 医疗图片上传数据流

```
选择图片
    ↓
CpMedicalUpload 检查大小和数量
    ↓
触发 @before-upload
    ↓
调用上传接口
    ↓
updateModelValue 更新图片列表
    ↓
触发 @after-upload
    ↓
显示成功提示
```

---

## 🔄 状态管理建议

### 表单状态管理

```typescript
// ✅ 组件级别状态（使用 ref）
const { formData, errors, isValid } = useFormValidation(data)

// ✅ 跨页面状态（使用 Pinia）
import { useConsultStore } from '@/stores'
const store = useConsultStore()
store.setIllness(formData.value)  // 保存到全局

// ❌ 避免：混乱的状态管理
// const localForm = ref({})
// const storeForm = store.form
// 两个状态来源会导致同步问题
```

### 表单与 Store 同步

```typescript
// 1. 初始化：从 Store 读取
const initialData = store.consult

// 2. 修改：更新组件状态
const { formData, errors } = useFormValidation(initialData)

// 3. 提交：保存回 Store
const handleSubmit = (data) => {
  store.setIllness(data)  // 保存
  router.push('/next-page')  // 跳转
}
```

---

## 🎨 样式系统

### 设计令牌（Design Tokens）

```scss
// 医疗主题色
--cp-primary: #16c784      // 信任绿
--cp-danger: #e74c3c       // 危险红
--cp-warning: #f0ad4e      // 警告黄

// 医疗优先级指示
--cp-urgent: #d9534f       // 紧急
--cp-normal: #5cb85c       // 普通
--cp-low: #d9edf7          // 低

// 可在所有组件中使用
color: var(--cp-primary);
background: var(--cp-plain);
```

### BEM 命名规范

```scss
// ✅ 好：遵循 BEM
.cp-form-field { }
.cp-form-field__label { }
.cp-form-field__error { }
.cp-form-field--required { }

// ❌ 避免：class 混乱
.form-field { }
.field-error { }
.required-label { }
```

---

## ⚡ 性能优化建议

### 1. 代码分割

```typescript
// 将大组件异步加载
const CpMedicalUpload = defineAsyncComponent(
  () => import('@/components/Medical/CpMedicalUpload.vue')
)
```

### 2. 防抖验证

```typescript
import { useDebounceFn } from '@vueuse/core'

const debouncedValidate = useDebounceFn(
  () => validate('email'),
  500
)

input.addEventListener('input', debouncedValidate)
```

### 3. 计算属性缓存

```vue
<script setup>
// Composable 内部已使用 computed
const { isValid } = useFormValidation(data)  // 自动缓存

// 不需要：
// const isValid = computed(() => Object.keys(errors.value).length === 0)
</script>
```

### 4. 虚拟滚动（长列表）

```vue
<!-- 超过 100 条时使用虚拟滚动 -->
<RecycleScroller
  v-if="items.length > 100"
  :items="items"
  :item-size="60"
/>
<div v-else>
  <div v-for="item in items" :key="item.id">{{ item.name }}</div>
</div>
```

---

## 🧪 测试策略

### 组件测试

```typescript
// CpRadioBtn.spec.ts
import { mount } from '@vue/test-utils'
import CpRadioBtn from '@/components/CpRadioBtn.vue'

describe('CpRadioBtn', () => {
  it('应该在点击时发出 change 事件', () => {
    const wrapper = mount(CpRadioBtn, {
      props: {
        options: [{ label: '选项', value: 1 }],
        modelValue: undefined
      }
    })

    wrapper.find('.item').trigger('click')

    expect(wrapper.emitted('change')).toBeTruthy()
  })
})
```

### Composable 测试

```typescript
// useFormValidation.spec.ts
describe('useFormValidation', () => {
  it('应该正确验证必填字段', async () => {
    const { validate, errors } = useFormValidation(
      { name: '' },
      {
        rules: {
          name: [{ required: true, message: '名字必填' }]
        }
      }
    )

    await validate('name')
    expect(errors.value.name).toBe('名字必填')
  })
})
```

---

## 📚 扩展指南

### 添加新的医疗组件

```
1. 创建组件文件
   src/components/Medical/CpNewComponent.vue

2. 添加类型定义
   src/components/types/form.ts (添加接口)

3. 导出组件
   src/components/index.ts (添加导出)

4. 更新全局类型
   src/types/component.d.ts (添加声明)

5. 编写文档
   src/components/README.md (添加说明)
```

### 添加新的验证规则

```typescript
// 在 src/components/Form/composables/useFormValidation.ts
export const createCustomMedicalRules = () => ({
  idCard: [
    { 
      required: true, 
      message: '身份证号必填' 
    },
    {
      validator: (value) => validateIdCard(value),
      message: '身份证号格式不正确'
    }
  ]
})

// 使用
const { errors } = useFormValidation(data, {
  rules: createCustomMedicalRules()
})
```

---

## 🔐 安全考虑

### 1. 输入验证

```typescript
// 不要信任用户输入
const rules = {
  description: [
    { maxLength: 500, message: '不超过500字' },  // 长度限制
    { 
      validator: (value) => !containsMalicious(value),
      message: '包含不允许的字符'
    }
  ]
}
```

### 2. 文件上传安全

```typescript
// CpMedicalUpload 内部检查
if (file.size > 5 * 1024 * 1024) {
  // 服务器应再次检查
  return false
}

if (!['image/jpeg', 'image/png'].includes(file.type)) {
  // 后端必须验证 MIME 类型
  return false
}
```

### 3. XSS 防护

```vue
<!-- Vue 3 自动转义 -->
<div>{{ userInput }}</div>  <!-- ✅ 安全，自动转义 -->

<!-- 避免 v-html -->
<div v-html="userInput"></div>  <!-- ❌ 不安全 -->
```

---

## 📱 响应式设计

### 断点

```scss
@media (max-width: 600px) {
  .cp-form-field {
    &.layout-horizontal {
      flex-direction: column;  // 小屏幕改为垂直
    }
  }
}
```

### 触摸友好

```scss
// 按钮最小点击区域 44px × 44px
.cp-radio-btn .item {
  min-height: 44px;
  min-width: 44px;
}
```

---

## 🚀 部署建议

### 优化编译

```javascript
// vite.config.ts
export default {
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          // 组件库单独打包
          components: ['src/components/index.ts']
        }
      }
    }
  }
}
```

### 预加载关键组件

```html
<!-- index.html -->
<link rel="preload" as="script" href="/chunks/components.js" />
```

---

## 📊 版本管理

```
当前版本：1.0.0

主版本变化：
- 0.x.x → 1.0.0：重大重构，Breaking Changes
  - 变更：useFormValidation 参数调整
  - 迁移指南：见 MIGRATION.md

小版本增量：
- 1.0.x → 1.1.0：新功能
  - 新增：CpMedicalUpload 组件

补丁版本：
- 1.1.0 → 1.1.1：Bug 修复
  - 修复：表单验证边界情况
```

---

**最后更新：2026年3月**
