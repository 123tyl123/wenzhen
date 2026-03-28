<script setup lang="ts">
import { showConfirmDialog } from 'vant'
import { useConsultStore } from '@/stores'
import { useRouter } from 'vue-router'
import { ref } from 'vue'
import type { ConsultIllness } from '@/types/consult'

const store = useConsultStore()
const router = useRouter()
const isSubmitting = ref(false)

// 表单被取消时的处理
const handleCancel = () => {
  router.back()
}

// 病情表单提交处理
const handleSubmit = async (data: ConsultIllness) => {
  isSubmitting.value = true
  try {
    // 数据存到store
    store.setIllness(data)
    // 跳转到选择患者
    router.push('/user/patient?isChange=1')
  } finally {
    isSubmitting.value = false
  }
}

// 页面加载时数据回显
const handleBeforeLoad = (resolve: (data?: Partial<ConsultIllness>) => void) => {
  if (store.consult.illnessDesc) {
    showConfirmDialog({
      title: '温馨提示',
      message: '是否恢复您之前填写的病情信息呢?',
      confirmButtonColor: 'var(--cp-primary)',
      closeOnPopstate: false
    })
      .then(() => {
        // 点击确认，返回之前的数据
        const { illnessDesc, illnessTime, consultFlag, pictures } = store.consult
        resolve({ illnessDesc, illnessTime, consultFlag, pictures })
      })
      .catch(() => {
        // 用户选择否，返回空数据
        resolve()
      })
  } else {
    resolve()
  }
}
</script>

<template>
  <div class="consult-illness-page">
    <cp-nav-bar title="图文问诊" />
    <cp-illness-form
      :loading="isSubmitting"
      :initial-data="store.consult"
      @submit="handleSubmit"
      @cancel="handleCancel"
    />
  </div>
</template>

<style lang="scss" scoped>
.consult-illness-page {
  background: white;
  min-height: 100vh;
}
</style>
