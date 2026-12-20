const axios = require("axios");

const LAT = 36.75;
const LON = 3.06;

const OPEN_METEO_URL =
  `https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}` +
  `&current=temperature_2m,relative_humidity_2m&timezone=UTC`;

const MET_NO_URL =
  `https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${LAT}&lon=${LON}`;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// API principale : Open-Meteo
async function fromOpenMeteo() {
  const { data } = await axios.get(OPEN_METEO_URL, { timeout: 10000 });
  return {
    temperature: data.current.temperature_2m,
    humidity: data.current.relative_humidity_2m,
    timestamp: new Date()
  };
}

// API de secours : MET Norway
async function fromMetNo() {
  const { data } = await axios.get(MET_NO_URL, {
    timeout: 10000,
    headers: {
      "User-Agent":
        "bessalem-iot-weather/1.0 github.com/lyndabessalem5-dev/part3-iot-weather"
    }
  });
  const d = data.properties.timeseries[0].data.instant.details;
  return {
    temperature: d.air_temperature,
    humidity: d.relative_humidity,
    timestamp: new Date()
  };
}

async function fetchWeather() {
  // 3 essais sur Open-Meteo avec pause croissante
  for (let i = 1; i <= 3; i++) {
    try {
      return await fromOpenMeteo();
    } catch (err) {
      console.error(`Open-Meteo essai ${i} échoué : ${err.message}`);
      if (i < 3) await sleep(i * 1500);
    }
  }
  // Sinon : API de secours
  console.log("Passage à l'API de secours (MET Norway)");
  return await fromMetNo();
}

module.exports = fetchWeather;
