/**
 * 防抖和节流 Composables
 * 用于性能优化
 */

import { ref } from 'vue'

/**
 * 防抖 Hook
 * 延迟执行函数，在连续触发时只执行最后一次
 * 适用场景：表单验证、搜索输入、自动保存
 *
 * @param callback 要执行的函数
 * @param delay 延迟毫秒数（默认500ms）
 * @returns { execute: Function, cancel: Function }
 */
export function useDebounce<T extends (...args: any[]) => any>(callback: T, delay: number = 500) {
  let timeoutId: ReturnType<typeof setTimeout> | null = null
  const pending = ref(false)

  const execute = (...args: Parameters<T>) => {
    pending.value = true

    if (timeoutId) {
      clearTimeout(timeoutId)
    }

    timeoutId = setTimeout(() => {
      callback(...args)
      pending.value = false
      timeoutId = null
    }, delay)
  }

  const cancel = () => {
    if (timeoutId) {
      clearTimeout(timeoutId)
      timeoutId = null
      pending.value = false
    }
  }

  return {
    execute,
    cancel,
    pending // 是否有待执行的操作
  }
}

/**
 * 节流 Hook
 * 减少函数执行频率，固定时间间隔执行一次
 * 适用场景：滚动事件、窗口缩放、鼠标移动
 *
 * @param callback 要执行的函数
 * @param interval 执行间隔毫秒数（默认300ms）
 * @returns { execute: Function, cancel: Function }
 */
export function useThrottle<T extends (...args: any[]) => any>(
  callback: T,
  interval: number = 300
) {
  let lastExecuteTime = 0
  let timeoutId: ReturnType<typeof setTimeout> | null = null
  const pending = ref(false)

  const execute = (...args: Parameters<T>) => {
    const now = Date.now()
    const timeSinceLastExecute = now - lastExecuteTime

    if (timeSinceLastExecute >= interval) {
      // 时间已到，立即执行
      callback(...args)
      lastExecuteTime = now
      pending.value = false
    } else {
      // 等待到下一个执行时间
      pending.value = true

      if (timeoutId) {
        clearTimeout(timeoutId)
      }

      timeoutId = setTimeout(() => {
        callback(...args)
        lastExecuteTime = Date.now()
        pending.value = false
        timeoutId = null
      }, interval - timeSinceLastExecute)
    }
  }

  const cancel = () => {
    if (timeoutId) {
      clearTimeout(timeoutId)
      timeoutId = null
      pending.value = false
    }
  }

  return {
    execute,
    cancel,
    pending
  }
}

/**
 * 带取消的防抖（用于异步操作）
 * @param asyncCallback 异步函数
 * @param delay 延迟毫秒数
 */
export function useAsyncDebounce<T extends (...args: any[]) => Promise<any>>(
  asyncCallback: T,
  delay: number = 500
) {
  let timeoutId: ReturnType<typeof setTimeout> | null = null
  const pending = ref(false)
  const loading = ref(false)

  const execute = async (...args: Parameters<T>) => {
    pending.value = true

    if (timeoutId) {
      clearTimeout(timeoutId)
    }

    return new Promise<void>((resolve) => {
      timeoutId = setTimeout(async () => {
        try {
          loading.value = true
          await asyncCallback(...args)
        } finally {
          loading.value = false
          pending.value = false
          timeoutId = null
          resolve()
        }
      }, delay)
    })
  }

  const cancel = () => {
    if (timeoutId) {
      clearTimeout(timeoutId)
      timeoutId = null
      pending.value = false
    }
  }

  return {
    execute,
    cancel,
    pending,
    loading // 异步操作进行中状态
  }
}

/**
 * 点击防抖
 * 防止按钮被快速多次点击
 * @param delay 点击间隔（默认1000ms）
 */
export function useClickDebounce(delay: number = 1000) {
  const lastClickTime = ref(0)

  const isAllowed = () => {
    const now = Date.now()
    if (now - lastClickTime.value >= delay) {
      lastClickTime.value = now
      return true
    }
    return false
  }

  const throttledClick = (callback: () => void | Promise<void>) => {
    if (isAllowed()) {
      callback()
    }
  }

  return {
    isAllowed,
    throttledClick,
    lastClickTime
  }
}
