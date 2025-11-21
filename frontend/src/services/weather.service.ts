import axios from 'axios';

// API Key de OpenWeatherMap - REEMPLAZAR con tu API key
// Obtener gratis en: https://openweathermap.org/api
const API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY || 'TU_API_KEY_AQUI';
const BASE_URL = 'https://api.openweathermap.org/data/2.5/weather';

export interface WeatherData {
  temperature: number;
  feels_like: number;
  humidity: number;
  description: string;
  icon: string;
  wind_speed: number;
  rain?: number;
  snow?: number;
}

class WeatherService {
  async getWeatherByCoordinates(
    latitude: number,
    longitude: number
  ): Promise<WeatherData | null> {
    try {
      // Validar coordenadas
      if (!latitude || !longitude || isNaN(latitude) || isNaN(longitude)) {
        console.error('Coordenadas inválidas');
        return null;
      }

      // Validar API key
      if (!API_KEY || API_KEY === 'TU_API_KEY_AQUI') {
        console.warn('API key de OpenWeatherMap no configurada');
        return null;
      }

      const response = await axios.get(BASE_URL, {
        params: {
          lat: latitude,
          lon: longitude,
          appid: API_KEY,
          units: 'metric', // Celsius
          lang: 'es', // Descripciones en español
        },
        timeout: 5000, // 5 segundos timeout
      });

      const data = response.data;

      return {
        temperature: Math.round(data.main.temp),
        feels_like: Math.round(data.main.feels_like),
        humidity: data.main.humidity,
        description: data.weather[0].description,
        icon: data.weather[0].icon,
        wind_speed: data.wind.speed,
        rain: data.rain ? data.rain['1h'] : undefined,
        snow: data.snow ? data.snow['1h'] : undefined,
      };
    } catch (error) {
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 401) {
          console.error('API key inválida o no autorizada');
        } else if (error.response?.status === 429) {
          console.error('Límite de llamadas API excedido');
        } else {
          console.error('Error al obtener datos del clima:', error.message);
        }
      } else {
        console.error('Error inesperado al obtener clima:', error);
      }
      return null;
    }
  }

  getWeatherIconUrl(iconCode: string): string {
    return `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
  }
}

export const weatherService = new WeatherService();
