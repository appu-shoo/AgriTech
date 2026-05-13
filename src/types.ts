export interface User {
  id: string;
  name: string;
  email: string;
  role: 'farmer' | 'admin';
  location?: string;
  phone?: string;
}

export interface CropData {
  id: string;
  name: string;
  season: 'Rabi' | 'Kharif' | 'Zaid';
  description: string;
  status?: string;
}

export interface WeatherData {
  temp: number;
  condition: string;
  humidity: number;
  windSpeed: number;
  forecast: {
    day: string;
    temp: number;
    condition: string;
  }[];
}

export interface MarketPrice {
  crop: string;
  price: number;
  change: number;
  date: string;
}

export interface Advisory {
  id: string;
  title: string;
  content: string;
  region: string;
  date: string;
  type: 'pest' | 'weather' | 'general';
}
