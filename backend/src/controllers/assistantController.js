
const { pool } = require("../db");

const ASSISTANT_MODEL = process.env.GEMINI_MODEL || "gemini-3.8-flash";
const TIMEOUT_MS = 8000;

const requestGemini = async (model, apiKey, prompt, instructions) => {
  let response;

  try {
    response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: "POST",
        headers: {
          "x-goog-api-key": apiKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: instructions }] },
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.1,
            responseMimeType: "application/json",
            maxOutputTokens: 250,
          },
        }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      }
    );
  } catch (error) {
    const timeout = new Error(
      error.name === "TimeoutError"
        ? "Gemini timed out."
        : "Gemini connection failed."
    );
    timeout.status = 503;
    throw timeout;
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(
      response.status === 429
        ? "Gemini API quota or rate limit reached."
        : response.status >= 500
          ? "Gemini is temporarily unavailable."
          : data.error?.message || "Gemini request failed."
    );

    error.status = response.status;
    throw error;
  }

  const content = data.candidates?.[0]?.content?.parts
    ?.map((part) => part.text || "")
    .join("")
    .trim();

  if (!content) {
    const error = new Error("Gemini returned an empty response.");
    error.status = 502;
    throw error;
  }

  return content;
};

const parseSearchIntent = async (message) => {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    const error = new Error("Gemini API key is not configured.");
    error.status = 503;
    throw error;
  }

  const instructions = [
    "Convert the user's GoLocal search request into restaurant filters.",
    "Return only valid JSON with exactly these fields:",
    'category: "Food", "Hotels", "Delivery", "Rides", or null.',
    "keywords: array of up to 5 short search terms.",
    "minPrice: number or null, in Philippine pesos.",
    "maxPrice: number or null, in Philippine pesos.",
    'sortBy: "price_asc", "price_desc", or "relevance".',
    "If affordable or cheap is requested without an amount, maxPrice is 200.",
    "Only apply price limits when the user requests a budget.",
    "Never invent restaurants, menus, prices, or ratings.",
    "For unrelated requests, return empty keywords and null filters.",
    "Do not include markdown or explanations."
  ].join(" ");

  const content = await requestGemini(
    ASSISTANT_MODEL,
    apiKey,
    message,
    instructions
  );

  const parsed = JSON.parse(content);

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("Gemini returned invalid search filters.");
  }

  return parsed;
};

const buildFallbackIntent = (message) => {
  const lower = message.toLowerCase();

  const category =
    /\b(hotel|hotels|resort|resorts|inn)\b/.test(lower)
      ? "Hotels"
      : /\b(delivery|deliver|courier)\b/.test(lower)
        ? "Delivery"
        : /\b(ride|rides|taxi|transport)\b/.test(lower)
          ? "Rides"
          : /\b(food|restaurant|restaurants|eat|dine|filipino|pizza|burger|chicken|coffee)\b/.test(lower)
            ? "Food"
            : null;

  const maxMatch = lower.match(
    /(?:under|below|less than|maximum|max|budget of|within)\s*₱?\s*(\d+(?:,\d{3})*)/i
  );

  const minMatch = lower.match(
    /(?:above|over|more than|at least)\s*₱?\s*(\d+(?:,\d{3})*)/i
  );

  const maxPrice = maxMatch
    ? Number(maxMatch[1].replace(/,/g, ""))
    : /\b(cheap|cheapest|affordable|budget-friendly|budget friendly)\b/.test(lower)
      ? 200
      : null;

  const minPrice = minMatch
    ? Number(minMatch[1].replace(/,/g, ""))
    : null;

  const ignored = new Set([
    "find", "show", "me", "the", "a", "an", "for", "with",
    "near", "nearby", "around", "cheap", "cheapest", "affordable",
    "budget", "friendly", "under", "below", "less", "than",
    "maximum", "max", "within", "above", "over", "more",
    "at", "least", "₱", "php", "pesos", "restaurant",
    "restaurants", "food", "place", "places", "please",
    "i", "want", "looking", "lookingfor", "good"
  ]);

  const keywords = lower
    .replace(/₱\s*[\d,]+|\b\d+(?:,\d{3})*\b/g, " ")
    .replace(/[^\p{L}\p{N}\s-]/gu, " ")
    .split(/\s+/)
    .filter((word) => word.length > 2 && !ignored.has(word))
    .slice(0, 5);

  return {
    category,
    keywords,
    minPrice,
    maxPrice,
    sortBy: /\b(cheapest|lowest|low price)\b/.test(lower)
      ? "price_asc"
      : "relevance"
  };
};

