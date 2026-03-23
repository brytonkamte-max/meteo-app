import { Component, computed, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { WeatherResult, WeatherService } from './weather-service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  imports: [FormsModule,CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  private weatherService = inject(WeatherService);

  city = signal('');
  loading = signal(false);
  errorMessage = signal('');
  weatherData = signal<WeatherResult | null>(null);

  weatherDescription = computed(() => {
    const data = this.weatherData();
    if (!data) return '';
    return this.getWeatherDescription(data.weather.weather_code);
  });

  weatherIcon = computed(() => {
    const data = this.weatherData();
    if (!data) return '🌍';
    return this.getWeatherIcon(data.weather.weather_code);
  });

  searchWeather() {
    const cityToSearch = this.city().trim();

    if (!cityToSearch) {
      this.errorMessage.set('Inserisci una città');
      this.weatherData.set(null);
      return;
    }

    this.loading.set(true);
    this.errorMessage.set('');
    this.weatherData.set(null);

    this.weatherService.getWeatherByCity(cityToSearch).subscribe({
      next: (data) => {
        this.weatherData.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.errorMessage.set(err.message || 'Errore durante la ricerca');
        this.weatherData.set(null);
        this.loading.set(false);
      }
    });
  }

  updateCity(value: string) {
    this.city.set(value);
  }

  private getWeatherDescription(code: number): string {
    const map: Record<number, string> = {
      0: 'Sereno',
      1: 'Quasi sereno',
      2: 'Poco nuvoloso',
      3: 'Coperto',
      45: 'Nebbia',
      48: 'Nebbia con brina',
      51: 'Pioviggine leggera',
      53: 'Pioviggine moderata',
      55: 'Pioviggine intensa',
      61: 'Pioggia debole',
      63: 'Pioggia moderata',
      65: 'Pioggia forte',
      71: 'Neve debole',
      73: 'Neve moderata',
      75: 'Neve intensa',
      80: 'Rovesci deboli',
      81: 'Rovesci moderati',
      82: 'Rovesci forti',
      95: 'Temporale'
    };

    return map[code] || 'Condizione non disponibile';
  }

  private getWeatherIcon(code: number): string {
    if (code === 0) return '☀️';
    if (code === 1) return '🌤️';
    if (code === 2) return '⛅';
    if (code === 3) return '☁️';
    if (code === 45 || code === 48) return '🌫️';
    if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) return '🌧️';
    if ([71, 73, 75].includes(code)) return '❄️';
    if (code === 95) return '⛈️';

    return '🌍';
  }
}
