const axios = require("axios");

const LAT = 36.75;
const LON = 3.06;
const UA = "bessalem-iot-weather/1.0 (student project)";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fromOpenMeteo() {
  const { data } = await axios.get("https://api.open-meteo.com/v1/forecast", {
    params: {
      latitude: LAT,
      longitude: LON,
      current: "temperature_2m,relative_humidity_2m",
      timezone: "UTC"
    },
    timeout: 10000,
    headers: { "User-Agent": UA }
  });
  return {
    temperature: data.current.temperature_2m,
    humidity: data.current.relative_humidity_2m,
    timestamp: new Date()
  };
}

async function fromMetNo() {
  const { data } = await axios.get(
    "https://api.met.no/weatherapi/locationforecast/2.0/compact",
    {
      params: { lat: LAT, lon: LON },
      timeout: 10000,
      headers: { "User-Agent": UA }
    }
  );
  const d = data.properties.timeseries[0].data.instant.details;
  return {
    temperature: d.air_temperature,
    humidity: d.relative_humidity,
    timestamp: new Date()
  };
}

async function fromWttr() {
  const { data } = await axios.get("https://wttr.in/Algiers?format=j1", {
    timeout: 15000,
    headers: { "User-Agent": UA }
  });
  const c = data.current_condition[0];
  return {
    temperature: Number(c.temp_C),
    humidity: Number(c.humidity),
    timestamp: new Date()
  };
}

async function fetchWeather() {
  const sources = [
    ["Open-Meteo", fromOpenMeteo],
    ["MET Norway", fromMetNo],
    ["wttr.in", fromWttr]
  ];

  for (const [name, fn] of sources) {
    for (let i = 1; i <= 2; i++) {
      try {
        const result = await fn();
        console.log(`Source utilisée : ${name}`);
        return result;
      } catch (err) {
        const status = err.response ? err.response.status : "";
        console.error(`${name} essai ${i} échoué : ${err.message} ${status}`);
        if (i < 2) await sleep(1500);
      }
    }
  }
  throw new Error("Toutes les sources météo ont échoué");
}

module.exports = fetchWeather;
