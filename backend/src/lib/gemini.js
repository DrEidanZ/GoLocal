// The fastest free-tier model, so chat replies don't keep people waiting.
const DEFAULT_MODEL = "gemini-3.5-flash-lite";
const TIMEOUT_MS = 10000;
const RETRY_DELAYS_MS = [600, 1500];

const createError = (message, status) =>
  Object.assign(new Error(message), { status });

const callGemini = async (apiKey, body) => {
  const model = process.env.GEMINI_CHAT_MODEL || DEFAULT_MODEL;

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
    {
      method: "POST",
      headers: {
        "x-goog-api-key": apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    }
  );
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw createError(
      data.error?.message || "Gemini request failed.",
      response.status
    );
  }

  return data;
};

// The free tier often answers "high demand" for a moment, so wait and retry.
const callWithRetry = async (apiKey, body) => {
  for (const delay of RETRY_DELAYS_MS) {
    try {
      return await callGemini(apiKey, body);
    } catch (error) {
      if (!(error.status >= 500)) throw error;
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }

  return callGemini(apiKey, body);
};

// Sends a conversation to Gemini and returns its reply parsed as JSON that
// follows the given schema. Throws when Gemini can't give a usable answer.
const generateJson = async ({ instructions, messages, schema }) => {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw createError("Gemini API key is not configured.", 503);
  }

  const body = {
    systemInstruction: { parts: [{ text: instructions }] },
    contents: messages.map(({ role, text }) => ({
      role: role === "assistant" ? "model" : "user",
      parts: [{ text }],
    })),
    generationConfig: {
      responseMimeType: "application/json",
      responseJsonSchema: schema,
      // Leaves room for the model's thinking tokens, which count here too.
      maxOutputTokens: 4096,
    },
  };

  const data = await callWithRetry(apiKey, body);
  const text = (data.candidates?.[0]?.content?.parts || [])
    .filter((part) => !part.thought)
    .map((part) => part.text || "")
    .join("");

  if (!text) {
    throw createError("Gemini returned an empty response.", 502);
  }

  return JSON.parse(text);
};

module.exports = { generateJson };
