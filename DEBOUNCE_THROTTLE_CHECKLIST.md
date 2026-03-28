# 防抖/节流 - 快速应用检查表

## ✅ 项目中可以应用的地方

### 【高优先级 - 立即应用】

#### 1. CpIllnessForm - 表单验证防抖
```
文件：src/components/Form/CpIllnessForm.vue
位置：validate('field') 调用
建议：@blur 用防抖，@change 用防抖
延迟：300ms
预期效果：减少验证调用 70-80%
代码行数：改动 5-10 行
```

**快速改版本：**
```vue
<script setup>
import { useDebounce } from '@/components'

const { execute: debouncedValidate } = useDebounce(
  (field) => validate(field),
  300
)
</script>

<template>
  <van-field @input="debouncedValidate('illnessDesc')" />
  <cp-radio-btn @change="debouncedValidate('illnessTime')" />
</template>
```

---

#### 2. CpIllnessForm - 提交按钮防抖
```
文件：src/components/Form/CpIllnessForm.vue
位置：handleSubmit() 方法
建议：添加防抖或 disabled 状态
延迟：1000ms
预期效果：防止重复提交
风险：低（已有状态管理）
```

**快速改版本：**
```vue
<script setup>
import { useClickDebounce } from '@/components'

const { isAllowed } = useClickDebounce(1000)

const handleSubmit = async () => {
  if (!isAllowed()) return  // 1秒内防止重复提交
  // ... 提交逻辑
}
</script>

<template>
  <van-button 
    :disabled="isSubmitting"
    @click="handleSubmit"
  >
    提交
  </van-button>
</template>
```

---

#### 3. CpMedicalUpload - 文件上传防抖
```
文件：src/components/Medical/CpMedicalUpload.vue
位置：handleAfterRead() 处理函数
建议：防抖文件检查逻辑
延迟：200ms
预期效果：防止快速选择重复检查
改动：10-15 行
```

**快速改版本：**
```typescript
import { useDebounce } from '@/components'

const { execute: debouncedAfterRead } = useDebounce(
  (item) => {
    if (props.modelValue.length >= props.maxCount) {
      showToast(`最多上传${props.maxCount}张图片`)
      return
    }
    // ... 上传逻辑
  },
  200
)

const handleAfterRead: UploaderAfterRead = (item) => {
  if (Array.isArray(item)) return
  if (!item.file) return
  debouncedAfterRead(item)
}
```

---

### 【中优先级 - 有搜索功能时应用】

#### 4. 搜索框防抖（如果有搜索医生/知识库功能）
```
文件：views/*/index.vue（搜索相关页面）
位置：搜索输入框的 @input 事件
建议：异步防抖 API 调用
延迟：500-800ms
预期效果：减少 API 调用 60-70%
```

**使用示例：**
```typescript
const { execute: debouncedSearch } = useAsyncDebounce(
  async (query) => {
    const result = await searchAPI(query)
    results.value = result
  },
  500
)

// 在 input 事件中调用
@input="debouncedSearch(searchQuery)"
```

---

### 【低优先级 - 列表场景时应用】

#### 5. 虚拟列表滚动节流
```
文件：views/*/index.vue（有长列表的页面）
位置：scroll 事件监听
建议：节流滚动事件处理
间隔：300ms
预期效果：提升滚动流畅度
```

**使用示例：**
```typescript
const { execute: throttledScroll } = useThrottle(
  () => {
    if (isNearBottom()) {
      loadMore()
    }
  },
  300
)

container.addEventListener('scroll', throttledScroll)
```

---

## 📋 应用步骤

### Step 1: 导入 Composables

```typescript
// 任何文件中都可以导入
import { 
  useDebounce,           // 防抖
  useThrottle,          // 节流
  useAsyncDebounce,     // 异步防抖
  useClickDebounce      // 点击防抖
} from '@/components'
```

---

### Step 2: 创建防抖/节流实例

```typescript
// 防抖 - 表单验证
const { execute: debouncedValidate } = useDebounce(
  (field) => validate(field),
  300
)

// 节流 - 滚动事件
const { execute: throttledScroll } = useThrottle(
  handleScroll,
  300
)

// 点击防抖
const { isAllowed } = useClickDebounce(1000)
```

---

### Step 3: 在事件处理中使用

```typescript
// 防抖用法
@input="debouncedValidate('field')"
@change="debouncedValidate('field')"

// 点击防抖用法
const handleClick = () => {
  if (!isAllowed()) return
  // 执行操作
}

// 节流用法
window.addEventListener('scroll', throttledScroll)
```

---

## 🎯 影响评估

### 对性能的影响

| 优化项 | CPU 优化 | 网络优化 | 用户体验 | 工作量 |
|--------|---------|---------|---------|--------|
| 验证防抖 | ⬇️⬇️⬇️ 80% | - | ✅ 更流畅 | 1小时 |
| 提交防抖 | ⬇️ 20% | ⬇️⬇️ 67% | ✅ 防错 | 30分钟 |
| 上传防抖 | ⬇️ 30% | ⬇️ 30% | ✅ 防错 | 30分钟 |
| 搜索防抖 | ⬇️ 40% | ⬇️⬇️⬇️ 80% | ✅ 省流量 | 1小时 |
| 滚动节流 | ⬇️⬇️ 60% | - | ✅ 很流畅 | 2小时 |

