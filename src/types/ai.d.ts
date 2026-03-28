// AI 预问诊相关类型定义

/** 对话消息类型 */
export type ChatMessage = {
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp?: number
}

/** 症状关键词识别结果 */
export type SymptomKeyword = {
  symptom: string // 症状名称
  severity: 'mild' | 'moderate' | 'severe' // 严重程度
  duration?: string // 持续时间
}

/** AI 预问诊对话记录 */
export type AIDiagnosis = {
  id: string
  messages: ChatMessage[]
  symptoms: SymptomKeyword[] // 解析出的症状关键词
  createdTime: number
  suggestedDepartment?: string // 建议科室
  summary?: string
}

/** DeepSeek API 请求格式 */
export type DeepSeekRequest = {
  model: string
  messages: ChatMessage[]
  temperature?: number
  max_tokens?: number
  stream?: boolean
}

/** DeepSeek API 响应格式 */
export type DeepSeekResponse = {
  id: string
  object: string
  created: number
  model: string
  choices: Array<{
    index: number
    message: ChatMessage
    finish_reason: string
  }>
  usage: {
    prompt_tokens: number
    completion_tokens: number
    total_tokens: number
  }
}

/** 预问诊结果 */
export type DiagnosisResult = {
  summary: string // 诊断总结
  keywords: SymptomKeyword[] // 识别的症状关键词
  suggestedDepartment: string // 建议科室
  recommendations: string[] // 建议
  urgency: 'low' | 'medium' | 'high' // 紧急程度
}
