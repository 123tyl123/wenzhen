import type {
  ChatMessage,
  DeepSeekRequest,
  DeepSeekResponse,
  DiagnosisResult,
  SymptomKeyword
} from '@/types/ai'
import axios from 'axios'

// 创建独立的 axios 实例用于 DeepSeek API（因为它不需要医疗 API 的 token）
const deepseekInstance = axios.create({
  baseURL: import.meta.env.VITE_DEEPSEEK_BASE_URL || 'https://api.deepseek.com',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json'
  }
})

// 请求拦截器：添加 API key
deepseekInstance.interceptors.request.use((config) => {
  const apiKey = import.meta.env.VITE_DEEPSEEK_API_KEY
  if (!apiKey) {
    throw new Error(
      '❌ DeepSeek API Key 未配置！请在 .env.development 中添加 VITE_DEEPSEEK_API_KEY'
    )
  }
  if (config.headers) {
    config.headers['Authorization'] = `Bearer ${apiKey}`
  }
  return config
})

/**
 * 系统级别的提示词，用于引导 AI 进行医学问诊
 */
const SYSTEM_PROMPT = `你是一个专业的医学预问诊助手。你的职责是：
1. 通过与用户的多轮对话，了解患者的症状、病史、用药等信息
2. 识别和提取症状关键词，包括症状名称、严重程度、持续时间等
3. 根据描述的症状，推荐可能的医疗科室
4. 给出初步的诊疗建议（强调这不是医学诊断，只是预问诊）

对话规则：
- 首先友好问好，询问患者主要症状
- 逐步深入了解症状详情（何时开始、是否加重、伴随症状等）
- 遵循医学逻辑，问相关的鉴别诊断问题
- 最后总结症状，推荐科室和初步建议
- 强调患者应该咨询真正的医生获得准确诊断

对话长度：通常 5-10 轮对话，不超过 15 轮`

/**
 * 单轮对话请求 - 与 DeepSeek API 通信
 */
export async function askDeepSeek(messages: ChatMessage[]): Promise<string> {
  try {
    const request: DeepSeekRequest = {
      model: 'Qwen/Qwen2.5-7B-Instruct',
      messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...messages],
      temperature: 0.7,
      max_tokens: 1000,
      stream: false
    }

    const response = await deepseekInstance.post<DeepSeekResponse>('/chat/completions', request)

    if (response.data.choices && response.data.choices.length > 0) {
      return response.data.choices[0].message.content
    }

    throw new Error('DeepSeek API 返回空响应')
  } catch (error) {
    console.error('DeepSeek API 请求失败:', error)
    if (axios.isAxiosError(error)) {
      throw new Error(`API 请求失败: ${error.message}`)
    }
    throw error
  }
}

/**
 * 症状关键词提取 - 通过 AI 从对话历史中识别症状
 */
export async function extractSymptoms(messages: ChatMessage[]): Promise<SymptomKeyword[]> {
  const extractPrompt = `请从以下医学对话中提取症状关键词。
返回 JSON 格式，包含以下字段：
- symptom: 症状名称
- severity: 严重程度 (mild/moderate/severe)
- duration: 持续时间描述

对话内容：
${messages.map((m) => `${m.role}: ${m.content}`).join('\n')}

请返回 JSON 数组格式：[{"symptom": "...", "severity": "...", "duration": "..."}]`

  try {
    const request: DeepSeekRequest = {
      model: 'Qwen/Qwen2.5-7B-Instruct',
      messages: [
        {
          role: 'system',
          content:
            '你是医学文本分析专家，擅长从医学对话中提取关键信息。只返回 JSON 格式，不需要其他文字。'
        },
        {
          role: 'user',
          content: extractPrompt
        }
      ],
      temperature: 0.3,
      max_tokens: 500,
      stream: false
    }

    const response = await deepseekInstance.post<DeepSeekResponse>('/chat/completions', request)
    const content = response.data.choices[0].message.content

    // 解析 JSON 响应
    const jsonMatch = content.match(/\[[\s\S]*\]/)
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0])
    }

    return []
  } catch (error) {
    console.error('症状提取失败:', error)
    return []
  }
}

/**
 * 生成诊疗总结和建议
 */
export async function generateDiagnosisSummary(
  messages: ChatMessage[],
  symptoms: SymptomKeyword[]
): Promise<DiagnosisResult> {
  const summaryPrompt = `基于以下医学对话和识别的症状，生成一份诊疗建议总结。

对话记录：
${messages.map((m) => `${m.role}: ${m.content}`).join('\n')}

识别的症状：
${symptoms
  .map((s) => `- ${s.symptom}（严重程度：${s.severity}，持续时间：${s.duration || '未说明'}）`)
  .join('\n')}

请返回 JSON 格式，包含以下字段：
{
  "summary": "症状总结（2-3句话）",
  "suggestedDepartment": "推荐科室（如：内科、神经科、皮肤科等）",
  "recommendations": ["建议1", "建议2", "建议3"],
  "urgency": "紧急程度 (low/medium/high)"
}

只返回 JSON，不需要其他文字。`

  try {
    const request: DeepSeekRequest = {
      model: 'Qwen/Qwen2.5-7B-Instruct',
      messages: [
        {
          role: 'system',
          content:
            '你是医学背景的咨询分析师。根据症状信息生成专业的诊疗建议。强调任何建议都应该由真正的医生确认。只返回 JSON 格式。'
        },
        {
          role: 'user',
          content: summaryPrompt
        }
      ],
      temperature: 0.5,
      max_tokens: 800,
      stream: false
    }

    const response = await deepseekInstance.post<DeepSeekResponse>('/chat/completions', request)
    const content = response.data.choices[0].message.content

    // 解析 JSON 响应
    const jsonMatch = content.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      const result = JSON.parse(jsonMatch[0])
      return {
        summary: result.summary || '未能生成总结',
        keywords: symptoms,
        suggestedDepartment: result.suggestedDepartment || '内科',
        recommendations: Array.isArray(result.recommendations) ? result.recommendations : [],
        urgency: result.urgency || 'medium'
      }
    }

    throw new Error('无法解析诊疗总结')
  } catch (error) {
    console.error('生成诊疗总结失败:', error)
    return {
      summary: '无法生成总结，请咨询真实医生',
      keywords: symptoms,
      suggestedDepartment: '内科',
      recommendations: ['请尽快咨询专业医生'],
      urgency: 'high'
    }
  }
}
// /*  */提示词工程（Prompt Engineering）做得很好（通过 System 角色控制、强制 JSON 输出、不同的 Temperature 设置
/* ），并且对 LLM 返回结果的不确定性做好了正则清洗和兜底处理


这就是目前“AI 原生应用开发（AI Native）”的核心精髓：
你不能把大模型当成传统的 API（传 A 必得 B）。大模型是一个有概率波动的黑盒。
通过 System 限制它的脑回路，通过 Temperature 调节它的跳跃度，最后通过 JSON+正则 强行把它发散的
语言约束成程序能看懂的数据 */
