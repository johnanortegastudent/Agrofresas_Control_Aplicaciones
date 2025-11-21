import React, { useEffect, useState } from 'react';
import { weatherService, WeatherData } from '../services/weather.service';
import { Cloud, CloudRain, CloudSnow, Wind, Droplets, Thermometer } from 'lucide-react';

interface WeatherInfoProps {
  latitude: number;
  longitude: number;
  timestamp: string;
}

const WeatherInfo: React.FC<WeatherInfoProps> = ({ latitude, longitude, timestamp }) => {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchWeather = async () => {
      setLoading(true);
      setError(false);

      const data = await weatherService.getWeatherByCoordinates(latitude, longitude);

      if (data) {
        setWeather(data);
      } else {
        setError(true);
      }

      setLoading(false);
    };

    fetchWeather();
  }, [latitude, longitude]);

  if (loading) {
    return (
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
        <p className="text-xs text-blue-600">Cargando información del clima...</p>
      </div>
    );
  }

  if (error || !weather) {
    return (
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
        <p className="text-xs text-gray-500">Sin información del clima</p>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-blue-50 to-cyan-50 border border-blue-200 rounded-lg p-4">
      <div className="flex items-start gap-3">
        {/* Icono del clima */}
        <img
          src={weatherService.getWeatherIconUrl(weather.icon)}
          alt={weather.description}
          className="w-12 h-12"
        />

        <div className="flex-1">
          {/* Temperatura principal */}
          <div className="flex items-center gap-2 mb-2">
            <Thermometer className="w-5 h-5 text-orange-600" />
            <span className="text-2xl font-bold text-gray-900">{weather.temperature}°C</span>
            <span className="text-sm text-gray-600">
              (Se siente como {weather.feels_like}°C)
            </span>
          </div>

          {/* Descripción */}
          <p className="text-sm font-medium text-gray-700 capitalize mb-3">
            {weather.description}
          </p>

          {/* Grid de información adicional */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="flex items-center gap-1">
              <Droplets className="w-3 h-3 text-blue-600" />
              <span className="text-gray-600">Humedad: {weather.humidity}%</span>
            </div>

            <div className="flex items-center gap-1">
              <Wind className="w-3 h-3 text-gray-600" />
              <span className="text-gray-600">Viento: {weather.wind_speed} m/s</span>
            </div>

            {weather.rain && weather.rain > 0 && (
              <div className="flex items-center gap-1 col-span-2">
                <CloudRain className="w-3 h-3 text-blue-600" />
                <span className="text-blue-700 font-medium">
                  Lluvia: {weather.rain} mm/h
                </span>
              </div>
            )}

            {weather.snow && weather.snow > 0 && (
              <div className="flex items-center gap-1 col-span-2">
                <CloudSnow className="w-3 h-3 text-cyan-600" />
                <span className="text-cyan-700 font-medium">
                  Nieve: {weather.snow} mm/h
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default WeatherInfo;
