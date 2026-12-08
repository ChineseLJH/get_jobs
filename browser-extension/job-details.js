// This function is serialized by chrome.scripting and runs in the current tab.
globalThis.getJobsReadCurrentJob = async function readCurrentJob() {
  const host = location.hostname;
  if (host !== "zhipin.com" && !host.endsWith(".zhipin.com")) {
    throw new Error("请先打开 BOSS 直聘的岗位详情。");
  }

  const isDetailPage = location.pathname.startsWith("/job_detail/");
  const panels = ".job-detail-container, .job-detail-box, .job-detail, .job-detail-section, .job-box";
  // .job-sec-text is also used by the GetJobs BOSS worker.
  const selector = ".job-sec-text, .job-detail-container .job-desc, .job-detail-box .job-desc, "
    + ".job-detail .job-desc, .job-detail-section .job-desc";

  let lastCount;
  let previousJob;
  for (let attempt = 0; attempt <= 12; attempt++) {
    const visible = [...document.querySelectorAll(selector)].filter((element) => {
      return element.getClientRects().length
        && getComputedStyle(element).visibility === "visible"
        && !element.closest('[aria-hidden="true"], [inert]')
        && element.innerText.trim();
    });
    // The description wrapper and its text element can both match on the same page.
    const descriptions = visible.filter((element) => {
      return !visible.some((other) => other !== element && element.contains(other));
    });

    let candidates = descriptions;
    if (isDetailPage) {
      const sections = ".job-sec, .job-detail-section";
      const jobSections = descriptions.filter((element) => {
        const heading = element.closest(sections)?.querySelector("h2, h3, h4, .section-title");
        return /^(职位描述|岗位描述|工作内容|岗位职责)[：:]?$/.test(heading?.innerText.trim() ?? "");
      });
      const mainDescriptions = descriptions.filter((element) => element.matches(".job-sec-text"));
      if (jobSections.length) {
        candidates = jobSections;
      } else if (mainDescriptions.length) {
        candidates = mainDescriptions;
      }
    }

    lastCount = candidates.length;
    if (lastCount === 1) {
      const description = candidates[0];
      const panel = description.closest(panels);
      const pageTitle = isDetailPage ? document.querySelector(".job-banner h1")?.innerText.trim() : "";
      const title = pageTitle || panel?.querySelector(".job-name, .job-title, .name h1, h1")?.innerText.trim();
      const job = { title, description: description.innerText.trim() };
      if (previousJob?.element === description
          && previousJob.job.title === job.title
          && previousJob.job.description === job.description) return job;
      previousJob = { element: description, job };
    } else {
      previousJob = undefined;
    }

    if (attempt < 12) await new Promise((resolve) => setTimeout(resolve, 200));
  }

  if (lastCount > 1) {
    throw new Error(isDetailPage
      ? "详情页有多个相似的正文区块，无法确认当前 JD。"
      : "页面同时显示多个 JD。请打开单独的职位详情页后重试。");
  }
  throw new Error("未能读到稳定的 JD。请等岗位职责加载出来，再点击生成。");
};
