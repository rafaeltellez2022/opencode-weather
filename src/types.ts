export interface City {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
}

export interface Settings {
  unit: "celsius" | "fahrenheit";
}

export interface Config {
  defaultCityId: number | null;
  cities: City[];
  settings: Settings;
}

export interface WeatherData {
  temperature: number;
  weatherCode: number;
  windSpeed: number;
  humidity?: number;
  feelsLike?: number;
  daily?: DailyForecast[];
}

export interface DailyForecast {
  date: string;
  weatherCode: number;
  tempMax: number;
  tempMin: number;
  precipProb: number;
}
