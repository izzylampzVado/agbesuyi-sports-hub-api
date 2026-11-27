
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3000;
const API_KEY = process.env.API_FOOTBALL_KEY;

app.use(cors());
app.use(express.json());

const API_BASE = "https://v3.football.api-sports.io";

// Homepage: check that the backend is running
app.get("/", (req, res) => {
  res.json({
    name: "AGBESUYI SPORTS HUB API",
    message: "The Pulse of Global Football",
    status: "Backend is running"
  });
});

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "AGBESUYI SPORTS HUB backend is healthy"
  });
});

// Secure connection to API-Football
async function footballRequest(endpoint, params = {}) {
  if (!API_KEY) {
    throw new Error("Football API key has not been configured.");
  }

  const url = new URL(`${API_BASE}/${endpoint}`);

  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") {
      url.searchParams.set(key, value);
    }
  }

  const response = await fetch(url, {
    headers: {
      "x-apisports-key": API_KEY
    }
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Football data provider error.");
  }

  return data;
}

// Get live matches
app.get("/api/fixtures/live", async (req, res) => {
  try {
    const data = await footballRequest("fixtures", {
      live: "all"
    });

    res.json(data);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get fixtures by date or league
app.get("/api/fixtures", async (req, res) => {
  try {
    const { date, league, season } = req.query;

    if (!date && !league) {
      return res.status(400).json({
        success: false,
        message: "Provide a date or a league ID."
      });
    }

    if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({
        success: false,
        message: "Date must use YYYY-MM-DD format."
      });
    }

    const data = await footballRequest("fixtures", {
      date,
      league,
      season
    });

    res.json(data);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get football competitions
app.get("/api/leagues", async (req, res) => {
  try {
    const { country, season } = req.query;

    const data = await footballRequest("leagues", {
      country,
      season
    });

    res.json(data);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Start the backend server
app.listen(PORT, () => {
  console.log(`AGBESUYI SPORTS HUB API running on port ${PORT}`);
});
