# 移动视频智能识别与结构化分析系统

移动视频智能识别与结构化分析系统是一款专为移动端（手机/平板）设计的轻量化、高性能视频 AI 分析平台。该系统集成了实时目标检测、人脸识别、OCR 文字识别以及特定行为识别（如摔倒监测），并将分析结果转化为结构化的 JSON/CSV 数据，支持一键导出分析报告。

## 🛠 技术栈

### 前端 (Frontend)
- **核心框架**: React 18 + TypeScript + Vite
- **样式方案**: Tailwind CSS (现代、响应式设计)
- **动画库**: Framer Motion (平滑过渡与微交互)
- **图标库**: Lucide React
- **网络请求**: Axios

### 后端 (Backend)
- **核心框架**: FastAPI (高性能异步 Python 框架)
- **对象映射**: SQLAlchemy 2.0 (ORM)
- **数据校验**: Pydantic v2
- **数据分析**: Pandas (用于 CSV 结构化导出)
- **数据库**: PostgreSQL 15

## 🚀 启动指南 (How to Run)

### 方式一：Docker 一键启动 (推荐)
只需确保已安装 Docker Desktop，在项目根目录下执行：

```bash
docker compose up --build
```

等待容器构建并运行后，即可通过以下地址访问服务：
- **前端界面**: [http://localhost:3207](http://localhost:3207)
- **后端 API (Swagger)**: [http://localhost:8207/docs](http://localhost:8207/docs)

### 方式二：本地分步开发启动

**1. 后端启动 (Python 3.11+):**
```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --host 0.0.0.0 --port 8207 --reload
```

**2. 前端启动 (Node 20+):**
```bash
cd frontend
npm install
npm run dev -- --port 3207
```

## ✨ 核心特征

1. **极致交互设计**: 
   - 采用大圆角、高留白、微妙渐变与毛玻璃（Glassmorphism）效果。
   - 所有删除操作均通过自定义 UI 动画模态框确认，增强系统专业感。
2. **全天候识别监控**: 实时模拟采集流，叠加高精度识别框，置信度动态展示。
3. **结构化资产管理**: 识别结果自动持久化，支持按时间与标签检索，生成标准化分析 CSV 报告。
4. **模型热更新技术**: 支持在不重启系统的情况下，远程拉取并下发最新的 TFLite/CoreML 推理模型。

## 🧪 测试账号
- **Admin**: 系统当前无需登录，直接进入主控制台。

---
Produced by Antigravity AI Engine.
