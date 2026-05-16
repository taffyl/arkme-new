这是一个为 **Arkme** 项目生成的 [README.md](file://e:\github\arkme\README.md)。它结合了前端（TypeScript/React）和后端（Python/FastAPI/LangChain）的结构，清晰地描述了项目背景、功能模块、技术栈以及启动方式。

---

# Arkme

**Arkme** 是一个基于 AI 的智能“安排”管理应用 Demo。它旨在重新定义传统的待办事项、日程和任务管理，通过自然语言交互和 AI 智能体（Agent），自动从对话中识别、提取并管理用户的未来计划。

本项目包含：
- **Frontend**: 基于 React + TypeScript + Vite 的移动端优先 Web 应用。
- **Backend**: 基于 FastAPI + LangChain + ReAct Agent 的智能后端服务，负责自然语言理解与事务提取。

## 📖 项目背景

在传统的工具软件中，待办、日程、任务、提醒等功能分散且割裂。Arkme 提出了 **“安排 (Arrangement)”** 这一抽象概念，统一处理所有“尚未发生但需要执行”的事项。

核心设计理念：
1. **AI 驱动识别**：从私聊、群聊或自言自语中自动识别意图（如“明天去医院”），生成安排项。
2. **上下文归集**：将同一事项相关的多条对话合并，保留完整上下文。
3. **无焦虑完成机制**：避免传统任务管理软件带来的“逾期焦虑”，提供“以后再说”等优雅的处理方式。
4. **人机协作**：支持手动创建，也支持 AI 自动判断完成状态。

## ✨ 主要功能

### 前端 (Client)
- **移动端适配界面**：简洁舒适的 UI 设计，包含聊天列表、安排详情、空状态等组件。
- **安排模块 (Arrangement)**：
  - 查看待处理/已完成的安排列表。
  - 手动创建/编辑安排。
  - 查看安排关联的对话上下文。
- **消息控制台 (Admin Message Console)**：用于测试和模拟消息发送，触发后端 AI 分析。
- **本地数据模拟**：内置 Mock 数据用于演示交互流程。

### 后端 (Server)
- **ReAct Agent**：基于 LangChain 的智能体，具备“思考-行动-观察”能力。
- **自然语言解析**：
  - 识别用户消息是否为“事务安排”。
  - 提取关键要素：时间、地点、人物、内容、优先级。
  - 自动解析相对时间（如“明天下午三点”）。
- **API 服务**：
  - `/api/analyze-message`: 接收消息，返回结构化安排数据。
  - `/api/chat`: 通用聊天接口。
  - `/api/arrangements`: 安排的 CRUD 操作。
- **工具调用**: 集成当前时间、地点获取工具，辅助时间解析。

## 🛠️ 技术栈

### Frontend
- **Framework**: React 18+
- **Language**: TypeScript
- **Build Tool**: Vite
- **Styling**: CSS Modules / Tailwind (参考 `styles/globals.css`)
- **State Management**: React Hooks (`useState`, `useEffect`, custom hooks like [useArrangementAnalyzer](file://e:\github\arkme\src\hooks\useArrangementAnalyzer.ts#L11-L119))

### Backend
- **Framework**: FastAPI
- **AI Framework**: LangChain, LangGraph
- **LLM Integration**: OpenAI Compatible API (supports Gemini, GPT-4, etc.)
- **Database**: MySQL (configured via `config/database.yml`)
- **Logging**: Custom logger with file rotation

## 🚀 快速开始

### 前置要求
- Node.js >= 18
- Python >= 3.9
- pip (Python package manager)

### 1. 后端启动 (Backend)

进入后端目录：
```bash
cd backend
```

安装依赖：
```bash
pip install -r requirements.txt
```

配置环境变量：
复制 `.env.example` 为 `.env` 并填写你的 LLM API Key：
```bash
cp .env.example .env
# 编辑 .env 文件，设置 OPENAI_API_KEY 和 OPENAI_MODEL
```

启动服务：
```bash
python main.py
```
后端服务将在 `http://localhost:8000` 运行。你可以访问 `http://localhost:8000/docs` 查看 Swagger API 文档。

### 2. 前端启动 (Frontend)

进入项目根目录（或 `src` 同级目录，取决于具体结构，通常在根目录）：
```bash
# 假设在项目根目录
npm install
npm run dev
```

前端服务将在 `http://127.0.0.1:5173` 运行。

### 3. 测试入口

- **移动端 Demo**: [http://127.0.0.1:5173/](http://127.0.0.1:5173/)
- **消息测试后台**: [http://127.0.0.1:5173/sendtest](http://127.0.0.1:5173/sendtest)

> **注意**: 如果 5173 端口被占用，Vite 会自动分配新端口。

## 📂 项目结构

```text
arkme/
├── src/                  # 前端源代码
│   ├── api/              # API 请求封装
│   ├── components/       # UI 组件 (ChatBubble, ArrangementList, etc.)
│   ├── data/             # Mock 数据
│   ├── hooks/            # 自定义 Hooks
│   ├── layouts/          # 页面布局
│   ├── pages/            # 页面路由 (Home, Arrangement, Records, AdminMessageConsole)
│   ├── types/            # TypeScript 类型定义
│   └── App.tsx           # 本地测试入口
├── backend/              # 后端源代码
│   ├── agent/            # LangChain Agent 逻辑 (ReAct, Tools)
│   ├── config/           # 配置文件 (DB, Prompts, RAG)
│   ├── model/            # LLM 模型工厂
│   ├── utils/            # 工具函数 (Logger, Path, Config Loader)
│   ├── prompts/          # System Prompts
│   ├── main.py           # FastAPI 入口
│   └── requirements.txt  # Python 依赖
├── README.md             # 项目说明
└── AGENTS.md             # 候选人答题规范 (如有)
```

## 🤖 AI 交互逻辑说明

后端 Agent 遵循以下流程处理消息：

1. **接收消息**: 前端发送用户文本至 `/api/analyze-message`。
2. **意图判断**: Agent 判断该消息是否包含“未来需要执行的事务”。
   - 是 -> 进入提取流程。
   - 否 -> 返回 `is_arrangement: false`。
3. **信息提取**:
   - 调用 [get_time_now()](file://e:\github\arkme\backend\agent\tools\agent_tools.py#L21-L22) 获取基准时间。
   - 解析相对时间（如“后天”、“下周一”）。
   - 提取地点、人物、优先级。
4. **返回结果**: 返回标准化的 JSON 对象，前端据此创建或更新安排项。

**示例 Prompt 逻辑 (`backend/prompts/system_prompt.txt`)**:
> "你是日常事务管理助手... 判断用户的话是否是未来安排的事务... 返回 JSON 字符串或 'None'..."

## 📝 开发规范 (针对候选人)

如果你是参与本项目的候选人，请遵循以下步骤：

1. **阅读规范**: 请先阅读 [AGENTS.md](file://e:\github\arkme\AGENTS.md) 和 `docs/candidate-rules.md`。
2. **需求分析**: 结合 [README.md](file://e:\github\arkme\README.md) 中的原始需求口述，利用 AI 梳理核心功能点。
3. **迭代开发**:
   - **V1**: 搭建框架，实现手动创建/完成安排的基础交互。
   - **V2**: 接入 AI API，实现单场景（如私聊）的自动识别。
   - **V3**: 优化多场景识别（群聊、隐喻）、合并机制及完成状态自动判断。
4. **提交代码**: 完成后推送到你的 GitHub，并提交链接。

## 📄 License

This project is for demonstration and assessment purposes only.