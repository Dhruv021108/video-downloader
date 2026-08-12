/* =====================================================
   Video Downloader — Downloader Module
   Uses free cobalt.tools API (no auth required)
   ===================================================== */

const DOWNLOADER = {
  // Free API — cobalt.tools is a well-known public downloader API
  API_URL: "https://api.cobalt.tools/api/json",

  // Supported URL patterns
  patterns: [
    /youtube\.com\/(watch|shorts|embed)/,
    /youtu\.be\//,
    /instagram\.com\/(reel|p|tv|stories)/,
    /tiktok\.com\//,
    /twitter\.com\//,
    /x\.com\//,
    /facebook\.com\/(watch|reel|video)/,
    /vimeo\.com\//,
    /reddit\.com\//,
    /pinterest\.com\//,
    /dailymotion\.com\//,
  ],

  /**
   * Check if URL is supported
   */
  isSupported(url) {
    try {
      const u = new URL(url);
      return this.patterns.some((pattern) => pattern.test(u.href));
    } catch {
      return false;
    }
  },

  /**
   * Detect platform name from URL
   */
  detectPlatform(url) {
    try {
      const u = url.toLowerCase();
      if (/youtube\.com|youtu\.be/.test(u)) return "YouTube";
      if (/instagram\.com/.test(u)) return "Instagram";
      if (/tiktok\.com/.test(u)) return "TikTok";
      if (/twitter\.com|x\.com/.test(u)) return "Twitter / X";
      if (/facebook\.com/.test(u)) return "Facebook";
      if (/vimeo\.com/.test(u)) return "Vimeo";
      if (/reddit\.com/.test(u)) return "Reddit";
      if (/pinterest\.com/.test(u)) return "Pinterest";
      if (/dailymotion\.com/.test(u)) return "DailyMotion";
      return "the platform";
    } catch {
      return "the platform";
    }
  },

  /**
   * Fetch download link via Cobalt API
   */
  async fetchDownload(url) {
    const response = await fetch(this.API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        url: url,
        videoQuality: "1080",
        youtubeVideoCodec: "h264",
        filenameStyle: "pretty",
        filettl: 0,
        alwaysProxy: false,
        disableMetadata: false,
        filenameMetadata: true,
      }),
    });

    if (!response.ok) {
      const errText = await response.text().catch(() => "");
      throw new Error(
        `Server error (${response.status}): ${errText || "Request failed"}`
      );
    }

    const data = await response.json();
    return data;
  },

  /**
   * Main download handler
   */
  async handleDownload(url) {
    // Normalize URL
    let cleanUrl = url.trim();
    if (!cleanUrl.startsWith("http://") && !cleanUrl.startsWith("https://")) {
      cleanUrl = "https://" + cleanUrl;
    }

    // Validate URL
    try {
      new URL(cleanUrl);
    } catch {
      throw new Error(
        "❌ Invalid URL format. Please paste a valid video/reel link."
      );
    }

    // Check support
    if (!this.isSupported(cleanUrl)) {
      throw new Error(
        "❌ Unsupported platform or link format. Try YouTube, Instagram, TikTok, etc."
      );
    }

    // Call API
    const result = await this.fetchDownload(cleanUrl);

    // Handle response
    if (!result || (!result.url && !result.text)) {
      throw new Error("No download link received. Try a different video.");
    }

    // Extract download URL
    let downloadUrl = result.url || result.text || null;

    if (!downloadUrl) {
      throw new Error("Could not extract download link.");
    }

    // If cobalt returned a list, pick first video
    if (result.picker && result.picker.length > 0) {
      downloadUrl = result.picker[0].url || downloadUrl;
    }

    // Extract title
    const title =
      result.title ||
      `Video_Download_${this.detectPlatform(cleanUrl)}_${Date.now()}`;

    return {
      url: downloadUrl,
      title: this.sanitizeTitle(title),
      platform: this.detectPlatform(cleanUrl),
      source: cleanUrl,
      duration: result.duration || null,
      author: result.author || null,
      thumbnail: result.thumbnail || null,
    };
  },

  /**
   * Clean up filename title
   */
  sanitizeTitle(title) {
    return title
      .replace(/[<>:"/\\|?*]/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .substring(0, 120);
  },

  /**
   * Trigger file download in browser
   */
  triggerDownload(downloadUrl, filename, extension = "mp4") {
    // Open download in new tab (triggers browser download)
    const link = document.createElement("a");
    link.href = downloadUrl;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.download = `${filename}.${extension}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  },
};