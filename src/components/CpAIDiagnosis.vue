<script setup lang="ts">
import { useAIStore } from '@/stores'
import { useRouter } from 'vue-router'
import { ref, computed, watch, nextTick } from 'vue'
import { showToast, showConfirmDialog } from 'vant'

const aiStore = useAIStore()
const router = useRouter()

const messageInput = ref('')
const messageList = ref<HTMLElement>()
const isDialogOpen = ref(false)
const showResultModal = ref(false)

// 初始化对话
const initDialog = () => {
  aiStore.initChat()
  isDialogOpen.value = true
  messageInput.value = ''
  showResultModal.value = false
}

// 关闭对话框
const closeDialog = () => {
  if (aiStore.currentChat.length > 0) {
    showConfirmDialog({
      title: '提示',
      message: '关闭后对话记录将保存，是否继续关闭？',
      confirmButtonText: '确认',
      cancelButtonText: '取消'
    })
      .then(() => {
        isDialogOpen.value = false
      })
      .catch(() => {
        // 用户选择取消
      })
  } else {
    isDialogOpen.value = false
  }
}

// 发送消息
const handleSendMessage = async () => {
  if (!messageInput.value.trim()) {
    showToast('请输入消息')
    return
  }

  await aiStore.sendMessage(messageInput.value)
  messageInput.value = ''

  // 滚动到底部
  await nextTick()
  if (messageList.value) {
    messageList.value.scrollTop = messageList.value.scrollHeight
  }
}

// 生成诊疗报告
const handleGenerateReport = async () => {
  if (aiStore.currentChat.length < 4) {
    showToast('请至少进行2轮对话后才能生成报告')
    return
  }

  await aiStore.generateReport()

  if (!aiStore.error) {
    showResultModal.value = true
  }
}

// 返回首页并咨询医生
const goConsultDoctor = () => {
  showResultModal.value = false
  isDialogOpen.value = false
  // 跳转到咨询页面
  router.push('/consult/fast')
}

// 判断是否可以生成报告（支持按钮禁用）
const canGenerateReport = computed(() => {
  return aiStore.currentChat.length >= 4 && !aiStore.loading && !aiStore.isCompleted
})

// 监听错误提示
watch(
  () => aiStore.error,
  (error) => {
    if (error) {
      showToast(error)
    }
  }
)

// 症状紧急程度样式
const getUrgencyColor = (urgency: string) => {
  const colorMap = {
    low: '#52c41a',
    medium: '#faad14',
    high: '#f5222d'
  }
  return colorMap[urgency as keyof typeof colorMap] || '#666'
}
</script>

