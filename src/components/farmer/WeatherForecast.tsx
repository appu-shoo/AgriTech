import { motion } from 'motion/react';
import { Cloud, Sun, CloudRain, Wind, Droplets } from 'lucide-react';

export default function WeatherForecast() {
  const current = {
    temp: 28,
    condition: 'Sunny, Clear Sky',
    humidity: 65,
    wind: 12,
    icon: Sun
  };

  const nextDays = [
    { day: 'Tomorrow', temp: 24, condition: 'Heavy Rain Expected', icon: CloudRain },
    { day: 'Wednesday', temp: 26, condition: 'Partly Cloudy', icon: Cloud },
    { day: 'Thursday', temp: 29, condition: 'Sunny', icon: Sun },
  ];

  return (
    <div className="max-w-4xl space-y-8">
      <h2 className="text-3xl font-bold text-agri-sidebar">Weather Forecast</h2>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-gradient-to-r from-sky-400 to-blue-500 p-10 rounded-[40px] text-white shadow-xl relative overflow-hidden"
      >
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="space-y-4 text-center md:text-left">
            <h3 className="text-8xl font-black tracking-tighter">{current.temp}°C</h3>
            <div className="space-y-1">
              <p className="text-3xl font-bold">{current.condition}</p>
              <p className="text-sky-100 font-medium">Humidity: {current.humidity}% | Wind: {current.wind} km/h</p>
            </div>
          </div>
          <motion.div
            animate={{ rotate: [0, 5, -5, 0], scale: [1, 1.05, 1] }}
            transition={{ repeat: Infinity, duration: 4 }}
          >
            <current.icon size={120} className="text-yellow-300 drop-shadow-2xl" />
          </motion.div>
        </div>
        
        {/* Subtle background graphics */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-10 rounded-full -translate-y-1/2 translate-x-1/2"></div>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {nextDays.map((forecast, i) => (
          <motion.div
            key={forecast.day}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-6 rounded-[32px] shadow-sm border border-gray-100 flex flex-col items-center text-center space-y-4"
          >
            <p className="text-gray-500 font-bold uppercase tracking-widest text-xs">{forecast.day}</p>
            <forecast.icon size={48} className="text-agri-primary" />
            <div>
              <p className="text-2xl font-black text-agri-sidebar">{forecast.temp}°C</p>
              <p className="text-sm font-medium text-gray-500">{forecast.condition}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
