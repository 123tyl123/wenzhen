# DeepSeek AI 预问诊功能 - 完整实施指南

## 功能概述

本方案集成 DeepSeek AI 大模型，实现"AI 预问诊"功能，用户可通过多轮对话与 AI 助手交互，系统自动解析症状关键词、推荐就诊科室、提供初步建议。

## 已完成的实施内容

### ✅ 1. 类型定义 (`src/types/ai.d.ts`)
- `ChatMessage`: 对话消息结构
- `SymptomKeyword`: 症状关键词定义
- `AIDiagnosis`: 诊疗记录
- `DiagnosisResult`: 诊疗结果

### ✅ 2. AI 服务层 (`src/services/ai.ts`)
- `askDeepSeek()`: 与 AI 进行单轮对话
- `extractSymptoms()`: 从对话中自动提取症状关键词
- `generateDiagnosisSummary()`: 生成诊疗报告

### ✅ 3. 状态管理 (`src/stores/modules/ai.ts`)
- 使用 Pinia 管理 AI 对话状态
- 支持多轮对话、诊疗报告生成
- 维护对话历史记录

### ✅ 4. UI 组件 (`src/components/CpAIDiagnosis.vue`)
- AI 预问诊浮窗对话框
- 实时对话交互界面
- 诊疗结果展示页面
- 症状关键词可视化

### ✅ 5. 首页集成
- 在 `src/views/Home/index.vue` 添加 AI 预问诊入口

---

## 使用步骤

### 第一步：获取 DeepSeek API Key

