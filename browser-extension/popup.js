import "./job-details.js";
import { generateGreeting } from "./greeting.js";

const status = document.querySelector("#status");
const output = document.querySelector("#draft");
const result = document.querySelector("#result");
const settings = document.querySelector("#settings");
const form = document.querySelector("#config");
const model = document.querySelector("#model");
const prompt = document.querySelector("#prompt");
const generate = document.querySelector("#generate");

let config;

async function generateDraft() {
  generate.disabled = true;
  result.hidden = true;
  status.textContent = "正在读取岗位详情…";
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.url || !/^https?:\/\/([\w-]+\.)*zhipin\.com(?=[:/]|$)/i.test(tab.url)) {
      throw new Error("请先打开 BOSS 直聘的岗位详情。");
    }

    const [{ result: job, error }] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: globalThis.getJobsReadCurrentJob,
    });
    if (!job) throw new Error(error?.message || "无法确定当前岗位的 JD。请打开单独的职位详情页后重试。");

    status.textContent = job.title ? `正在生成 · ${job.title}` : "正在用本地模型生成…";
    const draft = await generateGreeting(job, config);
    output.value = draft;
    result.hidden = false;
    status.textContent = job.title || "已生成草稿";
  } catch (error) {
    status.textContent = error.message;
  } finally {
    generate.disabled = false;
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const next = { model: model.value.trim(), prompt: prompt.value.trim() };
  if (!next.model || !next.prompt) {
    status.textContent = "请填写模型和提示词。";
    return;
  }
  try {
    await chrome.storage.local.set({ config: next });
    config = next;
    generate.disabled = false;
    settings.open = false;
    status.textContent = "设置已保存。";
  } catch (error) {
    status.textContent = error.message;
  }
});

generate.addEventListener("click", generateDraft);

document.querySelector("#copy").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(output.value);
    status.textContent = "已复制。";
  } catch {
    output.select();
    status.textContent = "请按 Ctrl+C 复制。";
  }
});

try {
  ({ config } = await chrome.storage.local.get("config"));
  if (config) {
    model.value = config.model;
    prompt.value = config.prompt;
    await generateDraft();
  } else {
    settings.open = true;
    status.textContent = "先保存你的模型和招呼语提示词。";
  }
} catch (error) {
  status.textContent = error.message;
}
