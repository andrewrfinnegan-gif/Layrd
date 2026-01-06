import axios from 'axios';
import { query } from '../config/database';

export interface WeatherData {
  temperature: number;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  windDirection: string;
  precipitationProbability: number;
  precipitationAmount: number;
  weatherCondition: string;
  weatherDescription: string;
  uvIndex: number;
  sunrise: string;
  sunset: string;
}

export interface WeatherForecast {
  date: string;
  time: string;
  data: WeatherData;
}

const OPENWEATHER_API_KEY = process.env.OPENWEATHER_API_KEY;
const OPENWEATHER_BASE_URL = 'https://api.openweathermap.org/data/2.5';

/**
 * Get current weather for a location
 */
export async function getCurrentWeather(
  lat: number,
  lng: number
): Promise<WeatherData> {
  try {
    // Check cache first
    const cached = await getCachedWeather(lat, lng, new Date(), new Date());
    if (cached) {
      return cached.data;
    }

    // Fetch from API
    const response = await axios.get(`${OPENWEATHER_BASE_URL}/weather`, {
      params: {
        lat,
        lon: lng,
        appid: OPENWEATHER_API_KEY,
        units: 'imperial' // Fahrenheit
      }
    });

    const data = response.data;

    const weatherData: WeatherData = {
      temperature: data.main.temp,
      feelsLike: data.main.feels_like,
      humidity: data.main.humidity,
      windSpeed: data.wind.speed,
      windDirection: getWindDirection(data.wind.deg),
      precipitationProbability: 0, // Not available in current weather
      precipitationAmount: data.rain?.['1h'] || data.snow?.['1h'] || 0,
      weatherCondition: data.weather[0].main,
      weatherDescription: data.weather[0].description,
      uvIndex: 0, // Need separate API call
      sunrise: new Date(data.sys.sunrise * 1000).toISOString(),
      sunset: new Date(data.sys.sunset * 1000).toISOString()
    };

    // Cache the result
    await cacheWeather(lat, lng, new Date(), weatherData, data);

    return weatherData;
  } catch (error) {
    console.error('Error fetching current weather:', error);
    throw new Error('Failed to fetch weather data');
  }
}

/**
 * Get forecast weather for a specific date/time
 */
export async function getForecastWeather(
  lat: number,
  lng: number,
  targetDate: Date
): Promise<WeatherData> {
  try {
    // Check cache first
    const cached = await getCachedWeather(lat, lng, targetDate, targetDate);
    if (cached) {
      return cached.data;
    }

    // Fetch from API (5 day / 3 hour forecast)
    const response = await axios.get(`${OPENWEATHER_BASE_URL}/forecast`, {
      params: {
        lat,
        lon: lng,
        appid: OPENWEATHER_API_KEY,
        units: 'imperial'
      }
    });

    const data = response.data;

    // Find closest forecast to target time
    const targetTime = targetDate.getTime();
    let closestForecast = data.list[0];
    let closestDiff = Math.abs(new Date(closestForecast.dt * 1000).getTime() - targetTime);

    for (const forecast of data.list) {
      const forecastTime = new Date(forecast.dt * 1000).getTime();
      const diff = Math.abs(forecastTime - targetTime);
      if (diff < closestDiff) {
        closestDiff = diff;
        closestForecast = forecast;
      }
    }

    const weatherData: WeatherData = {
      temperature: closestForecast.main.temp,
      feelsLike: closestForecast.main.feels_like,
      humidity: closestForecast.main.humidity,
      windSpeed: closestForecast.wind.speed,
      windDirection: getWindDirection(closestForecast.wind.deg),
      precipitationProbability: (closestForecast.pop || 0) * 100,
      precipitationAmount: closestForecast.rain?.['3h'] || closestForecast.snow?.['3h'] || 0,
      weatherCondition: closestForecast.weather[0].main,
      weatherDescription: closestForecast.weather[0].description,
      uvIndex: 0, // Not available in forecast
      sunrise: data.city.sunrise ? new Date(data.city.sunrise * 1000).toISOString() : '',
      sunset: data.city.sunset ? new Date(data.city.sunset * 1000).toISOString() : ''
    };

    // Cache the result
    await cacheWeather(lat, lng, targetDate, weatherData, closestForecast);

    return weatherData;
  } catch (error) {
    console.error('Error fetching forecast weather:', error);
    throw new Error('Failed to fetch weather forecast');
  }
}

/**
 * Get weather for tomorrow morning (user's typical run time)
 */