1. 访问 [DeepSeek 官方网站](https://platform.deepseek.com)
2. 注册/登录账户
3. 进入 API 管理页面
4. 创建新的 API Key
5. 复制 API Key（妥善保管）

### 第二步：配置环境变量

编辑 `.env.local` 文件：

```bash
VITE_DEEPSEEK_API_KEY=sk_xxxxxxxxxxxxxxxx
VITE_DEEPSEEK_BASE_URL=https://api.deepseek.com
VITE_ENABLE_AI_DIAGNOSIS=true
```

**⚠️ 重要安全提示**：
- 不要将 `.env.local` 提交到 Git 仓库（已在 `.gitignore` 中）
- 不要在客户端代码中暴露 API Key
- 生产环境应使用后端代理调用 API

### 第三步：验证功能

1. 启动开发服务器：
```bash
pnpm dev
```

2. 访问首页（http://localhost:80）

3. 点击"AI 预问诊"按钮弹出对话框

4. 输入症状信息进行对话

5. 完成 2+ 轮对话后，点击"生成诊疗报告"

### 第四步：测试对话场景

#### 示例场景 1：头痛
```
用户：最近连续头痛了两天，主要是前额部分
AI：会询问头痛程度、有无伴随症状等
用户：疼痛程度是中等，有点恶心，但没有发烧
AI：确认症状后推荐科室和初步建议
```

#### 示例场景 2：胃部不适
```
用户：吃了油腻的食物后胃部不适
AI：询问详细症状、食欲、大便等
用户：有腹胀感，食欲下降
AI：推荐消化科，建议清淡饮食并就医
```

---

## 项目结构

```
src/
├── components/
│   └── CpAIDiagnosis.vue          # AI 预问诊组件（新建）
├── services/
│   ├── ai.ts                      # AI 服务层（新建）
│   └── ...
├── stores/
│   ├── modules/
│   │   ├── ai.ts                  # AI store（新建）
│   │   └── ...
│   └── index.ts                   # 已更新导出
├── types/
│   ├── ai.d.ts                    # AI 类型定义（新建）
│   └── ...
├── views/
│   ├── Home/
│   │   └── index.vue              # 已集成 AI 组件
│   └── ...
└── ...

├── .env.local                     # 环境配置（新建）
```

---

## 核心功能说明

### 1. 多轮对话流程

```
[用户输入症状] 
    ↓
[调用 DeepSeek API]
    ↓
[AI 回复并追问]
    ↓
[对话保存到 Store]
    ↓
[继续直到用户生成报告]
```

### 2. 症状解析流程

```
[对话历史] 
    ↓
[调用 AI 提取关键词]
    ↓
[返回结构化症状数据]
例：{
  symptom: "头痛",
  severity: "moderate",
  duration: "2天"
}
```

### 3. 诊疗建议生成

```
[对话 + 症状关键词]
    ↓
[调用 AI 生成总结]
    ↓
[返回诊疗结果]
例：{
  summary: "...",
  suggestedDepartment: "神经科",
  recommendations: [...],
  urgency: "medium"
}
```

---

## 生产环境部署建议

### ⚠️ 安全问题

当前实现在客户端直接使用 API Key，**仅适合开发/演示环境**。

### 生产环境方案

#### 方案 1：后端代理（推荐）

创建后端 API 端点代理 DeepSeek 请求：

```typescript
// 后端伪代码
app.post('/api/ai/chat', async (req, res) => {
  const { messages } = req.body
  
  // 后端持有 API Key，客户端看不到
  const response = await axios.post('https://api.deepseek.com/chat/completions', {
    messages,
    model: 'deepseek-chat'
  }, {
    headers: {
      'Authorization': `Bearer ${process.env.DEEPSEEK_API_KEY}`
    }
  })
  
  res.json(response.data)
})
```

然后修改 `src/services/ai.ts`：

```typescript
// 改为调用后端代理
export async function askDeepSeek(messages: ChatMessage[]): Promise<string> {
  const response = await request<DeepSeekResponse>('/ai/chat', 'POST', {
    messages
  })
  // ...
}
```

#### 方案 2：服务端渲染 + 环境变量注入

使用 Vite 的环境变量在构建时注入，确保 API Key 不暴露在客户端。

---

## API 成本估算

假设平均一次对话（5 轮） = 约 2000 tokens：

| 用户数 | 日均对话 | 月消耗 | 成本预估 |
|-------|---------|--------|---------|
| 100 | 200次 | 400K tokens | ~¥8 |
| 1000 | 2000次 | 4M tokens | ~¥80 |
| 10000 | 20000次 | 40M tokens | ~¥800 |

*基于 DeepSeek 定价标准，实际费用请查看 DeepSeek 官网*

---

## 常见问题

### Q: API Key 如何获取？
A: 访问 https://platform.deepseek.com，注册后在 API 管理页面创建 Key

### Q: 能否自定义诊疗提示词？
A: 可以，编辑 `src/services/ai.ts` 中的 `SYSTEM_PROMPT` 常量

### Q: 如何保存用户的诊疗历史？
A: 当前使用本地 Pinia Store，生产环境应连接后端数据库：
```typescript
// 调用后端接口保存
await saveDiagnosisHistory(diagnosis)
```

### Q: 能否集成其他 AI 模型（如 ChatGPT、Claude）？
A: 可以，修改 `askDeepSeek()` 函数的 API 调用部分即可

### Q: 首页加载速度受影响吗？
A: 不会，AI 组件只在用户点击时加载，不影响首页初始加载

---

## 故障排查

### 问题 1：API Key 无效

```
错误: API 请求失败: 401 Unauthorized
```

**解决方案**：
- 检查 `.env.local` 中的 API Key 是否正确
- 确认 API Key 未过期，在 DeepSeek 后台检查余额

### 问题 2：对话无响应

```
错误: Request timeout
```

**解决方案**：
- 检查网络连接
- 增加 `request timeout` 时间（当前 30s）
- 检查 DeepSeek API 服务状态

### 问题 3：症状解析错误

如果 AI 提取的症状关键词不准确：

- 修改 `extractSymptoms()` 中的提示词
- 增加对话轮数确保信息完整
- 提供更详细的症状描述

---

## 后续扩展建议

### 功能扩展
- [ ] 支持语音输入（集成语音转文字）
- [ ] 导出诊疗报告为 PDF
- [ ] 症状知识库集成
- [ ] 医生真人接诊快速路由

### 性能优化
- [ ] 添加对话缓存
- [ ] 流式响应支持（Server-Sent Events）
- [ ] WebSocket 实时通信
- [ ] 离线模式支持

### 数据安全
- [ ] 加密敏感信息存储
- [ ] 实现隐私合规（GDPR/个保法）
- [ ] 审计日志记录
- [ ] 数据自动清理策略

---

## 参考资源

- [DeepSeek API 文档](https://platform.deepseek.com/api-docs)
- [Vue 3 官方文档](https://vuejs.org)
- [Pinia 状态管理](https://pinia.vuejs.org)
- [Vant UI 组件库](https://vant-ui.github.io)

---

## 支持与反馈

如有技术问题或需要优化建议，欢迎反馈！

---

*最后更新：2026年3月*
