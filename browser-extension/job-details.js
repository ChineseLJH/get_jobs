// This function is serialized by chrome.scripting and runs in the current tab.
globalThis.getJobsReadCurrentJob = function readCurrentJob() {
  const host = location.hostname;
  if (host !== "zhipin.com" && !host.endsWith(".zhipin.com")) {
    throw new Error("请先打开 BOSS 直聘的岗位详情。");
  }

  const panels = [".job-detail-container", ".job-detail-box", ".job-detail", ".job-detail-section", ".job-box"];
  // .job-sec-text is also used by the GetJobs BOSS worker.
  const descriptions = document.querySelectorAll(
    ".job-sec-text, .job-detail-container .job-desc, .job-detail-box .job-desc, .job-detail .job-desc, .job-detail-section .job-desc"
  );
  const visibleDescriptions = [...descriptions].filter((element) => {
    const style = getComputedStyle(element);
    return element.getClientRects().length && style.visibility === "visible" && element.innerText.trim();
  });

  if (visibleDescriptions.length !== 1) {
    throw new Error("无法确定当前岗位的 JD。请打开单独的职位详情页后重试。");
  }

  const description = visibleDescriptions[0];
  const panel = description.closest(panels.join(", "));
  const title = panel?.querySelector(".job-name, .job-title, .name h1, h1")?.innerText.trim()
    || (location.pathname.startsWith("/job_detail/") ? document.querySelector(".job-banner h1")?.innerText.trim() : "");
  return { title, description: description.innerText.trim() };
};
