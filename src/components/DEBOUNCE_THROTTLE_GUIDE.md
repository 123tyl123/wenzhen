# 防抖/节流优化指南

## 📊 完整优化方案

### 1️⃣ 表单验证防抖 ⭐⭐⭐

**问题：** 用户快速输入或切换选项时，频繁调用验证函数

**方案：** 在 `useFormValidation` 中集成防抖

```typescript
// composables/useFormValidation.ts 中的改进
import { useDebounce } from './useDebounceThrottle'

export function useFormValidation(initialData, options = {}) {
  const { validate } = // ... 原有逻辑
  
  // 为 validate 添加防抖
  const { execute: debouncedValidate } = useDebounce(
    (field: string) => validate(field),
    300  // 300ms 延迟
  )
  
  return {
    // ...
    debouncedValidate  // 导出防抖版本的验证
  }
}
```

**使用示例：**

```vue
<script setup lang="ts">
import { useFormValidation } from '@/components'

const { formData, errors, debouncedValidate, validate } = useFormValidation(
  data,
  { rules: createMedicalFormRules() }
)
</script>

<template>
  <!-- 快速输入时用防抖版本 -->
  <van-field
    v-model="formData.illnessDesc"
    @input="debouncedValidate('illnessDesc')"  <!-- 防抖 -->
    @blur="validate('illnessDesc')"             <!-- 失焦时立即验证 -->
  />

  <!-- 单选题用防抖 -->
  <cp-radio-btn
    v-model="formData.illnessTime"
    @change="debouncedValidate('illnessTime')"
  />
</template>
```

---

### 2️⃣ 提交按钮防抖 ⭐⭐⭐

**问题：** 用户快速点击提交按钮导致多次提交

**方案 A：使用 disabled 状态（推荐）**

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { useClickDebounce } from '@/components'

const isSubmitting = ref(false)
const { isAllowed } = useClickDebounce(1000)  // 1秒内只能提交一次

