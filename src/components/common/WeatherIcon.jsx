import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudHail,
  CloudLightning,
  CloudMoon,
  CloudRain,
  CloudRainWind,
  CloudSun,
  Moon,
  Snowflake,
  Sun,
} from 'lucide-react';

export function WeatherIcon({ icon, isDay = true, size = 24, className = '' }) {
  const props = { size, className, 'aria-hidden': true };

  switch (icon) {
    case 'sun':
      return isDay ? <Sun {...props} color="#fbbf24" /> : <Moon {...props} color="#c4b5fd" />;
    case 'sun-cloud':
    case 'cloud-sun':
      return isDay ? <CloudSun {...props} color="#fcd34d" /> : <CloudMoon {...props} color="#a5b4fc" />;
    case 'cloud':
      return <Cloud {...props} color="#94a3b8" />;
    case 'cloud-fog':
      return <CloudFog {...props} color="#cbd5e1" />;
    case 'cloud-drizzle':
      return <CloudDrizzle {...props} color="#60a5fa" />;
    case 'cloud-rain':
      return <CloudRain {...props} color="#38bdf8" />;
    case 'cloud-rain-wind':
      return <CloudRainWind {...props} color="#0ea5e9" />;
    case 'cloud-hail':
      return <CloudHail {...props} color="#7dd3fc" />;
    case 'snowflake':
      return <Snowflake {...props} color="#bae6fd" />;
    case 'cloud-lightning':
      return <CloudLightning {...props} color="#c084fc" />;
    default:
      return isDay ? <CloudSun {...props} color="#93c5fd" /> : <CloudMoon {...props} color="#93c5fd" />;
  }
}
