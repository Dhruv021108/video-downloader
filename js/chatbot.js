/* =====================================================
   Video Downloader — Integrated Free Chatbot Assistant
   Rule-based AI: handles URLs, questions, and help
   ===================================================== */

const CHATBOT = {
  /** Elements */
  elements: {},

  /** Whether panel is open */
  isOpen: false,

  /** Last download result for quick re-download */
  lastDownload: null,

  /** Pending URL awaiting user confirmation */
  pendingUrl: null,

  /** Init chatbot */
  init() {
    this.elements = {
      toggle: document.getElementById("chatToggle"),
      panel: document.getElementById("chatPanel"),
      close: document.getElementById("chatClose"),
      body: document.getElementById("chatBody"),
      input: document.getElementById("chatInput"),
      send: document.getElementById("chatSend"),
      quick: document.getElementById("chatQuick"),
      notif: document.getElementById("chatNotif"),
    };

    // Event listeners
    this.elements.toggle.addEventListener("click", () => this.toggle());
    this.elements.close.addEventListener("click", () => this.close());
    this.elements.send.addEventListener("click", () => this.handleUserMessage());
    this.elements.input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") this.handleUserMessage();
    });

    // Quick replies
    this.elements.quick.querySelectorAll(".quick-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const q = btn.dataset.q;
        if (q === "download") {
          this.botReply(this.answers.howto, true);
        } else if (q === "platforms") {
          this.botReply(this.answers.platforms, true);
        } else if (q === "free") {
          this.botReply(this.answers.free, true);
        }
      });
    });
  },

  /** Toggle chat open/close */
  toggle() {
    if (this.isOpen) {
      this.close();
    } else {
      this.open();
    }
  },

  /** Open the chat */
  open() {
    this.isOpen = true;
    this.elements.panel.classList.remove("hidden");
    this.elements.notif.classList.add("hidden");
    this.elements.input.focus();
  },

  /** Close the chat */
  close() {
    this.isOpen = false;
    this.elements.panel.classList.add("hidden");
  },

  /** Add a message bubble */
  addMessage(text, sender = "bot", isHtml = false) {
    const msg = document.createElement("div");
    msg.className = `msg ${sender === "user" ? "user-msg" : "bot-msg"}`;

    const avatar = document.createElement("div");
    avatar.className = "msg-avatar";
    avatar.textContent = sender === "user" ? "🧑" : "🤖";

    const bubble = document.createElement("div");
    bubble.className = "msg-bubble";
    if (isHtml) {
      bubble.innerHTML = text;
    } else {
      bubble.textContent = text;
    }

    msg.appendChild(avatar);
    msg.appendChild(bubble);
    this.elements.body.appendChild(msg);
    this.scrollToBottom();
    return bubble;
  },

  /** Show typing indicator */
  showTyping() {
    const msg = document.createElement("div");
    msg.className = "msg bot-msg typing";
    msg.id = "typingIndicator";
    msg.innerHTML = `
      <div class="msg-avatar">🤖</div>
      <div class="msg-bubble">
        <span class="typing-dot"></span>
        <span class="typing-dot"></span>
        <span class="typing-dot"></span>
      </div>
    `;
    this.elements.body.appendChild(msg);
    this.scrollToBottom();
  },

  /** Remove typing indicator */
  hideTyping() {
    const typing = document.getElementById("typingIndicator");
    if (typing) typing.remove();
  },

  /** Scroll chat to bottom */
  scrollToBottom() {
    this.elements.body.scrollTop = this.elements.body.scrollHeight;
  },

  /** Handle user message */
  async handleUserMessage() {
    const text = this.elements.input.value.trim();
    if (!text) return;

    // Add user message
    this.addMessage(text, "user");
    this.elements.input.value = "";

    // Show typing
    this.showTyping();

    // Determine response
    const response = await this.getResponse(text);

    // Hide typing after delay (skip if empty flag, e.g. confirmation triggered)
    setTimeout(() => {
      this.hideTyping();
      if (!response.empty) {
        this.addMessage(response.text, "bot", response.isHtml || false);
      }
    }, 600 + Math.random() * 500);
  },

  /** Generate a response */
  async getResponse(input) {
    const lower = input.toLowerCase();

    // 1. If it's a download link, handle it
    if (this.isUrl(input)) {
      return this.handleUrlMessage(input);
    }

    // 1b. Confirmation to download pending URL
    if (
      this.pendingUrl &&
      /^(yes|yep|yeah|ok|sure|download|go ahead|proceed|do it|okay|yup)$/i.test(lower)
    ) {
      const url = this.pendingUrl;
      this.pendingUrl = null;
      this.proceedDownload(url);
      return { text: "", empty: true };
    }

    // 2. Greeting
    if (/\b(hi|hello|hey|yo|hlw|namaste|hola|good (morning|afternoon|evening))\b/.test(lower)) {
      return { text: this.answers.greeting, isHtml: true };
    }

    // 3. How to download
    if (/(how to download|how do i download|how download|guide)/.test(lower)) {
      return { text: this.answers.howto, isHtml: true };
    }

    // 4. Supported platforms/sites
    if (/(supported|platforms|sites|what (sites|platforms)|which (sites|platforms)|instagram|youtube|tiktok)/.test(lower) && /(support|work|platform|site)/.test(lower)) {
      return { text: this.answers.platforms, isHtml: true };
    }

    // 5. Free / price / cost
    if (/(free|price|cost|money|charge|paid|premium|subscription)/.test(lower)) {
      return { text: this.answers.free, isHtml: true };
    }

    // 6. Quality
    if (/(quality|hd|1080|4k|resolution|720)/.test(lower)) {
      return { text: this.answers.quality, isHtml: true };
    }

    // 7. Safe / secure / privacy
    if (/(safe|secure|privacy|virus|malware|security|trust)/.test(lower)) {
      return { text: this.answers.safe, isHtml: true };
    }

    // 8. Legal
    if (/(legal|illegal|copyright|law|is it ok)/.test(lower)) {
      return { text: this.answers.legal, isHtml: true };
    }

    // 9. Phone/mobile
    if (/(phone|mobile|android|iphone|app|device)/.test(lower)) {
      return { text: this.answers.phone, isHtml: true };
    }

    // 10. TikTok / Instagram specific
    if (/(instagram|reels?|ig)/.test(lower)) {
      return { text: this.answers.instagram, isHtml: true };
    }
    if (/(tiktok|yt|youtube)/.test(lower)) {
      return { text: this.answers.youtube, isHtml: true };
    }

    // 11. Who are you
    if (/(who are you|what are you|your name|about you|are you ai|are you human)/.test(lower)) {
      return { text: this.answers.about, isHtml: true };
    }

    // 12. Thank you
    if (/(thank|thanks|thx|ty|appreciat)/.test(lower)) {
      return { text: "You're welcome! 😊 Happy to help anytime. Need anything else?" };
    }

    // 13. Bye
    if (/(bye|goodbye|see you|gtg|exit)/.test(lower)) {
      return { text: "Goodbye! 👋 Come back whenever you need to download something!" };
    }

    // 14. Help
    if (/(help|what can you do|capabilities|features)/.test(lower)) {
      return { text: this.answers.help, isHtml: true };
    }

    // 15. Download pending
    if (/(download|video)/.test(lower) && this.lastDownload) {
      return { text: this.answers.redownload, isHtml: true };
    }

    // Default fallback
    return { text: this.fallbackResponse() };
  },

  /** Check if string is a URL */
  isUrl(text) {
    return /(https?:\/\/)?(www\.)?([\w-]+\.)+[\w-]+(\/[\w\-./?%&=]*)?/.test(text) &&
      /(youtube|youtu\.be|instagram|tiktok|twitter|x\.com|facebook|vimeo|reddit|pinterest|dailymotion)/i.test(text);
  },

  /** Handle a URL pasted into chat */
  async handleUrlMessage(url) {
    // Show a link card
    const preview = `
      <div class="msg-link-card">
        <p>📥 Detected a video URL</p>
        <small>Click to download instantly</small>
      </div>
    `;

    // Store pending URL for confirmation
    this.pendingUrl = url;

    // Return message asking if they want to download
    return {
      text: `I detected a link! 🎬 Want me to download it for you?<br /><br />${preview}<br />🔹 Type <strong>yes</strong> to proceed.`,
      isHtml: true,
      pendingUrl: url,
    };
  },

  /** Make chatbot reply directly (used by quick buttons) */
  botReply(text, isHtml = false) {
    this.showTyping();
    setTimeout(() => {
      this.hideTyping();
      this.addMessage(text, "bot", isHtml);
    }, 500);
  },

  /** Handle a yes/download confirmation */
  async proceedDownload(url) {
    this.showTyping();
    try {
      const result = await DOWNLOADER.handleDownload(url);
      this.lastDownload = result;
      setTimeout(() => {
        this.hideTyping();
        this.addMessage(
          `<strong>✅ Ready to download!</strong><br /><br />📹 <strong>${result.title}</strong><br />🌐 Platform: ${result.platform}<br /><br />Click the button below to save your file 👇`,
          "bot",
          true
        );
        this.addDownloadButton(result);
      }, 800);
    } catch (err) {
      setTimeout(() => {
        this.hideTyping();
        this.addMessage(`⚠️ ${err.message}`, "bot");
      }, 800);
    }
  },

  /** Add download button in chat */
  addDownloadButton(result) {
    const container = document.createElement("div");
    container.className = "result-actions";
    container.style.marginTop = "8px";
    container.style.marginBottom = "8px";

    const btn = document.createElement("button");
    btn.className = "btn btn-success btn-sm";
    btn.textContent = "⬇️ Download Now";
    btn.addEventListener("click", () => {
      DOWNLOADER.triggerDownload(result.url, result.title, "mp4");
    });

    container.appendChild(btn);
    this.elements.body.appendChild(container);
    this.scrollToBottom();
  },

  /** Answer bank */
  answers: {
    greeting:
      "Hello! 👋 I'm your <strong>Download Assistant</strong>.<br /><br />I can help you download videos from YouTube, Instagram, TikTok, and 40+ sites — just paste a link here! Or ask me anything. 🚀",

    help:
      "Here's what I can do for you: 🎬<br /><br />📥 <strong>Download videos</strong> — paste any YouTube/Instagram/TikTok link<br />ℹ️ <strong>Answer questions</strong> about this site<br />🔍 <strong>Detect platforms</strong> from link<br />💡 <strong>Give tips</strong> on quality & usage<br /><br />Just type your question or paste a link!",

    howto:
      "📥 <strong>How to download a video:</strong><br /><br />1️⃣ Copy the link of the video/reel you want<br />2️⃣ Paste it into the <strong>Download box</strong> at the top OR just paste it here in chat<br />3️⃣ Press <strong>Download</strong><br />4️⃣ Click the download button that appears<br /><br />That's it! Your file saves in seconds. ⚡",

    platforms:
      "🌐 <strong>Supported platforms:</strong><br /><br />▶️ YouTube (videos & shorts)<br />📸 Instagram (reels & posts)<br />🎵 TikTok<br />🐦 Twitter / X<br />📘 Facebook (watch & reels)<br />🎞️ Vimeo<br />🔴 Reddit<br />📌 Pinterest<br />🎥 DailyMotion<br />and <strong>40+ more</strong>!<br /><br />Just paste any link from these sites!",

    free:
      "💰 <strong>Yes, 100% free!</strong><br /><br />No sign-ups, no hidden charges, no premium tiers, and no daily limits. Everything — including me, the chatbot — is completely free to use forever. 🎉",

    quality:
      "🎬 <strong>Download quality:</strong><br /><br />I support up to <strong>1080p Full HD</strong> (and higher if the source allows).<br /><br />The downloader automatically picks the best available quality for your video.<br /><br />💡 Tip: Some very large files may take a moment to process.",

    safe:
      "🛡️ <strong>Safety & Privacy:</strong><br /><br />This website is designed with your privacy in mind. We recommend only downloading content you own or have permission to use.<br /><br />Always respect copyright and the platform's terms of service. ✅",

    legal:
      "⚖️ <strong>Legal Note:</strong><br /><br />Please only download content you own or have explicit permission to use for personal, offline viewing.<br /><br />Respecting creators and copyright law keeps the internet a fair place for everyone. 🙏",

    phone:
      "📱 <strong>Works on all devices!</strong><br /><br />This website works perfectly on phones, tablets, and desktops. No app installation needed.<br /><br />Just open the site in your browser, paste a link, and download straight to your device!",

    instagram:
      "📸 <strong>Instagram downloads:</strong><br /><br />I support Instagram <strong>Reels</strong>, <strong>posts</strong>, and more!<br /><br />👉 Open the reel → tap <strong>⋯</strong> → <strong>Copy Link</strong> → paste it here or in the download box above!<br /><br />Works for both public and your own content.",

    youtube:
      "▶️ <strong>YouTube downloads:</strong><br /><br />Paste any YouTube link (watch, shorts, or youtu.be) into the download box or here in chat.<br /><br />I handle regular videos, Shorts, and more — all in high quality! 🚀<br /><br />Just paste the link and press Download!",

    about:
      "🤖 <strong>About me:</strong><br /><br />I'm <strong>Download Assistant</strong> — a smart, free chatbot built right into this website.<br /><br />I'm here to help you download videos, answer questions, give tips, and keep you company! 😊<br /><br />Type <strong>help</strong> to see what I can do!",

    redownload:
      "🎬 You still have a ready download!<br /><br />📹 <strong>" + (typeof this !== "undefined" && this.lastDownload ? this.lastDownload.title : "") + "</strong><br /><br />Check the button above or click here to grab it again 👇",
  },

  /** Fallback response bank */
  fallbackResponse() {
    const fallbacks = [
      "That's a great question! 🤔 Try asking me about downloading, supported sites, quality, or safety — or just paste a video link!",
      "I'm not 100% sure about that one! 😅 But I'm great at downloading videos. Try pasting a YouTube or Instagram link!",
      "Hmm, interesting! 🤓 I can help with downloads, quality, platform support, and more. What video do you want to download today?",
      "Great point! 🙌 If you're here to download, just paste a link and I'll handle the rest!",
      "I'm still learning so I specialize in video downloads. 🎬 Paste a link or ask about supported sites!",
    ];
    return fallbacks[Math.floor(Math.random() * fallbacks.length)];
  },
};