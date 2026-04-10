import React, { useState, useEffect } from "react";
import useFieldStore from "../store/fieldStore";
import { useTranslation } from "../i18n/translations";

const weatherCodes = {
  0:"Clear Sky",1:"Mainly Clear",2:"Partly Cloudy",3:"Overcast",
  45:"Foggy",48:"Icy Fog",51:"Light Drizzle",53:"Drizzle",55:"Heavy Drizzle",
  61:"Light Rain",63:"Rain",65:"Heavy Rain",71:"Light Snow",73:"Snow",80:"Rain Showers",
  95:"Thunderstorm",96:"Thunderstorm with Hail",
};
const weatherEmoji = {
  0:"☀️",1:"🌤️",2:"⛅",3:"☁️",45:"🌫️",48:"🌫️",51:"🌦️",53:"🌧️",55:"🌧️",
  61:"🌧️",63:"🌧️",65:"⛈️",71:"🌨️",73:"❄️",80:"🌦️",95:"⛈️",96:"⛈️",
};

const WeatherWidget = () => {
  const { language } = useFieldStore();
  const { t } = useTranslation(language);
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [location, setLocation] = useState(null);

  const fetchWeather = (lat, lon, cityName) => {
    setLoading(true); setError(null);
    fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weathercode,precipitation&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,weathercode&timezone=auto&forecast_days=5`)
      .then((r) => r.json())
      .then((data) => {
        setWeather(data);
        setLocation(cityName || `${lat.toFixed(2)}, ${lon.toFixed(2)}`);
        setLoading(false);
      })
      .catch(() => { setError("Could not fetch weather data"); setLoading(false); });
  };

  const getLocation = () => {
    setLoading(true);
    if (!navigator.geolocation) { setError("Geolocation not supported"); setLoading(false); return; }
    navigator.geolocation.getCurrentPosition(
      (pos) => fetchWeather(pos.coords.latitude, pos.coords.longitude, "Your Location"),
      () => { fetchWeather(11.0168, 76.9558, "Coimbatore (default)"); }
    );
  };

  useEffect(() => { fetchWeather(11.0168, 76.9558, "Coimbatore"); }, []);

  const c = weather?.current;
  const daily = weather?.daily;

  return (
    <div className="page-container">
      <div className="page-header">
        <div><h1 className="page-title">🌤️ Weather</h1><p className="page-subtitle">Plan your farm work</p></div>
        <button className="btn-primary" onClick={getLocation} disabled={loading}>📍 My Location</button>
      </div>

      {loading && <div style={{ textAlign:"center", padding:60, color:"#9e9e9e" }}><div className="qr-spinner" style={{ margin:"0 auto 16px" }} />Loading weather...</div>}
      {error && <div className="low-stock-banner" style={{ background:"var(--red-light)", borderColor:"var(--red)", color:"var(--red)" }}>⚠️ {error}</div>}

      {weather && !loading && (
        <>
          {/* Current */}
          <div style={{ background:"linear-gradient(135deg,#1565c0,#1e88e5)", borderRadius:20, padding:28, color:"white", marginBottom:20, boxShadow:"0 8px 32px rgba(21,101,192,0.3)" }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
              <div>
                <p style={{ opacity:.8, fontSize:14, marginBottom:4 }}>📍 {location}</p>
                <div style={{ fontSize:64 }}>{weatherEmoji[c.weathercode] || "🌡️"}</div>
                <div style={{ fontFamily:"'Baloo 2',cursive", fontSize:52, fontWeight:800, lineHeight:1 }}>{Math.round(c.temperature_2m)}°C</div>
                <p style={{ fontSize:16, marginTop:6, opacity:.9 }}>{weatherCodes[c.weathercode] || "Unknown"}</p>
              </div>
              <div style={{ textAlign:"right", fontSize:14, opacity:.85, display:"flex", flexDirection:"column", gap:8 }}>
                <span>💧 Humidity: {c.relative_humidity_2m}%</span>
                <span>💨 Wind: {c.wind_speed_10m} km/h</span>
                <span>🌧️ Rain: {c.precipitation} mm</span>
              </div>
            </div>
            {/* Farm tip */}
            <div style={{ marginTop:20, background:"rgba(255,255,255,0.15)", borderRadius:12, padding:"12px 16px", fontSize:13 }}>
              💡 <strong>Farm Tip:</strong> {
                c.weathercode >= 61 ? "⛔ Avoid spraying pesticides today — rain will wash them away." :
                c.wind_speed_10m > 25 ? "⚠️ High winds — hold off on chemical spraying." :
                c.temperature_2m > 35 ? "🌡️ Very hot — water crops early morning or evening." :
                "✅ Good conditions for farm work today."
              }
            </div>
          </div>

          {/* 5-day forecast */}
          <h2 className="section-title">5-Day Forecast</h2>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(5,1fr)", gap:10 }}>
            {daily.time.slice(0,5).map((date, i) => (
              <div key={date} style={{ background:"white", borderRadius:14, padding:"14px 10px", textAlign:"center", boxShadow:"var(--shadow)" }}>
                <p style={{ fontSize:11, color:"var(--gray-500)", marginBottom:6 }}>
                  {i === 0 ? "Today" : new Date(date).toLocaleDateString(undefined,{weekday:"short"})}
                </p>
                <div style={{ fontSize:28, marginBottom:6 }}>{weatherEmoji[daily.weathercode[i]] || "🌡️"}</div>
                <p style={{ fontSize:13, fontWeight:700, color:"#1565c0" }}>{Math.round(daily.temperature_2m_max[i])}°</p>
                <p style={{ fontSize:12, color:"var(--gray-500)" }}>{Math.round(daily.temperature_2m_min[i])}°</p>
                {daily.precipitation_sum[i] > 0 && <p style={{ fontSize:11, color:"#1565c0", marginTop:4 }}>🌧️ {daily.precipitation_sum[i]}mm</p>}
              </div>
            ))}
          </div>

          {/* Rain alert */}
          {daily.precipitation_sum.slice(0,3).some(p => p > 5) && (
            <div className="low-stock-banner" style={{ marginTop:16, background:"#e3f2fd", borderColor:"#1565c0", color:"#1565c0" }}>
              🌧️ <strong>Rain expected in next 3 days.</strong> Plan harvesting and spraying accordingly.
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default WeatherWidget;