---

## 🚀 应用路线图

### Phase 1（当前 - 30分钟）
- ✅ 导入防抖 composables
- ✅ 在 CpIllnessForm 表单验证中应用防抖

### Phase 2（本周 - 1小时）
- ✅ 为提交按钮添加防抖
- ✅ 为文件上传添加防抖

### Phase 3（有需要时）
- ⏳ 搜索功能防抖
- ⏳ 长列表滚动节流

---

## 📊 完整改动汇总

### 需要修改的文件

```
src/components/
├── Form/
│   ├── CpIllnessForm.vue           【改 - 10行】
│   └── composables/
│       ├── index.ts                 【改 - 1行】
│       └── useDebounceThrottle.ts   【新 - 创建】
└── Medical/
    └── CpMedicalUpload.vue         【改 - 10行】

总改动：~20-30 行代码
总新增：~150 行（防抖 composable）
```

---

## 🔍 逐项detailed 改动方案

### 方案 A: CpIllnessForm 防抖表单验证

**当前代码：**
```vue
<van-field
  v-model="formData.illnessDesc"
  @blur="validate('illnessDesc')"
/>
```

**改进后：**
```vue
<script setup>
import { useDebounce } from '@/components'

const { execute: debouncedValidate } = useDebounce(
  (field) => validate(field),
  300
)
</script>

<template>
  <van-field
    v-model="formData.illnessDesc"
    @input="debouncedValidate('illnessDesc')"
    @blur="validate('illnessDesc')"  <!-- 失焦立即验证 -->
  />
</template>
```

**对比：**
- 输入时：防抖 300ms（用户体验更好）
- 失焦时：立即验证（确保必填）
- 提交时：全量验证（确保正确）

---

### 方案 B: CpIllnessForm 提交防抖

**当前代码：**
```typescript
const handleSubmit = async () => {
  const result = await validateAll()
  if (!result.isValid) return
  
  isSubmitting.value = true
  // ... 提交逻辑
}
```

**改进后（方式1 - 推荐）：**
```typescript
import { useClickDebounce } from '@/components'

const { isAllowed } = useClickDebounce(1000)

const handleSubmit = async () => {
  if (!isAllowed()) {
    console.warn('请勿重复提交')
    return
  }
  
  const result = await validateAll()
  if (!result.isValid) return
  
  isSubmitting.value = true
  // ... 提交逻辑
}
```

**改进后（方式2 - 使用防抖）：**
```typescript
const { execute: debouncedSubmit } = useDebounce(
  handleSubmit,
  300  // 连续点击 300ms 内只执行一次
)

// 模板中使用
@click="debouncedSubmit"
```

---

### 方案 C: CpMedicalUpload 文件检查防抖

**当前代码：**
```typescript
const handleAfterRead: UploaderAfterRead = (item) => {
  if (props.modelValue.length >= props.maxCount) {
    showToast(`最多上传${props.maxCount}张图片`)
    return
  }
  // ... 上传
}
```

**改进后：**
```typescript
import { useDebounce } from '@/components'

const { execute: debouncedCheckAndUpload } = useDebounce(
  (item) => {
    if (props.modelValue.length >= props.maxCount) {
      showToast(`最多上传${props.maxCount}张图片`)
      return
    }
    // 上传逻辑
    uploadFile(item)
  },
  200
)

const handleAfterRead: UploaderAfterRead = (item) => {
  if (Array.isArray(item)) return
  if (!item.file) return
  debouncedCheckAndUpload(item)  // 防抖检查
}
```

---

## ⚡ 性能数据

### 实际改进预期

**表单验证：**
- 用户输入 "腹泻" (3字符)
- 优化前：调用 3 次 validate()
- 优化后：调用 1 次 validate()
- **改进：⬇️ 67%**

**提交按钮：**
- 用户快速点击 5 次
- 优化前：提交 5 次请求
- 优化后：提交 1 次请求
- **改进：⬇️ 80%**

**搜索框（如果有）：**
- 用户输入 "三甲医院" (4字符)
- 优化前：调用 4 次 API
- 优化后：调用 1 次 API
- **改进：⬇️ 75%，节省服务器资源**

---

## 💡 常见问题

**Q: 防抖会不会导致验证按钮点击无效？**  
A: 不会。失焦(@blur)时依然立即验证，提交时进行全量验证。

**Q: 防抖延迟 300ms 会不会让用户感受到延迟？**  
A: 不会。用户输入间隔通常> 100ms，感受不到延迟。

**Q: 可以同时用防抖和禁用按钮吗？**  
A: 可以！双重保险更安全。

```typescript
// 双重保险：防抖 + disabled
const { isAllowed } = useClickDebounce(1000)
const isSubmitting = ref(false)

const handleSubmit = async () => {
  if (!isAllowed()) return
  isSubmitting.value = true
  // ...
}
```

---

## ✨ 建议执行顺序

1. **今天** - 导入 composables，测试一个防抖实现
2. **明天** - 应用到 CpIllnessForm（5分钟×3处 = 15分钟）
3. **本周** - 应用到其他组件（如需要）
4. **后续** - 根据实际使用情况微调延迟参数

---

**预计总时间：1-2 小时**  
**预期效果：性能提升 30-80%，用户体验显著改善** ✨