const searchWithAssistant = async (req, res) => {
  try {
    const message =
      typeof req.body?.message === "string"
        ? req.body.message.trim()
        : "";

    if (!message || message.length > 500) {
      return res.status(400).json({
        message: "Enter a request between 1 and 500 characters."
      });
    }

    let intent;
    let usedFallback = false;

    try {
      intent = await parseSearchIntent(message);
    } catch (error) {
      usedFallback = true;

      console.warn("Gemini unavailable. Using database search:", {
        status: error.status,
        message: error.message
      });

      intent = buildFallbackIntent(message);
    }

    const allowedCategories = ["Food", "Hotels", "Delivery", "Rides"];

    const category = allowedCategories.includes(intent.category)
      ? intent.category
      : null;

    const keywords = Array.isArray(intent.keywords)
      ? intent.keywords
          .filter((word) => typeof word === "string")
          .map((word) => word.trim().slice(0, 60))
          .filter(Boolean)
          .slice(0, 5)
      : [];

    const toPrice = (value) => {
      if (value === null || value === undefined || value === "") return null;
      const parsed = Number(value);
      return Number.isFinite(parsed) ? Math.max(0, parsed) : null;
    };

    const minPrice = toPrice(intent.minPrice);
    const maxPrice = toPrice(intent.maxPrice);

    const sortBy = [
      "price_asc",
      "price_desc",
      "relevance"
    ].includes(intent.sortBy)
      ? intent.sortBy
      : "relevance";

    const wantsNearby =
      /\b(near me|nearby|close to me|around me|nearest)\b/i.test(message);

    const rawLocation = req.body?.location;
    const longitude = Array.isArray(rawLocation) ? Number(rawLocation[0]) : NaN;
    const latitude = Array.isArray(rawLocation) ? Number(rawLocation[1]) : NaN;

    const hasLocation =
      Number.isFinite(latitude) &&
      latitude >= -90 &&
      latitude <= 90 &&
      Number.isFinite(longitude) &&
      longitude >= -180 &&
      longitude <= 180;

    const applyNearby = wantsNearby && hasLocation;

    const conditions = [];
    const values = [];
    let distanceExpression = null;

    if (category) {
      values.push(category);
      conditions.push(`category = $${values.length}`);
    }

    if (minPrice !== null) {
      values.push(minPrice);
      conditions.push(`price IS NOT NULL AND price >= $${values.length}`);
    }

    if (maxPrice !== null) {
      values.push(maxPrice);
      conditions.push(`price IS NOT NULL AND price <= $${values.length}`);
    }

    if (keywords.length) {
      const keywordConditions = keywords.map((keyword) => {
        values.push(`%${keyword}%`);
        const index = values.length;

        return `(name ILIKE $${index} OR description ILIKE $${index} OR category ILIKE $${index})`;
      });

      conditions.push(`(${keywordConditions.join(" OR ")})`);
    }

    if (applyNearby) {
      values.push(latitude);
      const latitudeIndex = values.length;

      values.push(longitude);
      const longitudeIndex = values.length;

      distanceExpression = `(
        6371 * ACOS(LEAST(1, GREATEST(-1,
          SIN(RADIANS($${latitudeIndex})) * SIN(RADIANS(latitude)) +
          COS(RADIANS($${latitudeIndex})) * COS(RADIANS(latitude)) *
          COS(RADIANS(longitude) - RADIANS($${longitudeIndex}))
        )))
      )`;

      values.push(20);
      conditions.push(`${distanceExpression} <= $${values.length}`);
    }

    let orderClause = '"createdAt" DESC';

    if (applyNearby) {
      orderClause =
        sortBy === "price_asc"
          ? `price ASC NULLS LAST, distance_km ASC`
          : sortBy === "price_desc"
            ? `price DESC NULLS LAST, distance_km ASC`
            : "distance_km ASC, \"createdAt\" DESC";
    } else if (sortBy === "price_asc") {
      orderClause = "price ASC NULLS LAST";
    } else if (sortBy === "price_desc") {
      orderClause = "price DESC NULLS LAST";
    }

    const distanceColumn = distanceExpression
      ? `, ${distanceExpression} AS distance_km`
      : "";

    const query = `
      SELECT id, name, description, category, latitude, longitude, logo, price${distanceColumn}
      FROM restaurants
      ${conditions.length ? `WHERE ${conditions.join(" AND ")}` : ""}
      ORDER BY ${orderClause}
      LIMIT 10
    `;

    const result = await pool.query(query, values);

    const locationNotice =
      wantsNearby && !hasLocation
        ? " Turn on your device location to sort nearby places by distance."
        : "";

    return res.json({
      message: result.rows.length
        ? `${usedFallback ? "AI is temporarily unavailable, but " : ""}I found ${result.rows.length} place${result.rows.length === 1 ? "" : "s"} matching your request.${locationNotice}`
        : `I couldn't find a close match in the places currently listed. Try a different description or budget.${locationNotice}`,
      filters: {
        category,
        keywords,
        minPrice,
        maxPrice,
        sortBy,
        nearby: applyNearby
      },
      usedFallback,
      results: result.rows
    });

  } catch (error) {
    console.error("GoLocal AI search error:", error.message);

    return res.status(error.status || 500).json({
      message: error.message || "GoLocal search failed."
    });
  }
};

module.exports = { searchWithAssistant, buildFallbackIntent };
