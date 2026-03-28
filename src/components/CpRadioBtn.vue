<script setup lang="ts">
import { computed } from 'vue'
import type { RadioBtnProps, SelectOption } from './types/form'

interface Props extends RadioBtnProps {
  options: SelectOption[]
  modelValue?: string | number
  disabled?: boolean
  required?: boolean
  size?: 'sm' | 'md' | 'lg'
  type?: 'default' | 'medical'
  label?: string
}

const props = withDefaults(defineProps<Props>(), {
  size: 'md',
  type: 'default'
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string | number): void
  (e: 'change', value: string | number): void
}>()

const toggleItem = (item: SelectOption, event: Event) => {
  if (props.disabled || item.disabled) {
    event.preventDefault()
    return
  }
  emit('update:modelValue', item.value)
  emit('change', item.value)
}

const displayLabel = computed(() => {
  if (props.required && props.type === 'medical') {
    return props.label || ''
  }
  return props.label || ''
})
</script>

<template>
  <div class="cp-radio-btn" :class="[`size-${size}`, `type-${type}`, { disabled, required }]">
    <div class="options">
      <a
        class="item"
        href="javascript:;"
        v-for="item in options"
        :key="item.value"
        :class="{
          active: modelValue === item.value,
          'item-disabled': item.disabled || disabled
        }"
        :aria-label="`选择 ${item.label}`"
        :aria-checked="modelValue === item.value"
        role="radio"
        @click="toggleItem(item, $event)"
      >
        <span class="label-text">{{ item.label }}</span>
        <span v-if="item.description && type === 'medical'" class="description">
          {{ item.description }}
        </span>
      </a>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.cp-radio-btn {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;

  .options {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    width: 100%;
  }

  .item {
    height: 32px;
    min-width: 60px;
    line-height: 30px;
    padding: 0 14px;
    text-align: center;
    border: 1px solid var(--cp-bg);
    background-color: var(--cp-bg);
    box-sizing: border-box;
    color: var(--cp-text2);
    border-radius: 4px;
    transition: var(--cp-transition);
    cursor: pointer;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    white-space: nowrap;

    &:hover:not(.item-disabled) {
      border-color: var(--cp-primary);
      background-color: var(--cp-primary);
      color: white;
    }

    &.active {
      border-color: var(--cp-primary);
      background-color: var(--cp-plain);
      color: var(--cp-primary);
      font-weight: 500;
    }

    &.item-disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    /* 无障碍焦点 */
    &:focus-visible {
      outline: 2px solid var(--cp-primary);
      outline-offset: 2px;
    }

    .description {
      font-size: 12px;
      color: var(--cp-text3);
      margin-top: 2px;
      white-space: normal;
    }
  }

  /* 尺寸变体 */
  &.size-sm {
    .item {
      height: 28px;
      font-size: 13px;
      padding: 0 12px;
      min-width: 50px;
    }
  }

  &.size-lg {
    .item {
      height: 40px;
      font-size: 16px;
      padding: 0 16px;
      min-width: 70px;
    }
  }

  /* 医疗场景样式 */
  &.type-medical {
    .item {
      height: auto;
      min-height: 44px;
      padding: 12px;
      border: 1px solid #e0e0e0;
      background: white;
      color: var(--cp-text1);

      &.active {
        border-color: var(--cp-primary);
        background-color: var(--cp-plain);
        color: var(--cp-primary);
      }

      &:hover:not(.item-disabled) {
        border-color: var(--cp-primary);
        box-shadow: 0 2px 8px rgba(22, 199, 132, 0.1);
      }

      .description {
        display: block;
        margin-top: 4px;
        font-size: 12px;
        color: var(--cp-text3);
      }
    }
  }

  /* 禁用状态 */
  &.disabled .item {
    opacity: 0.5;
    cursor: not-allowed;
  }
}
</style>
