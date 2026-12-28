// ─── Open-Meteo Weather Service ────────────────────────────────────────────
// Free API — no key required: https://open-meteo.com
// Fetches: current temperature (°C), humidity (%), and 90-day rainfall sum (mm)

export interface LiveWeatherData {
  temperature: number;   // °C, rounded
  humidity: number;      // %, rounded
  rainfall: number;      // mm, last 90 days (seasonal estimate)
  fetchedAt: string;     // ISO timestamp
  district: string;
}

// ─── Karnataka District Coordinates ────────────────────────────────────────
const DISTRICT_COORDS: Record<string, { lat: number; lon: number }> = {
  gadag:      { lat: 15.4297, lon: 75.6221 },
  dharwad:    { lat: 15.4589, lon: 75.0078 },
  haveri:     { lat: 14.7957, lon: 75.3994 },
  belagavi:   { lat: 15.8497, lon: 74.4977 },
  vijayapura: { lat: 16.8302, lon: 75.7100 },
  kalaburagi: { lat: 17.3297, lon: 76.8200 },
  raichur:    { lat: 16.2120, lon: 77.3439 },
  mysuru:     { lat: 12.2958, lon: 76.6394 },
};

// ─── Helper: get last 90 days date range ───────────────────────────────────
function getLast90DaysRange(): { start: string; end: string } {
  const end = new Date();
  // archive API has ~5 day lag, so use end-5 days
  end.setDate(end.getDate() - 5);
  const start = new Date(end);
  start.setDate(end.getDate() - 90);
  const fmt = (d: Date) => d.toISOString().split('T')[0];
  return { start: fmt(start), end: fmt(end) };
}

// ─── Main fetch function ────────────────────────────────────────────────────
export async function fetchLiveWeather(district: string): Promise<LiveWeatherData> {
  const coords = DISTRICT_COORDS[district] ?? DISTRICT_COORDS['gadag'];
  const { lat, lon } = coords;

  // 1. Fetch current temperature & humidity
  const currentUrl =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
    `&current=temperature_2m,relative_humidity_2m&timezone=Asia%2FKolkata&forecast_days=1`;

  // 2. Fetch 90-day historical rainfall sum
  const { start, end } = getLast90DaysRange();
  const rainfallUrl =
    `https://archive-api.open-meteo.com/v1/archive?latitude=${lat}&longitude=${lon}` +
    `&start_date=${start}&end_date=${end}&daily=precipitation_sum&timezone=Asia%2FKolkata`;

  const [currentRes, rainfallRes] = await Promise.all([
    fetch(currentUrl),
    fetch(rainfallUrl),
  ]);

  if (!currentRes.ok || !rainfallRes.ok) {
    throw new Error('Open-Meteo API request failed');
  }

  const currentData = await currentRes.json();
  const rainfallData = await rainfallRes.json();

  const temperature = Math.round(currentData.current.temperature_2m);
  const humidity    = Math.round(currentData.current.relative_humidity_2m);

  // Sum last 90 days of daily precipitation
  const dailyRain: number[] = rainfallData.daily?.precipitation_sum ?? [];
  const rainfall = Math.round(dailyRain.reduce((acc: number, v: number) => acc + (v ?? 0), 0));

  return {
    temperature,
    humidity,
    rainfall,
    fetchedAt: new Date().toISOString(),
    district,
  };
}