export async function getTomorrowMorningWeather(
  lat: number,
  lng: number,
  runTime: string = '06:00:00'
): Promise<WeatherData> {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);

  const [hours, minutes] = runTime.split(':');
  tomorrow.setHours(parseInt(hours), parseInt(minutes), 0, 0);

  return getForecastWeather(lat, lng, tomorrow);
}

/**
 * Cache weather data in database
 */
async function cacheWeather(
  lat: number,
  lng: number,
  date: Date,
  weatherData: WeatherData,
  rawData: any
): Promise<void> {
  try {
    await query(
      `INSERT INTO weather_cache
       (location_lat, location_lng, forecast_date, forecast_time,
        temperature, feels_like, humidity, wind_speed, wind_direction,
        precipitation_probability, precipitation_amount, weather_condition,
        weather_description, uv_index, sunrise, sunset, raw_data)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)
       ON CONFLICT (location_lat, location_lng, forecast_date, forecast_time)
       DO UPDATE SET
        temperature = EXCLUDED.temperature,
        feels_like = EXCLUDED.feels_like,
        humidity = EXCLUDED.humidity,
        wind_speed = EXCLUDED.wind_speed,
        wind_direction = EXCLUDED.wind_direction,
        precipitation_probability = EXCLUDED.precipitation_probability,
        precipitation_amount = EXCLUDED.precipitation_amount,
        weather_condition = EXCLUDED.weather_condition,
        weather_description = EXCLUDED.weather_description,
        uv_index = EXCLUDED.uv_index,
        sunrise = EXCLUDED.sunrise,
        sunset = EXCLUDED.sunset,
        raw_data = EXCLUDED.raw_data,
        fetched_at = CURRENT_TIMESTAMP`,
      [
        lat.toFixed(6),
        lng.toFixed(6),
        date.toISOString().split('T')[0],
        date.toISOString().split('T')[1].split('.')[0],
        weatherData.temperature,
        weatherData.feelsLike,
        weatherData.humidity,
        weatherData.windSpeed,
        weatherData.windDirection,
        weatherData.precipitationProbability,
        weatherData.precipitationAmount,
        weatherData.weatherCondition,
        weatherData.weatherDescription,
        weatherData.uvIndex,
        weatherData.sunrise.split('T')[1]?.split('.')[0] || null,
        weatherData.sunset.split('T')[1]?.split('.')[0] || null,
        JSON.stringify(rawData)
      ]
    );
  } catch (error) {
    console.error('Error caching weather:', error);
    // Don't throw - caching failure shouldn't break the request
  }
}

/**
 * Get cached weather data
 */
async function getCachedWeather(
  lat: number,
  lng: number,
  startDate: Date,
  endDate: Date
): Promise<{ data: WeatherData } | null> {
  try {
    const result = await query(
      `SELECT * FROM weather_cache
       WHERE location_lat = $1 AND location_lng = $2
       AND forecast_date >= $3 AND forecast_date <= $4
       AND fetched_at > NOW() - INTERVAL '1 hour'
       ORDER BY forecast_date, forecast_time
       LIMIT 1`,
      [
        lat.toFixed(6),
        lng.toFixed(6),
        startDate.toISOString().split('T')[0],
        endDate.toISOString().split('T')[0]
      ]
    );

    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0];
    return {
      data: {
        temperature: parseFloat(row.temperature),
        feelsLike: parseFloat(row.feels_like),
        humidity: row.humidity,
        windSpeed: parseFloat(row.wind_speed),
        windDirection: row.wind_direction,
        precipitationProbability: row.precipitation_probability,
        precipitationAmount: parseFloat(row.precipitation_amount),
        weatherCondition: row.weather_condition,
        weatherDescription: row.weather_description,
        uvIndex: row.uv_index,
        sunrise: row.sunrise,
        sunset: row.sunset
      }
    };
  } catch (error) {
    console.error('Error getting cached weather:', error);
    return null;
  }
}

/**
 * Convert wind degrees to direction
 */
function getWindDirection(degrees: number): string {
  const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE',
                      'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const index = Math.round(degrees / 22.5) % 16;
  return directions[index];
}

/**
 * Clean up old cached weather data (run periodically)
 */
export async function cleanupOldWeatherCache(): Promise<void> {
  try {
    await query(
      `DELETE FROM weather_cache
       WHERE fetched_at < NOW() - INTERVAL '24 hours'`
    );
  } catch (error) {
    console.error('Error cleaning up weather cache:', error);
  }
}
