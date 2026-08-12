/* =====================================================
   Video Downloader — Main App / Controller
   Initializes chatbot & downloader, wires UI events
   ===================================================== */

document.addEventListener("DOMContentLoaded", () => {
  // ---------- Elements ----------
  const urlInput = document.getElementById("urlInput");
  const downloadBtn = document.getElementById("downloadBtn");
  const btnText = document.getElementById("btnText");
  const spinner = document.getElementById("spinner");
  const resultArea = document.getElementById("resultArea");
  const toast = document.getElementById("toast");

  // ---------- Helpers ----------
  function showToast(message, type = "") {
    toast.textContent = message;
    toast.className = `toast ${type}`;
    toast.classList.remove("hidden");
    setTimeout(() => {
      toast.classList.add("hidden");
    }, 3500);
  }

  function setLoading(isLoading) {
    if (isLoading) {
      btnText.classList.add("hidden");
      spinner.classList.remove("hidden");
      downloadBtn.disabled = true;
    } else {
      btnText.classList.remove("hidden");
      spinner.classList.add("hidden");
      downloadBtn.disabled = false;
    }
  }

  function formatDuration(seconds) {
    if (!seconds) return null;
    const s = Math.round(seconds);
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
    return `${m}:${String(sec).padStart(2, "0")}`;
  }

  // ---------- Render Result ----------
  function renderResult(result) {
    const card = document.createElement("div");
    card.className = "result-card";

    card.innerHTML = `
      <div class="result-title">✅ ${result.platform} video ready!</div>
      <div class="result-meta">
        📹 <strong>${result.title}</strong>
        ${result.duration ? `<br />⏱️ Duration: ${formatDuration(result.duration)}` : ""}
      </div>
      <div class="result-actions">
        <button class="btn btn-success btn-sm" id="downloadNowBtn">⬇️ Download Now</button>
        <button class="btn btn-outline btn-sm" id="askBotBtn">🤖 Ask Assistant</button>
      </div>
    `;

    resultArea.innerHTML = "";
    resultArea.appendChild(card);
    card.scrollIntoView({ behavior: "smooth", block: "center" });

    // Download button
    document.getElementById("downloadNowBtn").addEventListener("click", () => {
      DOWNLOADER.triggerDownload(result.url, result.title, "mp4");
      showToast("Download started! Check your browser downloads.", "success");
    });

    // Ask bot
    document.getElementById("askBotBtn").addEventListener("click", () => {
      CHATBOT.open();
      CHATBOT.lastDownload = result;
    });
  }

  function renderError(message) {
    const card = document.createElement("div");
    card.className = "result-card error";
    card.innerHTML = `
      <div class="result-title">⚠️ Download Failed</div>
      <div class="result-meta">${message}</div>
      <div class="result-actions">
        <button class="btn btn-outline btn-sm" id="tryAgainBtn">🔄 Try Again</button>
      </div>
    `;

    resultArea.innerHTML = "";
    resultArea.appendChild(card);

    document.getElementById("tryAgainBtn").addEventListener("click", () => {
      resultArea.innerHTML = "";
      urlInput.focus();
    });
  }

  // ---------- Download Handler ----------
  async function handleDownload() {
    const url = urlInput.value.trim();
    if (!url) {
      showToast("Please paste a video link first!", "error");
      urlInput.focus();
      return;
    }

    setLoading(true);
    resultArea.innerHTML = "";

    try {
      const result = await DOWNLOADER.handleDownload(url);
      renderResult(result);
      showToast("Video ready! Click Download Now.", "success");
    } catch (err) {
      renderError(err.message);
      showToast("Download failed. Check the link and try again.", "error");
    } finally {
      setLoading(false);
    }
  }

  // ---------- Events ----------
  downloadBtn.addEventListener("click", handleDownload);

  urlInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") handleDownload();
  });

  // Clear result when typing a new link
  urlInput.addEventListener("input", () => {
    resultArea.innerHTML = "";
  });

  // ---------- Init Chatbot ----------
  CHATBOT.init();

  // Expose for potential dev/testing
  window.VideoDownloader = {
    DOWNLOADER,
    CHATBOT,
    handleDownload,
  };
});