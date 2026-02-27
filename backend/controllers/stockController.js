const fetch = global.fetch;

const normalizeSymbol = (value) => String(value || "").trim().toUpperCase();
const mockEnabled =
  process.env.NODE_ENV !== "production" &&
  String(process.env.ENABLE_MOCK_STOCKS || "true").toLowerCase() === "true";

const buildMockQuote = (symbol) => {
  const seed = symbol
    .split("")
    .reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const currentPrice = Number((80 + (seed % 220) + (seed % 97) / 100).toFixed(2));
  const previousClose = Number((currentPrice * 0.985).toFixed(2));
  const high = Number((currentPrice * 1.015).toFixed(2));
  const low = Number((currentPrice * 0.975).toFixed(2));
  const percentChange = Number(
    (((currentPrice - previousClose) / previousClose) * 100).toFixed(2)
  );

  return {
    symbol,
    currentPrice,
    high,
    low,
    previousClose,
    percentChange,
    latestTradingDay: new Date().toISOString().slice(0, 10),
    source: "mock",
  };
};

const buildMockHistory = (symbol, days) => {
  const base = buildMockQuote(symbol).currentPrice;
  const today = new Date();
  return Array.from({ length: days }).map((_, index) => {
    const d = new Date(today);
    d.setDate(today.getDate() - (days - 1 - index));
    const wave = Math.sin((index + 1) / 3) * 1.8;
    const close = Number((base + wave).toFixed(2));
    const open = Number((close - 0.6).toFixed(2));
    const high = Number((close + 1.2).toFixed(2));
    const low = Number((close - 1.4).toFixed(2));
    return {
      date: d.toISOString().slice(0, 10),
      open,
      high,
      low,
      close,
      volume: 1000000 + index * 25000,
    };
  });
};

const ensureApiKey = () => {
  const apiKey = process.env.ALPHA_VANTAGE_API_KEY;
  if (!apiKey) {
    const error = new Error("ALPHA_VANTAGE_API_KEY is not configured.");
    error.statusCode = 500;
    throw error;
  }
  return apiKey;
};

const parseQuote = (symbol, payload) => {
  const quote = payload["Global Quote"] || {};
  const price = Number(quote["05. price"] || 0);
  const high = Number(quote["03. high"] || 0);
  const low = Number(quote["04. low"] || 0);
  const previousClose = Number(quote["08. previous close"] || 0);

  let percentChange = Number(quote["10. change percent"]?.replace("%", "") || 0);
  if (!percentChange && previousClose > 0) {
    percentChange = ((price - previousClose) / previousClose) * 100;
  }

  return {
    symbol,
    currentPrice: price,
    high,
    low,
    previousClose,
    percentChange: Number(percentChange.toFixed(2)),
    latestTradingDay: quote["07. latest trading day"] || null,
  };
};

const parseHistory = (series, days) =>
  Object.entries(series || {})
    .sort(([a], [b]) => (a < b ? 1 : -1))
    .slice(0, days)
    .map(([date, values]) => ({
      date,
      open: Number(values["1. open"]),
      high: Number(values["2. high"]),
      low: Number(values["3. low"]),
      close: Number(values["4. close"]),
      volume: Number(values["5. volume"]),
    }))
    .reverse();

const getAlphaVantageData = async (functionName, symbol) => {
  const apiKey = ensureApiKey();
  const url = `https://www.alphavantage.co/query?function=${functionName}&symbol=${encodeURIComponent(
    symbol
  )}&apikey=${apiKey}`;

  const response = await fetch(url);
  if (!response.ok) {
    const error = new Error("Failed to fetch stock data from Alpha Vantage.");
    error.statusCode = 502;
    throw error;
  }

  const data = await response.json();
  if (data.Note || data.Information) {
    const error = new Error(
      "Alpha Vantage rate limit reached. Please try again shortly."
    );
    error.statusCode = 429;
    throw error;
  }

  return data;
};

exports.searchStockBySymbol = async (req, res, next) => {
  try {
    const symbol = normalizeSymbol(req.params.symbol);
    if (!symbol) {
      return res.status(400).json({ message: "Symbol is required." });
    }

    if (!process.env.ALPHA_VANTAGE_API_KEY && mockEnabled) {
      return res.status(200).json({ data: buildMockQuote(symbol) });
    }

    const quoteData = await getAlphaVantageData("GLOBAL_QUOTE", symbol);
    const quote = parseQuote(symbol, quoteData);

    if (!quote.currentPrice) {
      return res.status(404).json({ message: "Stock symbol not found." });
    }

    return res.status(200).json({ data: quote });
  } catch (error) {
    return next(error);
  }
};

exports.getStockHistory = async (req, res, next) => {
  try {
    const symbol = normalizeSymbol(req.params.symbol);
    const requestedDays = Number(req.query.days || 7);
    const days = requestedDays === 30 ? 30 : 7;

    if (!symbol) {
      return res.status(400).json({ message: "Symbol is required." });
    }

    if (!process.env.ALPHA_VANTAGE_API_KEY && mockEnabled) {
      const quote = buildMockQuote(symbol);
      return res.status(200).json({
        data: {
          ...quote,
          rangeDays: days,
          history: buildMockHistory(symbol, days),
        },
      });
    }

    const [quoteData, historyData] = await Promise.all([
      getAlphaVantageData("GLOBAL_QUOTE", symbol),
      getAlphaVantageData("TIME_SERIES_DAILY", symbol),
    ]);

    const quote = parseQuote(symbol, quoteData);
    const historySeries = historyData["Time Series (Daily)"];

    if (!quote.currentPrice || !historySeries) {
      return res.status(404).json({ message: "Stock symbol not found." });
    }

    const history = parseHistory(historySeries, days);

    return res.status(200).json({
      data: {
        ...quote,
        rangeDays: days,
        history,
      },
    });
  } catch (error) {
    return next(error);
  }
};
