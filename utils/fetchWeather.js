const axios = require("axios");

// Coordonnées d'Alger
const LATITUDE = 36.75;
const LONGITUDE = 3.06;

const USER_AGENT =
  "bessalem-iot-weather/1.0 github.com/lyndabessalem5-dev/part3-iot-weather";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Source principale : Open-Meteo, avec 2 nouvelles tentatives en cas de 429
async function requestWithRetry(url, params) {
  const waits = [3000, 6000];
  for (let attempt = 0; attempt <= waits.length; attempt++) {
    try {
      return await axios.get(url, { params, timeout: 10000 });
    } catch (err) {
      const isRateLimited = err.response && err.response.status === 429;
      if (!isRateLimited || attempt === waits.length) throw err;
      console.log(
        `Open-Meteo rate limit, nouvel essai ${attempt + 1} dans ${waits[attempt] / 1000}s...`
      );
      await sleep(waits[attempt]);
    }
  }
}

async function fetchFromOpenMeteo() {
  const response = await requestWithRetry(
    "https://api.open-meteo.com/v1/forecast",
    {
      latitude: LATITUDE,
      longitude: LONGITUDE,
      current: "temperature_2m,relative_humidity_2m",
      timezone: "UTC"
    }
  );
  const current = response.data.current;
  return {
    temperature: current.temperature_2m,
    humidity: current.relative_humidity_2m,
    timestamp: new Date()
  };
}

// Secours 1 : MET Norway (exige un User-Agent identifiant l'application)
async function fetchFromMetNorway() {
  const response = await axios.get(
    "https://api.met.no/weatherapi/locationforecast/2.0/compact",
    {
      params: { lat: LATITUDE, lon: LONGITUDE },
      headers: { "User-Agent": USER_AGENT },
      timeout: 10000
    }
  );
  const details = response.data.properties.timeseries[0].data.instant.details;
  return {
    temperature: details.air_temperature,
    humidity: details.relative_humidity,
    timestamp: new Date()
  };
}

// Secours 2 : wttr.in
async function fetchFromWttr() {
  const response = await axios.get("https://wttr.in/Algiers", {
    params: { format: "j1" },
    headers: { "User-Agent": USER_AGENT },
    timeout: 15000
  });
  const c = response.data.current_condition[0];
  return {
    temperature: Number(c.temp_C),
    humidity: Number(c.humidity),
    timestamp: new Date()
  };
}

async function fetchWeather() {
  try {
    return await fetchFromOpenMeteo();
  } catch (err) {
    console.log(`Open-Meteo a échoué (${err.message}), essai MET Norway`);
  }
  try {
    return await fetchFromMetNorway();
  } catch (err) {
    console.log(`MET Norway a échoué (${err.message}), essai wttr.in`);
  }
  return await fetchFromWttr();
}

module.exports = fetchWeather;