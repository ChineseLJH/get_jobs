(() => {
  const host = document.createElement("div");
  host.id = "getjobs-greeting-widget";
  const shadow = host.attachShadow({ mode: "closed" });
  shadow.innerHTML = `
    <style>
      :host {
        all: initial;
        position: fixed;
        right: 24px;
        bottom: 24px;
        z-index: 2147483647;
        font: 14px system-ui, sans-serif;
        color: #153138;
      }
      [hidden] { display: none !important; }
      button { font: inherit; cursor: pointer; }
      button:disabled { cursor: wait; }
      .launch, .copy {
        background: #075b55;
        color: white;
        border: 0;
        border-radius: 8px;
        padding: 8px 14px;
      }
      .launch { display: block; margin-left: auto; box-shadow: 0 4px 16px #142c3533; }
      .panel {
        box-sizing: border-box;
        width: min(355px, calc(100vw - 48px));
        margin-bottom: 8px;
        padding: 14px;
        background: white;
        border: 1px solid #c5d5d4;
        border-radius: 12px;
        box-shadow: 0 6px 24px #142c3533;
      }
      header { display: flex; justify-content: space-between; align-items: center; }
      .close { background: transparent; border: 0; color: inherit; font-size: 20px; }
      p { margin: 8px 0; overflow-wrap: anywhere; }
      textarea {
        box-sizing: border-box;
        width: 100%;
        padding: 8px;
        border: 1px solid #abbfbe;
        border-radius: 6px;
        color: inherit;
        background: white;
        font: inherit;
        resize: vertical;
      }
      .copy { margin-top: 6px; }
    </style>
    <section class="panel" aria-label="岗位招呼语" hidden>
      <header><strong>岗位招呼语</strong><button class="close" type="button" aria-label="关闭">×</button></header>
      <p role="status"></p>
      <textarea rows="5" aria-label="招呼语草稿" hidden></textarea>
      <button class="copy" type="button" hidden>复制</button>
    </section>
    <button class="launch" type="button" aria-expanded="false">生成招呼语</button>
  `;

  const panel = shadow.querySelector(".panel");
  const launch = shadow.querySelector(".launch");
  const status = shadow.querySelector("[role=status]");
  const output = shadow.querySelector("textarea");
  const copy = shadow.querySelector(".copy");

  shadow.querySelector(".close").addEventListener("click", () => {
    panel.hidden = true;
    launch.setAttribute("aria-expanded", "false");
    launch.focus();
  });

  launch.addEventListener("click", async () => {
    panel.hidden = false;
    launch.setAttribute("aria-expanded", "true");
    launch.disabled = true;
    output.hidden = copy.hidden = true;
    status.textContent = "正在读取岗位详情…";

    try {
      const job = await globalThis.getJobsReadCurrentJob();
      status.textContent = job.title ? `正在生成 · ${job.title}` : "正在用本地模型生成…";
      let response;
      try {
        response = await chrome.runtime.sendMessage({ type: "getjobs:generate-greeting", job });
      } catch (error) {
        throw new Error(`扩展通信失败。请刷新 BOSS 页面后重试。（${error.message}）`);
      }
      if (!response?.draft) throw new Error(response?.error || "扩展没有返回草稿，请刷新网页后重试。");

      output.value = response.draft;
      output.hidden = copy.hidden = false;
      status.textContent = job.title || "已生成草稿";
    } catch (error) {
      status.textContent = error.message;
    } finally {
      launch.disabled = false;
    }
  });

  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(output.value);
      status.textContent = "已复制。";
    } catch {
      output.focus();
      output.select();
      status.textContent = "请按 Ctrl+C 复制。";
    }
  });

  document.body.append(host);
})();