<template>
  <!-- 激活按钮 -->
  <div class="ai-diagnosis-button">
    <button @click="initDialog" class="ai-btn">
      <van-icon name="robot" />
      <span>AI 预问诊</span>
    </button>
  </div>

  <!-- 对话框弹窗 -->
  <van-popup
    v-model:show="isDialogOpen"
    position="bottom"
    :style="{ height: '90vh' }"
    class="ai-dialog-popup"
  >
    <div class="ai-dialog-container">
      <!-- 头部 -->
      <div class="ai-dialog-header">
        <h2>AI 预问诊助手</h2>
        <van-icon name="cross" @click="closeDialog" class="close-btn" />
      </div>

      <!-- 对话记录区域 -->
      <div ref="messageList" class="message-list">
        <!-- 欢迎消息 -->
        <div v-if="aiStore.currentChat.length === 0" class="welcome-message">
          <van-icon name="robot" />
          <h3>欢迎来到 AI 预问诊</h3>
          <p>我是您的医学预问诊助手，通过与您的对话了解您的症状</p>
          <p>请告诉我您的主要症状，我会帮您进行初步判断</p>
          <p style="font-size: 12px; color: #999; margin-top: 10px">
            💡 提示：这不是医学诊断，请咨询专业医生获得准确的诊断
          </p>
        </div>

        <!-- 对话消息 -->
        <div v-for="(msg, idx) in aiStore.currentChat" :key="idx" class="message-item">
          <div :class="`message ${msg.role}`">
            <div class="message-avatar" v-if="msg.role === 'assistant'">
              <van-icon name="robot" />
            </div>
            <div class="message-content">
              <p>{{ msg.content }}</p>
            </div>
          </div>
        </div>

        <!-- 加载状态 -->
        <div v-if="aiStore.loading" class="message-item">
          <div class="message assistant">
            <div class="message-avatar">
              <van-icon name="robot" />
            </div>
            <div class="message-content">
              <div class="loading-dots">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          </div>
        </div>

        <!-- 错误提示 -->
        <div v-if="aiStore.error" class="error-message">
          <van-icon name="warning-o" />
          <span>{{ aiStore.error }}</span>
        </div>
      </div>

      <!-- 操作按钮区域 -->
      <div class="ai-dialog-actions">
        <van-button
          v-if="aiStore.currentChat.length > 0 && !aiStore.isCompleted"
          type="primary"
          size="small"
          :disabled="!canGenerateReport"
          :loading="aiStore.loading"
          @click="handleGenerateReport"
          class="action-btn"
        >
          生成诊疗报告
        </van-button>
        <van-button
          v-if="aiStore.isCompleted"
          type="success"
          size="small"
          @click="goConsultDoctor"
          class="action-btn"
        >
          咨询医生
        </van-button>
      </div>

      <!-- 输入区域 -->
      <div v-if="!aiStore.isCompleted" class="ai-dialog-input">
        <van-field
          v-model="messageInput"
          type="textarea"
          placeholder="请输入您的症状描述..."
          rows="3"
          maxlength="500"
          show-word-limit
          clearable
          @keydown.enter="handleSendMessage"
        />
        <van-button
          type="primary"
          size="small"
          :loading="aiStore.loading"
          :disabled="!messageInput.trim() || aiStore.loading"
          @click="handleSendMessage"
          class="send-btn"
        >
          发送
        </van-button>
      </div>
    </div>
  </van-popup>

  <!-- 诊疗结果弹窗 -->
  <van-popup v-model:show="showResultModal" position="bottom" :style="{ height: '80vh' }">
    <div class="diagnosis-result">
      <div class="result-header">
        <h2>诊疗建议报告</h2>
        <van-icon name="cross" @click="showResultModal = false" class="close-btn" />
      </div>

      <div class="result-content">
        <!-- 症状总结 -->
        <div class="section">
          <h3>症状总结</h3>
          <p>{{ aiStore.currentDiagnosis?.summary }}</p>
        </div>

        <!-- 识别的症状关键词 -->
        <div class="section">
          <h3>识别的症状</h3>
          <div class="keywords">
            <div
              v-for="(symptom, idx) in aiStore.currentDiagnosis?.keywords"
              :key="idx"
              class="keyword-tag"
            >
              <span class="name">{{ symptom.symptom }}</span>
              <span class="severity" :style="{ color: getUrgencyColor(symptom.severity) }">
                {{
                  symptom.severity === 'mild' ? '轻' : symptom.severity === 'moderate' ? '中' : '重'
                }}
              </span>
              <span v-if="symptom.duration" class="duration">{{ symptom.duration }}</span>
            </div>
          </div>
        </div>

        <!-- 推荐科室 -->
        <div class="section">
          <h3>推荐就诊科室</h3>
          <div class="department">
            <van-tag color="#87d068">{{ aiStore.currentDiagnosis?.suggestedDepartment }}</van-tag>
          </div>
        </div>

        <!-- 诊疗建议 -->
        <div class="section">
          <h3>初步建议</h3>
          <ul>
            <li v-for="(rec, idx) in aiStore.currentDiagnosis?.recommendations" :key="idx">
              {{ rec }}
            </li>
          </ul>
        </div>

        <!-- 紧急程度 -->
        <div class="section">
          <h3>情况紧急程度</h3>
          <div class="urgency">
            <van-tag
              :color="getUrgencyColor(aiStore.currentDiagnosis?.urgency || 'medium')"
              text-color="#fff"
            >
              {{
                aiStore.currentDiagnosis?.urgency === 'low'
                  ? '不紧急'
                  : aiStore.currentDiagnosis?.urgency === 'high'
                  ? '较紧急'
                  : '中等'
              }}
            </van-tag>
          </div>
        </div>

        <!-- 免责声明 -->
        <div class="disclaimer">
          <van-icon name="warning-o" />
          <p>本服务仅作为医学参考，不构成医学诊断。请咨询专业医生获得准确的诊断和治疗建议。</p>
        </div>

        <!-- 底部按钮 -->
        <div class="result-footer">
          <van-button
            type="primary"
            size="large"
            block
            @click="goConsultDoctor"
            style="margin-bottom: 10px"
          >
            咨询医生
          </van-button>
          <van-button block @click="showResultModal = false"> 返回对话 </van-button>
        </div>
      </div>
    </div>
  </van-popup>
</template>

<style scoped lang="scss">
.ai-diagnosis-button {
  display: flex;
  justify-content: center;
  padding: 15px;

  .ai-btn {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 20px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    border: none;
    border-radius: 25px;
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
    transition: all 0.3s ease;

    &:active {
      transform: scale(0.98);
    }

    :deep(.van-icon) {
      font-size: 18px;
    }
  }
}

.ai-dialog-popup {
  :deep(.van-popup) {
    background: #f8f9fa;
  }
}

.ai-dialog-container {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #f8f9fa;
}

.ai-dialog-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  background: white;
  border-bottom: 1px solid #eee;

  h2 {
    margin: 0;
    font-size: 18px;
    font-weight: 600;
  }

  .close-btn {
    font-size: 24px;
    cursor: pointer;
    color: #666;
    transition: color 0.2s;

    &:active {
      color: #333;
    }
  }
}

.message-list {
  flex: 1;
  overflow-y: auto;
  padding: 15px 15px;
  display: flex;
  flex-direction: column;
  gap: 12px;

  &::-webkit-scrollbar {
    width: 6px;
  }

  &::-webkit-scrollbar-track {
    background: transparent;
  }

  &::-webkit-scrollbar-thumb {
    background: #d0d0d0;
    border-radius: 3px;
  }
}

