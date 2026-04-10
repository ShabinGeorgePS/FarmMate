import React, { useEffect, useState } from "react";
import useAuthStore from "../store/authStore";

const WMO_CODES = {
  0:"Clear Sky",1:"Mainly Clear",2:"Partly Cloudy",3:"Overcast",
  45:"Foggy",48:"Icy Fog",51:"Light Drizzle",61:"Light Rain",
  63:"Moderate Rain",65:"Heavy Rain",71:"Light Snow",80:"Rain Showers",
  95:"Thunderstorm",99:"Thunderstorm with Hail"
};

const WMO_EMOJI = {
  0:"☀️",1:"🌤️",2:"⛅",3:"☁️",45:"🌫️",48:"🌫️",
  51:"🌦️",61:"🌧️",63:"🌧️",65:"🌧️",71:"❄️",80:"🌦️",95:"⛈️",99:"⛈️"
};

export default function WeatherWidget() {
  const { farmer } = useAuthStore();
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchWeather = async () => {
      try {
        // Get coords via geocoding if location provided, else use IP-based fallback
        let lat = 11.0168, lon = 76.9558; // Default: Coimbatore
        if (farmer?.location) {
          const geo = await fetch(
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(farmer.location)}&count=1`
          ).then(r => r.json());
          if (geo.results?.[0]) { lat = geo.results[0].latitude; lon = geo.results[0].longitude; }
        }
        const res = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weathercode,windspeed_10m,relative_humidity_2m&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&forecast_days=4&timezone=auto`
        ).then(r => r.json());
        setWeather({ ...res.current, daily: res.daily, location: farmer?.location || "Your Farm" });
      } catch { /* silently fail */ }
      finally { setLoading(false); }
    };
    fetchWeather();
  }, [farmer?.location]);

  if (loading) return <div className="weather-widget weather-loading"><div className="qr-spinner" />Loading weather...</div>;
  if (!weather) return null;

  const code = weather.weathercode;
  const days = weather.daily;

  return (
    <div className="weather-widget">
      <div className="weather-main">
        <div>
          <p className="weather-location">📍 {weather.location}</p>
          <p className="weather-temp">{Math.round(weather.temperature_2m)}°C</p>
          <p className="weather-desc">{WMO_EMOJI[code] || "🌡️"} {WMO_CODES[code] || "Unknown"}</p>
          <p className="weather-sub">💨 {weather.windspeed_10m} km/h &nbsp;💧 {weather.relative_humidity_2m}%</p>
        </div>
        <div className="weather-big-icon">{WMO_EMOJI[code] || "🌡️"}</div>
      </div>
      <div className="weather-forecast">
        {[0,1,2,3].map(i => {
          const date = new Date(days.time[i]);
          const day = i === 0 ? "Today" : date.toLocaleDateString("en", { weekday: "short" });
          const c = days.precipitation_probability_max[i];
          return (
            <div key={i} className="weather-day">
              <span className="weather-day-name">{day}</span>
              <span style={{ fontSize: 18 }}>{WMO_EMOJI[0] || "🌤️"}</span>
              <span className="weather-day-temp">{Math.round(days.temperature_2m_max[i])}° / {Math.round(days.temperature_2m_min[i])}°</span>
              {c > 40 && <span className="weather-rain">🌧️ {c}%</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
