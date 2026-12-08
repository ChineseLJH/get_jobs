import { generateGreeting } from "./greeting.js";

chrome.runtime.onMessage.addListener((message, sender, respond) => {
  if (message?.type !== "getjobs:generate-greeting" || !sender.tab || !sender.url) return;
  const { protocol, hostname } = new URL(sender.url);
  if (protocol !== "https:" || (hostname !== "zhipin.com" && !hostname.endsWith(".zhipin.com"))) return;

  const job = message.job;
  if (typeof job?.description !== "string" || !job.description.trim()) return;

  async function generate() {
    const { config } = await chrome.storage.local.get("config");
    if (!config?.model || !config?.prompt) {
      return { error: "请先在工具栏扩展里保存模型和提示词。" };
    }
    return { draft: await generateGreeting(job, config) };
  }

  generate().then(respond, (error) => respond({ error: error.message }));
  return true;
});