.welcome-message {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  text-align: center;
  color: #666;

  :deep(.van-icon) {
    font-size: 60px;
    color: #667eea;
    margin-bottom: 15px;
  }

  h3 {
    font-size: 18px;
    font-weight: 600;
    margin: 10px 0;
    color: #333;
  }

  p {
    margin: 8px 0;
    font-size: 14px;
    color: #666;
  }
}

.message-item {
  display: flex;
  justify-content: flex-start;
  animation: slideIn 0.3s ease-out;

  &:last-child {
    margin-bottom: 0;
  }

  &.user {
    justify-content: flex-end;
  }
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.message {
  display: flex;
  gap: 8px;
  max-width: 75%;

  &.assistant {
    margin-right: auto;

    .message-content {
      background: white;
      border-radius: 12px 12px 12px 4px;
      border-left: 3px solid #667eea;
    }
  }

  &.user {
    margin-left: auto;
    flex-direction: row-reverse;

    .message-content {
      background: #667eea;
      color: white;
      border-radius: 12px 12px 4px 12px;
    }
  }
}

.message-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: #667eea;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  flex-shrink: 0;

  :deep(.van-icon) {
    font-size: 18px;
  }
}

.message-content {
  padding: 10px 12px;
  word-wrap: break-word;
  font-size: 14px;
  line-height: 1.5;

  p {
    margin: 0;
  }
}

.loading-dots {
  display: flex;
  gap: 4px;
  align-items: flex-end;
  height: 16px;

  span {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #667eea;
    animation: bounce 0.6s infinite;

    &:nth-child(1) {
      animation-delay: 0s;
    }

    &:nth-child(2) {
      animation-delay: 0.2s;
    }

    &:nth-child(3) {
      animation-delay: 0.4s;
    }
  }
}

@keyframes bounce {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-8px);
  }
}

.error-message {
  display: flex;
  gap: 8px;
  align-items: center;
  padding: 10px 12px;
  background: #fff5f5;
  border-left: 3px solid #f5222d;
  border-radius: 4px;
  color: #f5222d;
  font-size: 13px;

  :deep(.van-icon) {
    flex-shrink: 0;
  }
}

.ai-dialog-actions {
  display: flex;
  gap: 10px;
  padding: 10px 15px;
  background: white;
  border-top: 1px solid #eee;

  .action-btn {
    flex: 1;
  }
}

.ai-dialog-input {
  padding: 15px;
  background: white;
  border-top: 1px solid #eee;

  :deep(.van-cell) {
    padding: 10px 0;
    background: #f5f5f5;
    border-radius: 8px;
  }

  :deep(.van-field__input) {
    background: transparent;
  }

  .send-btn {
    margin-top: 10px;
  }
}

.diagnosis-result {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #f8f9fa;
}

.result-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  background: white;
  border-bottom: 1px solid #eee;

  h2 {
    margin: 0;
    font-size: 18px;
    font-weight: 600;
  }

  .close-btn {
    font-size: 24px;
    cursor: pointer;
    color: #666;

    &:active {
      color: #333;
    }
  }
}

.result-content {
  flex: 1;
  overflow-y: auto;
  padding: 20px 15px;

  &::-webkit-scrollbar {
    width: 6px;
  }

  &::-webkit-scrollbar-thumb {
    background: #d0d0d0;
  }
}

.section {
  background: white;
  padding: 15px;
  margin-bottom: 15px;
  border-radius: 8px;

  h3 {
    margin: 0 0 12px 0;
    font-size: 16px;
    font-weight: 600;
    color: #333;
  }

  p {
    margin: 0;
    font-size: 14px;
    line-height: 1.6;
    color: #666;
  }

  ul {
    margin: 0;
    padding-left: 20px;

    li {
      font-size: 14px;
      color: #666;
      margin-bottom: 8px;
      line-height: 1.5;

      &:last-child {
        margin-bottom: 0;
      }
    }
  }
}

.keywords {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;

  .keyword-tag {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 8px 12px;
    background: #f0f4ff;
    border-radius: 20px;
    font-size: 13px;

    .name {
      font-weight: 500;
      color: #333;
    }

    .severity {
      font-weight: 600;
      font-size: 12px;
    }

    .duration {
      color: #999;
      font-size: 12px;
    }
  }
}

.department {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.urgency {
  display: flex;
  gap: 8px;
}

.disclaimer {
  display: flex;
  gap: 10px;
  padding: 12px;
  background: #fffbe6;
  border-left: 3px solid #faad14;
  border-radius: 4px;
  margin: 0 0 15px 0;
  font-size: 13px;
  color: #666;

  :deep(.van-icon) {
    color: #faad14;
    flex-shrink: 0;
    margin-top: 2px;
  }

  p {
    margin: 0;
  }
}

.result-footer {
  padding: 15px;
  background: white;
  border-top: 1px solid #eee;
}
</style>
