import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { AIDiagnosis, ChatMessage, DiagnosisResult, SymptomKeyword } from '@/types/ai'
import { askDeepSeek, extractSymptoms, generateDiagnosisSummary } from '@/services/ai'

export const useAIStore = defineStore('ai', () => {
  // 当前对话
  const currentChat = ref<ChatMessage[]>([])

  // 对话加载状态
  const loading = ref(false)

  // 当前错误信息
  const error = ref<string | null>(null)

  // 对话历史列表
  const chatHistories = ref<AIDiagnosis[]>([])

  // 当前诊疗结果
  const currentDiagnosis = ref<DiagnosisResult | null>(null)

  // 是否已完成对话
  const isCompleted = ref(false)

  /**
   * 初始化新对话
   */
  const initChat = () => {
    currentChat.value = []
    error.value = null
    currentDiagnosis.value = null
    isCompleted.value = false
  }

  /**
   * 发送用户消息并获取 AI 响应
   */
  const sendMessage = async (userMessage: string) => {
    // 添加用户消息
    currentChat.value.push({
      role: 'user',
      content: userMessage,
      timestamp: Date.now()
    })

    loading.value = true
    error.value = null

    try {
      // 调用 DeepSeek API
      const aiResponse = await askDeepSeek(currentChat.value)

      // 添加 AI 响应
      currentChat.value.push({
        role: 'assistant',
        content: aiResponse,
        timestamp: Date.now()
      })

      // 如果对话满足条件，自动生成诊疗建议（可选）
      if (currentChat.value.length >= 6 && !isCompleted.value) {
        // 在对话 6 轮后（3 次对话交互）自动提示是否生成总结
        // 这里可以由用户手动触发
      }
    } catch (err) {
      error.value = err instanceof Error ? err.message : '发送消息失败'
      // 移除失败的消息
      currentChat.value.pop()
    } finally {
      loading.value = false
    }
  }

  /**
   * 生成诊疗报告（在对话结束时调用）
   */
  const generateReport = async () => {
    if (currentChat.value.length === 0) {
      error.value = '没有对话记录'
      return
    }

    loading.value = true
    error.value = null

    try {
      // 提取症状关键词
      const symptoms = await extractSymptoms(currentChat.value)

      // 生成诊疗总结
      const diagnosis = await generateDiagnosisSummary(currentChat.value, symptoms)

      currentDiagnosis.value = diagnosis
      isCompleted.value = true

      // 保存对话历史
      saveChatHistory(symptoms, diagnosis)
    } catch (err) {
      error.value = err instanceof Error ? err.message : '生成报告失败'
    } finally {
      loading.value = false
    }
  }

  /**
   * 保存对话历史
   */
  const saveChatHistory = (symptoms: SymptomKeyword[], diagnosis: DiagnosisResult) => {
    const historyItem: AIDiagnosis = {
      id: Date.now().toString(),
      messages: [...currentChat.value],
      symptoms,
      createdTime: Date.now(),
      suggestedDepartment: diagnosis.suggestedDepartment,
      summary: diagnosis.summary
    }

    chatHistories.value.unshift(historyItem)

    // 只保留最近 10 条记录
    if (chatHistories.value.length > 10) {
      chatHistories.value = chatHistories.value.slice(0, 10)
    }
  }

  /**
   * 获取对话历史
   */
  const getChatHistory = (id: string) => {
    return chatHistories.value.find((item) => item.id === id)
  }

  /**
   * 删除对话历史
   */
  const deleteChatHistory = (id: string) => {
    chatHistories.value = chatHistories.value.filter((item) => item.id !== id)
  }

  /**
   * 清空所有对话记录
   */
  const clearChat = () => {
    initChat()
  }

  return {
    // State
    currentChat,
    loading,
    error,
    chatHistories,
    currentDiagnosis,
    isCompleted,

    // Actions
    initChat,
    sendMessage,
    generateReport,
    getChatHistory,
    deleteChatHistory,
    clearChat
  }
})