const handleSubmit = async () => {
  // 检查是否允许提交
  if (!isAllowed()) {
    console.log('请勿重复提交')
    return
  }
  
  isSubmitting.value = true
  try {
    // 提交逻辑
    await submitForm()
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <!-- 按钮自动禁用，防止多次点击 -->
  <van-button
    type="primary"
    :loading="isSubmitting"
    :disabled="isSubmitting"
    @click="handleSubmit"
  >
    {{ isSubmitting ? '提交中...' : '提交' }}
  </van-button>
</template>
```

**方案 B：使用防抖包装**

```typescript
const { execute: debouncedSubmit } = useDebounce(
  handleSubmit,
  300  // 连续点击 300ms 内只执行一次
)

// 使用防抖版本
@click="debouncedSubmit"
```

---

### 3️⃣ 文件上传防抖 ⭐⭐⭐

**位置：** `src/components/Medical/CpMedicalUpload.vue`

**优化方案：**

```typescript
import { useDebounce } from '@/components'

// 为上传检查添加防抖
const { execute: debouncedHandleAfterRead } = useDebounce(
  (item) => {
    // 检查数量、大小等
    if (props.modelValue.length >= props.maxCount) {
      showToast(`最多上传${props.maxCount}张图片`)
      return
    }
    // ... 上传逻辑
  },
  200  // 200ms，防止快速选择多个文件时重复检查
)

const handleAfterRead: UploaderAfterRead = (item) => {
  if (Array.isArray(item)) return
  if (!item.file) return

  // 使用防抖版本的检查
  debouncedHandleAfterRead(item)
}
```

---

### 4️⃣ 搜索/过滤防抖 ⭐⭐

**适用场景：** 搜索医生、搜索知识库等

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { useAsyncDebounce } from '@/components'

const searchQuery = ref('')
const searchResults = ref([])
const isSearching = ref(false)

// 异步防抖：搜索 API 调用
const { execute: debouncedSearch, loading } = useAsyncDebounce(
  async (query: string) => {
    const result = await searchAPI(query)
    searchResults.value = result
  },
  500  // 用户停止输入 500ms 后才调用 API
)

const handleSearch = (query: string) => {
  searchQuery.value = query
  debouncedSearch(query)
}
</script>

<template>
  <div>
    <input
      v-model="searchQuery"
      placeholder="搜索医生..."
      @input="handleSearch(searchQuery)"
    />
    
    <!-- 显示搜索状态 -->
    <van-loading v-if="loading" size="24px" />
    
    <!-- 搜索结果 -->
    <div v-for="item in searchResults" :key="item.id">
      {{ item.name }}
    </div>
  </div>
</template>
```

---

### 5️⃣ 窗口滚动节流 ⭐⭐

**适用场景：** 虚拟列表、无限滚动、动态加载

```vue
<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useThrottle } from '@/components'

const listContainer = ref()
const items = ref([])
const isLoading = ref(false)

// 节流滚动事件处理
const { execute: throttledScroll } = useThrottle(
  (event: Event) => {
    const container = event.target as HTMLElement
    const isNearBottom = 
      container.scrollTop + container.clientHeight >= container.scrollHeight - 200
    
    if (isNearBottom && !isLoading.value) {
      loadMoreItems()
    }
  },
  300  // 每 300ms 最多检查一次是否需要加载
)

const loadMoreItems = async () => {
  isLoading.value = true
  try {
    const newItems = await fetchMoreItems()
    items.value.push(...newItems)
  } finally {
    isLoading.value = false
  }
}

onMounted(() => {
  listContainer.value?.addEventListener('scroll', throttledScroll)
})

onUnmounted(() => {
  listContainer.value?.removeEventListener('scroll', throttledScroll)
})
</script>

<template>
  <div ref="listContainer" class="scroll-list">
    <div v-for="item in items" :key="item.id" class="item">
      {{ item.name }}
    </div>
    <van-loading v-if="isLoading" />
  </div>
</template>

<style scoped>
.scroll-list {
  height: 400px;
  overflow-y: auto;
}
</style>
```

---

### 6️⃣ 窗口缩放节流 ⭐

**适用场景：** 响应式布局调整

```typescript
import { onMounted, onUnmounted } from 'vue'
import { useThrottle } from '@/components'

const { execute: throttledResize } = useThrottle(
  () => {
    // 重新计算布局
    const width = window.innerWidth
    console.log('窗口宽度:', width)
  },
  300  // 每 300ms 最多调整一次
)

onMounted(() => {
  window.addEventListener('resize', throttledResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', throttledResize)
})
```

---

## 📈 性能对比

### 表单验证防抖效果

| 场景 | 验证次数 | 优化前 | 优化后 | 改进 |
|------|---------|--------|--------|------|
| 快速输入 5 个字 | 5 次 | 立即验证 5 次 | 延迟后验证 1 次 | ⬇️ 80% |
| 快速切换 3 个选项 | 3 次 | 立即验证 3 次 | 延迟后验证 1 次 | ⬇️ 67% |
| 快速点击提交 | 3 次 | 提交 3 次 | 提交 1 次 | ⬇️ 67% |

### 滚动节流效果

| 场景 | 事件触发次数 | 优化前 | 优化后 | 改进 |
|------|-------------|--------|--------|------|
| 快速滚动 1 秒 | ~60 次 | 处理 60 次 | 处理 3-4 次 | ⬇️ 94% |
| 加载大列表 | 频繁重排 | 卡顿明显 | 流畅滚动 | ✅ |

---

## 🎯 应用建议

### 立即应用（高优先级）

```typescript
// ✅ 立即可用的改进
1. 表单验证防抖【现在即可应用】
2. 提交按钮防抖【现在即可应用】
3. 文件上传检查防抖【现在即可应用】
```

### 逐步应用（中等优先级）

```typescript
// ⏳ 需要评估后应用
4. 搜索/过滤防抖【如果有搜索功能】
5. 滚动节流【如果有虚拟列表】
6. 窗口缩放节流【如果有响应式需求】
```

---

## 💡 最佳实践

### ✅ 什么时候用防抖（Debounce）

- 用户输入搜索框 → 搜索 API
- 调整窗口大小 → 计算布局
- 修改表单字段 → 自动保存（草稿）
- 快速切换选项 → 验证表单

**延迟时间：** 300-500ms

### ✅ 什么时候用节流（Throttle）

- 滚动事件 → 加载更多
- 鼠标移动 → 更新位置
- 窗口缩放 → 重新布局
- 频繁点击 → 提交或操作

**间隔时间：** 300-1000ms

### ❌ 避免的错误

```typescript
// ❌ 错误：重复防抖
const debouncedFn = useDebounce(validateFn, 300)
input.addEventListener('input', () => debouncedFn())

// ✅ 正确：单次防抖
const { execute } = useDebounce(validateFn, 300)
input.addEventListener('input', () => execute())

// ❌ 错误：混淆延迟时间
const debounce = useDebounce(fn, 10)  // 太短，几乎无效

// ✅ 正确：合理设置延迟
const debounce = useDebounce(fn, 300)  // 适合大多数场景
```

---

## 🧪 测试防抖效果

创建测试页面验证：

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { useDebounce } from '@/components'

const callCount = ref(0)
const inputValue = ref('')

const { execute: debouncedCount } = useDebounce(() => {
  callCount.value++
  console.log('当前调用次数:', callCount.value)
}, 500)

const handleInput = (value: string) => {
  inputValue.value = value
  debouncedCount()
}
</script>

<template>
  <div>
    <input
      :value="inputValue"
      @input="handleInput($event.target.value)"
      placeholder="快速输入，观察调用次数"
    />
    <p>调用次数：{{ callCount }}</p>
    <p>输入值：{{ inputValue }}</p>
  </div>
</template>
```

**预期结果：**
- 快速输入 10 个字符
- 调用次数应该只有 1-2 次（而非 10 次）

---

## 📚 完整示例：集成防抖的表单

```vue
<script setup lang="ts">
import { useFormValidation, createMedicalFormRules, useDebounce } from '@/components'

const { 
  formData, 
  errors, 
  validate, 
  validateAll 
} = useFormValidation(initialData, {
  rules: createMedicalFormRules()
})

// 为验证添加防抖
const { execute: debouncedValidate } = useDebounce(
  (field: string) => validate(field),
  300
)

const handleInputBlur = (field: string) => {
  // 失焦时立即验证（不防抖）
  validate(field)
}

const handleInputChange = (field: string) => {
  // 输入时防抖验证（延迟验证）
  debouncedValidate(field)
}
</script>

<template>
  <!-- 实时验证：输入时防抖，失焦时立即验证 -->
  <van-field
    v-model="formData.illnessDesc"
    @input="handleInputChange('illnessDesc')"
    @blur="handleInputBlur('illnessDesc')"
  />

  <!-- 错误提示（实时更新，用户能看到实时验证状态） -->
  <small v-if="errors.illnessDesc" class="error">
    {{ errors.illnessDesc }}
  </small>
</template>
```

---

**推荐阅读：** 
- [VueUse 防抖文档](https://vueuse.org/core/usedebounce/)
- [性能优化最佳实践](https://web.dev/debounce-your-input-handlers/)

**最后更新：** 2026年3月
