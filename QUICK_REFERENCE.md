# 防抖/节流 - 项目应用速查表

## 🚀 快速开始（5 分钟）

### 1. 导入 Composables
```typescript
import { 
  useDebounce,
  useThrottle, 
  useAsyncDebounce,
  useClickDebounce
} from '@/components'
```

### 2. 创建实例
```typescript
// 防抖 - 表单验证
const { execute: debouncedValidate } = useDebounce(
  (field) => validate(field),
  300  // 延迟 300ms
)

// 点击防抖 - 提交按钮
const { isAllowed } = useClickDebounce(1000)  // 1秒防止重复

// 节流 - 滚动事件
const { execute: throttledScroll } = useThrottle(
  handleScroll,
  300  // 300ms 间隔
)
```

### 3. 在模板中使用
```vue
<!-- 防抖验证 -->
<input @input="debouncedValidate('field')" />

<!-- 点击防抖 -->
<button @click="() => { if (isAllowed()) handleSubmit() }" />

<!-- 节流滚动 -->
<div @scroll="throttledScroll" />
```

---

## 📍 项目中的具体位置

### 【文件 1】src/components/Form/CpIllnessForm.vue

#### 问题 1: 表单验证太频繁

```vue
<!-- ❌ 当前：每次 input/blur 都立即验证 -->
<van-field
  @blur="validate('illnessDesc')"
  @input="validate('illnessDesc')"
/>

<!-- ✅ 优化：输入防抖，失焦立即验证 -->
<script setup>
const { execute: debouncedValidate } = useDebounce(
  (field) => validate(field),
  300
)
</script>

<van-field
  @blur="validate('illnessDesc')"
  @input="debouncedValidate('illnessDesc')"
/>
```

#### 问题 2: 单选按钮切换也会频繁验证

```vue
<!-- ❌ 当前 -->
<cp-radio-btn @change="validate('illnessTime')" />

<!-- ✅ 优化 -->
<cp-radio-btn @change="debouncedValidate('illnessTime')" />
```

#### 问题 3: 提交按钮快速点击会多次提交

```typescript
// ❌ 当前：无防护
const handleSubmit = async () => {
  // ... 直接提交
}

// ✅ 优化方式 1：使用 disabled 状态（已有）
const handleSubmit = async () => {
  isSubmitting.value = true  // 禁用按钮
  try {
    // ... 提交
  } finally {
    isSubmitting.value = false
  }
}

// ✅ 优化方式 2：添加防抖保险
const { isAllowed } = useClickDebounce(1000)

const handleSubmit = async () => {
  if (!isAllowed()) return  // 1秒内防止重复
  isSubmitting.value = true
  try {
    // ... 提交
  } finally {
    isSubmitting.value = false
  }
}

// ✅ 优化方式 3：防抖 handleSubmit 本身
const { execute: debouncedSubmit } = useDebounce(
  handleSubmit,
  300
)
// @click="debouncedSubmit"
```

---

### 【文件 2】src/components/Medical/CpMedicalUpload.vue

#### 问题：快速选择文件时重复检查

```typescript
// ❌ 当前：handleAfterRead 每次都立即执行
const handleAfterRead: UploaderAfterRead = (item) => {
  if (props.modelValue.length >= props.maxCount) {
    showToast(`最多上传${props.maxCount}张图片`)
    return
  }
  // ... 上传逻辑
}

// ✅ 优化：添加防抖
const { execute: debouncedHandleAfterRead } = useDebounce(
  (item: UploaderFileListItem) => {
    if (props.modelValue.length >= props.maxCount) {
      showToast(`最多上传${props.maxCount}张图片`)
      return
    }
    // ... 上传逻辑
  },
  200  // 200ms 防抖
)

const handleAfterRead: UploaderAfterRead = (item) => {
  if (Array.isArray(item)) return
  if (!item.file) return
  debouncedHandleAfterRead(item)  // 使用防抖版本
}
```

---

### 【文件 3】其他页面（如果有搜索功能）

#### 问题：搜索框每次输入都调用 API

```typescript
// ❌ 当前：实时 API 调用，浪费网络
const handleSearch = async (query: string) => {
  const results = await searchAPI(query)  // 每个输入都调用
}

// ✅ 优化：异步防抖，延迟后才调用 API
const { execute: debouncedSearch } = useAsyncDebounce(
  async (query: string) => {
    const results = await searchAPI(query)
    searchResults.value = results
  },
  500  // 用户停止输入 500ms 后才调用
)

// 使用
@input="debouncedSearch(query)"
```

---

### 【文件 4】长列表页面（如果有虚拟列表）

#### 问题：滚动事件频繁触发，性能下降

```typescript
// ❌ 当前：滚动时每帧都处理
window.addEventListener('scroll', () => {
  if (isNearBottom()) {
    loadMore()  // 可能每帧都调用
  }
})

// ✅ 优化：节流，只在必要时处理
const { execute: throttledScroll } = useThrottle(
  () => {
    if (isNearBottom()) {
      loadMore()  // 300ms 最多调用一次
    }
  },
  300
)

window.addEventListener('scroll', throttledScroll)
```

