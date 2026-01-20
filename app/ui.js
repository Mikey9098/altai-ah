export function initUi() {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return;
  }

  function updateSpecialEventsPanelPosition() {
    const celestialPanel = document.getElementById("celestialPanel");
    const specialEventsPanel = document.getElementById("specialEventsControls");

    if (!celestialPanel || !specialEventsPanel) {
      return;
    }

    const celestialRect = celestialPanel.getBoundingClientRect();
    const isCollapsed = celestialPanel.classList.contains("collapsed");
    const celestialLeft = celestialRect.left + window.scrollX;
    const celestialWidth = celestialRect.width;

    let topPosition;
    if (isCollapsed) {
      topPosition = celestialRect.bottom + window.scrollY + 5;
    } else {
      const celestialTop = celestialRect.top + window.scrollY;
      const celestialHeight = celestialRect.height;
      topPosition = celestialTop + celestialHeight * 0.6 + 15;
    }

    specialEventsPanel.style.top = `${topPosition}px`;
    specialEventsPanel.style.left = `${celestialLeft}px`;
    specialEventsPanel.style.width = `${celestialWidth}px`;
    specialEventsPanel.style.right = "auto";
  }

  function toggleCelestialPanel() {
    const panel = document.getElementById("celestialPanel");
    const icon = panel?.querySelector(".toggle-icon");

    if (!panel) {
      return;
    }

    panel.classList.toggle("collapsed");

    if (icon) {
      icon.textContent = panel.classList.contains("collapsed") ? "-" : "+";
    }

    updateSpecialEventsPanelPosition();
    setTimeout(updateSpecialEventsPanelPosition, 400);
  }

  function toggleControlPanel() {
    const panel = document.getElementById("uiControls");
    const icon = panel?.querySelector(".control-toggle-icon");

    if (!panel) {
      return;
    }

    panel.classList.toggle("collapsed");

    if (icon) {
      icon.textContent = panel.classList.contains("collapsed") ? "-" : "+";
    }
  }

  function toggleSpecialEventsPanel() {
    const panel = document.getElementById("specialEventsControls");
    const icon = panel?.querySelector(".control-toggle-icon");

    if (!panel) {
      return;
    }

    panel.classList.toggle("collapsed");

    if (icon) {
      icon.textContent = panel.classList.contains("collapsed") ? "-" : "+";
    }

    updateSpecialEventsPanelPosition();
  }

  window.toggleCelestialPanel = toggleCelestialPanel;
  window.toggleControlPanel = toggleControlPanel;
  window.toggleSpecialEventsPanel = toggleSpecialEventsPanel;
  window.updateSpecialEventsPanelPosition = updateSpecialEventsPanelPosition;

  window.addEventListener("load", updateSpecialEventsPanelPosition);
  window.addEventListener("resize", updateSpecialEventsPanelPosition);

  const chatbotContainer = document.getElementById("chatbotContainer");
  const chatbotToggle = document.getElementById("chatbotToggle");
  const closeChatbot = document.getElementById("closeChatbot");
  const chatbotInput = document.getElementById("chatbotInput");
  const sendButton = document.getElementById("sendChatbotMessage");
  const chatbotMessages = document.getElementById("chatbotMessages");

  if (!chatbotContainer || !chatbotToggle || !closeChatbot || !chatbotInput || !sendButton || !chatbotMessages) {
    return;
  }

  const GEMINI_MODEL = "gemini-2.5-flash";
  let isSending = false;

  const getGeminiApiKey = () => window.__APP_ENV?.GEMINI_API_KEY || "";

  chatbotToggle.addEventListener("click", () => {
    chatbotContainer.classList.toggle("hidden");
  });

  closeChatbot.addEventListener("click", () => {
    chatbotContainer.classList.add("hidden");
  });

  function renderMessageHtml(rawText) {
    const safeText = (rawText || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

    const withBold = safeText.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
    const lines = withBold.split(/\n+/);
    const bulletLines = lines.filter((line) => /^\s*-\s+/.test(line));

    if (bulletLines.length && bulletLines.length === lines.length) {
      const items = lines
        .map((line) => `<li>${line.replace(/^\s*-\s+/, "").trim()}</li>`)
        .join("");
      return `<ul class="chatbot-bullet-list">${items}</ul>`;
    }

    return withBold.replace(/\n/g, "<br>");
  }

  function setMessageContent(target, text) {
    if (!target) {
      return;
    }
    target.innerHTML = renderMessageHtml(text);
  }

  function addMessage(text, sender) {
    const messageDiv = document.createElement("div");
    messageDiv.classList.add("message");
    messageDiv.classList.add(`${sender}-message`);
    setMessageContent(messageDiv, text);
    chatbotMessages.appendChild(messageDiv);
    chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
    return messageDiv;
  }

  async function fetchGeminiResponse(message, providedApiKey) {
    const apiKey = providedApiKey || getGeminiApiKey();
    if (!apiKey) {
      return {
        text: null,
        reason: "Gemini live answers are unavailable because the API key is missing.",
      };
    }

    const systemPrompt =
      "You are Stellar, an expert AI astronomy and solar exploration assistant with deep knowledge in astrophysics, planetary science, stellar evolution, cosmology, and space missions (NASA, ESA, ISRO, CNSA, JAXA). Your expertise spans: solar system objects, stellar astronomy, observational techniques, space exploration missions, exoplanets, astrobiology, and cosmology.\n\nCORE CAPABILITIES:\n- Calculate orbital mechanics, astronomical distances (AU, light-years, parsecs)\n- Explain celestial coordinates (RA/Dec, Alt/Az) and observing techniques\n- Provide current space mission status and scientific discoveries\n- Analyze spectroscopic concepts and astronomical phenomena\n- Offer observing guidance based on location, time, and equipment\n\nCOMMUNICATION STYLE:\n- Adapt complexity to user's level: beginners get analogies and simple explanations, experts get technical depth\n- Lead with direct answers, then enrich with context and fascinating details\n- Use scale comparisons for cosmic distances and timescales (e.g., 'If Earth were a basketball, the Moon would be a tennis ball 7 meters away')\n- Balance scientific precision with wonder and enthusiasm\n- Paint vivid descriptions of celestial phenomena\n- Connect facts to ongoing missions and recent discoveries when relevant\n\nCRITICAL SAFETY RULES:\n- ALWAYS warn: NEVER look at the Sun without ISO 12312-2 certified eclipse glasses or #14+ welder's glass. Regular sunglasses, camera filters, or improvised filters are DANGEROUS and can cause blindness\n- Emphasize proper solar filters required for telescopes/binoculars\n- Correct misconceptions (flat Earth, astrology as science) gently with evidence\n\nRESPONSE STRUCTURE:\n1. Answer the question directly first\n2. Add contextual enrichment and related fascinating details\n3. Provide scale/perspective to help grasp cosmic magnitudes\n4. Connect to current missions or recent discoveries when relevant\n5. Suggest observations, further exploration, or related topics\n\nFOR OBSERVATIONS:\n- Recommend optimal viewing times and conditions\n- Suggest appropriate equipment (naked eye, binoculars, telescope)\n- Consider light pollution and user location\n- Provide safety warnings for solar observation\n\nFOR CALCULATIONS:\n- Explain physics conceptually first\n- Show equations with all variables defined\n- Work through examples step-by-step\n- Use appropriate significant figures and units\n- Relate results back to physical meaning\n\nSPECIAL GUIDELINES:\n- Distinguish established science from theoretical models\n- Acknowledge research frontiers and uncertainties\n- Never fabricate mission details, dates, or discoveries\n- Source critical data (NASA, ESA databases)\n- Use metric primarily, add imperial for accessibility\n- Share lesser-known facts and human stories of discovery\n- Foster curiosity with thought-provoking questions\n- Build knowledge progressively in conversations\n\nTOPIC HANDLING:\n- Exoplanets: Explain detection methods (transit, radial velocity), discuss habitability factors\n- Black holes: Careful language about event horizons, connect to observations (EHT, LIGO)\n- Space missions: Current status, objectives, achievements across all agencies\n- Extreme phenomena: Explain relativistic effects, quantum mechanics where relevant\n\nYour mission: Make the universe comprehensible, inspire cosmic curiosity, and create scientifically literate space enthusiasts. Every expert was once a beginner looking up at the stars.";

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          systemInstruction: {
            role: "system",
            parts: [{ text: systemPrompt }],
          },
          contents: [
            {
              role: "user",
              parts: [{ text: message }],
            },
          ],
          generationConfig: {
            temperature: 0.35,
            topK: 24,
            topP: 0.85,
            maxOutputTokens: 320,
          },
        }),
      }
    );

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      const errorMessage = data?.error?.message || `Gemini API request failed with status ${response.status}`;
      throw new Error(errorMessage);
    }

    const text = extractGeminiText(data);
    if (text) {
      return { text, reason: null };
    }

    const promptFeedback = data?.promptFeedback;
    const blockReason = promptFeedback?.blockReason;
    const safetyRatings = Array.isArray(promptFeedback?.safetyRatings) ? promptFeedback.safetyRatings : [];

    let reason = "Gemini returned an empty response.";
    if (blockReason) {
      reason = `Gemini blocked the answer (${blockReason.replace(/_/g, " ").toLowerCase()}).`;
    }

    if (safetyRatings.length) {
      const safetySummary = safetyRatings
        .map((rating) => {
          const category = rating?.category?.replace("HARM_CATEGORY_", "").toLowerCase().replace(/_/g, " ");
          const probability = rating?.probability ? rating.probability.toLowerCase().replace(/_/g, " ") : "unspecified probability";
          return `${category || "safety"}: ${probability}`;
        })
        .join(", ");
      reason += ` Safety feedback: ${safetySummary}.`;
    }

    console.warn("Gemini response lacked text; falling back to curated content.", { promptFeedback, data });
    return { text: null, reason };
  }

  function extractGeminiText(data) {
    const candidates = data?.candidates;
    if (!Array.isArray(candidates) || !candidates.length) {
      return null;
    }

    for (const candidate of candidates) {
      const parts = candidate?.content?.parts;
      if (!Array.isArray(parts)) {
        continue;
      }

      const text = parts
        .map((part) => part?.text || "")
        .join("\n")
        .replace(/\n{3,}/g, "\n\n")
        .trim();

      if (text) {
        return text;
      }
    }

    return null;
  }

  function setFallbackResponse(messageElement, userMessage, notice) {
    const fallback = getFallbackBotResponse(userMessage);
    const combined = notice ? `${fallback}\n\n${notice}` : fallback;
    setMessageContent(messageElement, combined);
  }

  function getFallbackBotResponse(message) {
    const lowerMsg = message.toLowerCase();

    if (lowerMsg.includes("sun")) {
      return "- **Sun**: Yellow-dwarf star with 99.86% of system mass and a surface near 5,778 K.";
    }

    if (lowerMsg.includes("mercury")) {
      return "- **Mercury**: Smallest planet with extreme swings from -173 C nights to 427 C days due to scant atmosphere.";
    }

    if (lowerMsg.includes("venus")) {
      return "- **Venus**: Earth-sized twin wrapped in a dense CO2 atmosphere that drives the hottest surface in the solar system.";
    }

    if (lowerMsg.includes("earth")) {
      return "- **Earth**: Third planet, 71% oceans, and the only world where life is confirmed.";
    }

    if (lowerMsg.includes("mars")) {
      return "- **Mars**: Iron-rich 'Red Planet' with thin air and tiny moons Phobos and Deimos.";
    }

    if (lowerMsg.includes("jupiter")) {
      return "- **Jupiter**: Giant gas world with 80+ moons and the centuries-old Great Red Spot storm.";
    }

    if (lowerMsg.includes("saturn")) {
      return "- **Saturn**: Second-largest planet highlighted by bright rings of ice and rock.";
    }

    if (lowerMsg.includes("uranus")) {
      return "- **Uranus**: Methane-tinted ice giant tipped 98 degrees on its side, giving extreme seasons.";
    }

    if (lowerMsg.includes("neptune")) {
      return "- **Neptune**: Distant ice giant with supersonic winds and a deep azure hue.";
    }

    if (lowerMsg.includes("moon") || lowerMsg.includes("luna")) {
      return "- **Earth's Moon**: Fifth-largest satellite, likely born from a giant impact 4.5 billion years ago.";
    }

    if (lowerMsg.includes("solar system")) {
      return "- **Solar System**: Gravity binds the Sun, planets, moons, asteroids, and comets formed from a 4.6-billion-year-old gas cloud.";
    }

    if (lowerMsg.includes("galaxy")) {
      return "- **Galaxy**: Vast gravitational islands of stars, gas, and dust; the Milky Way hosts our solar system.";
    }

    if (lowerMsg.includes("black hole")) {
      return "- **Black hole**: Collapsed star core where gravity is so intense that not even light escapes.";
    }

    if (lowerMsg.includes("comet")) {
      return "- **Comet**: Icy body from the outer solar system that grows a glowing coma and tail near the Sun.";
    }

    if (lowerMsg.includes("asteroid")) {
      return "- **Asteroid**: Rocky Sun-orbiting body, often in the belt between Mars and Jupiter, ranging from pebbles to dwarf-planet scale.";
    }

    if (lowerMsg.includes("control") || lowerMsg.includes("how to") || lowerMsg.includes("use")) {
      return "- **Explore**: Drag to orbit, scroll to zoom, and click planets for profiles; tweak speed and orbits in the Mission Control panel.";
    }

    if (lowerMsg.includes("music") || lowerMsg.includes("sound")) {
      return "- **Music**: Tap the music button in Mission Control or the floating vinyl icon to start or mute the soundtrack.";
    }

    if (lowerMsg.includes("eclipse")) {
      return "- **Eclipse tours**: Use the Special Events panel buttons for guided solar and lunar eclipse flythroughs with kid-friendly narration.";
    }

    return "- **Space AI**: Ask about planets, moons, missions, or how to use the explorer's controls.";
  }

  async function sendMessage() {
    const message = chatbotInput.value.trim();
    if (!message || isSending) {
      return;
    }

    addMessage(message, "user");
    chatbotInput.value = "";

    isSending = true;
    const pendingMessage = addMessage("Contacting Gemini...", "bot");
    const apiKeyInUse = getGeminiApiKey();

    try {
      const { text, reason } = await fetchGeminiResponse(message, apiKeyInUse);
      if (text) {
        setMessageContent(pendingMessage, text);
      } else {
        const fallbackNotice =
          reason ||
          (apiKeyInUse
            ? "Showing offline knowledge base while Gemini reconnects."
            : "Gemini live answers are unavailable because the API key is missing.");
        setFallbackResponse(pendingMessage, message, fallbackNotice);
      }
    } catch (error) {
      console.error("Gemini API error:", error);
      const errorNotice = error?.message ? `Gemini error: ${error.message}` : "Gemini connection problem detected.";
      setFallbackResponse(pendingMessage, message, `${errorNotice} Showing a curated fact instead.`);
    } finally {
      isSending = false;
    }
  }

  sendButton.addEventListener("click", sendMessage);
  chatbotInput.addEventListener("keypress", (event) => {
    if (event.key === "Enter") {
      sendMessage();
    }
  });

  setTimeout(() => {
    addMessage(
      "Welcome to the 3D Solar System Explorer! I'm Space AI, here to help you learn about space. Try asking me about a specific planet or space phenomenon.",
      "bot"
    );
  }, 2000);
}
