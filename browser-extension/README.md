# GetJobs 招呼语浏览器扩展

在 Edge 或 Chrome 的扩展管理页打开开发人员模式，选择「加载解压缩的扩展」，目录选择本目录 `browser-extension`。建议把图标固定到工具栏。

首次点击时，填写本机已安装的 Ollama 模型（默认 `qwen3:8b`），粘贴包含个人背景和撰写要求的提示词，再保存。支持 ChatGPTBox 的 `{{selection}}` 占位符。省略占位符时，扩展会把职位描述附在提示词末尾。模型和提示词仅保存在扩展的本地设置中。

在 BOSS 岗位详情页点击右下角「生成招呼语」，草稿会显示在页内悬浮窗。复制后手动发送。也可继续使用工具栏入口。更新扩展后，在扩展管理页重新加载扩展，再刷新已打开的 BOSS 页面。扩展只在用户点击后读取可见的单个 JD，使用本机 `http://127.0.0.1:11434/api/chat` 生成。页面上无法唯一确定岗位时，打开单独的职位详情页重试。

如果 Ollama 返回 403，在扩展管理页复制 **GetJobs 招呼语** 的 ID，把 `chrome-extension://<扩展 ID>` 加入 Ollama 的 `OLLAMA_ORIGINS`。已有来源用逗号分隔保留。编辑 systemd 的 Ollama 服务配置后，运行 `sudo systemctl restart ollama`。