---

## 📊 改动成本 vs 收益

### 改动成本按优先级排序

```
【高优先级 - 立即做】
1. CpIllnessForm 表单验证防抖
   成本：15 分钟
   收益：⬇️ 80% 验证调用
   
2. CpIllnessForm 提交防抖
   成本：10 分钟
   收益：完全防止重复提交
   
3. CpMedicalUpload 文件检查防抖
   成本：15 分钟
   收益：⬇️ 60% 检查次数

【中优先级 - 有需要时做】
4. 搜索防抖（如果有搜索功能）
   成本：20 分钟
   收益：⬇️ 80% API 调用，省服务器
   
5. 滚动节流（如果有虚拟列表）
   成本：30 分钟
   收益：⬇️ 95% 事件处理，流畅滚动

【低优先级 - 可选做】
6. 窗口缩放节流
   成本：20 分钟
   收益：⬇️ 90% resize 处理
```

---

## 🎯 代码片段集合

### 片段 1: 防抖 compose
```typescript
const { execute, cancel, pending } = useDebounce(
  (value) => {
    // 执行的函数
  },
  300  // 延迟 ms
)

// 使用
@input="execute(value)"

// 检查是否有待执行操作
:data-pending="pending"  // true 表示有待执行

// 手动取消
@beforeUnmount="cancel()"
```

### 片段 2: 防抖表单验证
```typescript
// 创建防抖验证
const { execute: debouncedValidate } = useDebounce(
  (field) => validate(field),
  300
)

// 在 input 事件中用防抖版本
@input="debouncedValidate('field')"

// 在 blur 事件中用原始版本（确保必填）
@blur="validate('field')"

// 在 submit 中用全量验证
@submit="validateAll() && submit()"
```

### 片段 3: 提交防抖
```typescript
// 方式 1：点击防抖（推荐）
const { isAllowed } = useClickDebounce(1000)

const handleSubmit = () => {
  if (!isAllowed()) {
    console.warn('请勿重复提交')
    return
  }
  // 提交逻辑
}

// 方式 2：防抖 handleSubmit 本身
const { execute: debouncedSubmit } = useDebounce(
  handleSubmit,
  300
)

// @click="debouncedSubmit"
```

### 片段 4: 节流滚动
```typescript
const { execute: throttledScroll } = useThrottle(
  (event) => {
    const scrollTop = event.target.scrollTop
    const isNearBottom = scrollTop > someThreshold
    if (isNearBottom) {
      loadMore()
    }
  },
  300  // 300ms 间隔
)

// 在 scroll 事件中使用
@scroll="throttledScroll"

// 或在 JS 中
window.addEventListener('scroll', throttledScroll)
```

---

## ✅ 应用检查清单

```
第 1 阶段（今天 - 30分钟）
□ 导入 useDebounceThrottle composables
□ 理解防抖/节流的区别
□ 在 CpIllnessForm 中应用表单验证防抖
□ 测试表单防抖效果

第 2 阶段（明天 - 25分钟）
□ 为提交按钮添加点击防抖或使用 disabled
□ 为医疗上传添加文件检查防抖
□ 测试并验证效果
□ 提交代码

第 3 阶段（本周 - 按需）
□ 检查是否有搜索功能 → 添加搜索防抖
□ 检查是否有虚拟列表 → 添加滚动节流
□ 性能监控和优化调试

总计：约 1-2 小时
预期收益：性能提升 30-80% ✨
```

---

## 🔗 相关文档

- 📖 [详细使用指南](./DEBOUNCE_THROTTLE_GUIDE.md)
- 📋 [项目检查表](../DEBOUNCE_THROTTLE_CHECKLIST.md)
- 📊 [优化总结](./OPTIMIZATION_SUMMARY.md)

---

## 💬 常见问题速答

**Q: 防抖会导致验证不及时吗？**  
A: 不会。失焦(@blur)时仍使用原始验证函数，立即验证。

**Q: 防抖延迟 300ms 会感觉到吗？**  
A: 不会。用户输入间隔通常> 100ms，感受不到。

**Q: 可以同时使用防抖和 disabled 吗？**  
A: 可以，双重保险更安全。

**Q: 防抖取消了怎么办？**  
A: 调用 `cancel()` 方法，或等待自动执行后自动取消。

**Q: 异步防抖和普通防抖的区别？**  
A: 异步防抖会等待 Promise 完成，返回 Promise。普通防抖不等待。

---

## 🎓 速记口诀

```
防抖 Debounce：停止抖动才执行
  - 延迟执行 ⏱️
  - 连续触发重置计时器 🔄
  - 用于：输入搜索、表单验证

节流 Throttle：固定间隔执行
  - 定期执行 ⏱️
  - 间隔内只执行一次 🔒
  - 用于：滚动加载、鼠标移动

点击防抖：快速点击只执行一次
  - 防护提交按钮 🛡️
  - 防止重复操作 🔁
```

---

**推荐：先从表单验证防抖开始，10分钟即可看到效果！** 🚀
