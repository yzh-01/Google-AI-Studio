# Image2Story AI

基于 Gemini 的图片故事生成实验：上传一张图片，系统会分析画面中的氛围、场景与感官细节，生成一段英文故事开篇，并支持 AI 语音朗读。

[在 Google AI Studio 中查看原始应用](https://ai.studio/apps/e5c31abb-639e-4d97-9c5e-700ed53fc1e4)

## 功能

- 上传 PNG、JPG 或 WebP 图片，单张最大 10 MB。
- 根据图片生成约 60–90 个英文单词的故事开篇。
- 重新生成故事或复制生成文本。
- 使用 Gemini TTS 生成语音，并支持播放与暂停。

## 技术栈

- React 19 + TypeScript
- Vite 6 + Tailwind CSS 4 + Motion
- Express 4
- Google Gen AI SDK

## 本地运行

需要 Node.js 18+ 和可用的 Gemini API Key。

```bash
npm install
cp .env.example .env
```

Windows PowerShell 可以使用：

```powershell
Copy-Item .env.example .env
```

在 `.env` 中填写：

```dotenv
GEMINI_API_KEY="your-gemini-api-key"
```

启动开发服务器：

```bash
npm run dev
```

访问 `http://localhost:3000`。

## 构建与检查

```bash
npm run lint
npm run build
npm start
```

## 当前边界

- 当前不包含用户账户、故事历史或数据库持久化。
- 页面中的 `Library` 与 `Settings` 为占位入口。
- 上传的图片与生成文本会发送至 Gemini API；本服务端不会主动将内容写入数据库。
