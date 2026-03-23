import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs/internal/Observable';
import { throwError } from 'rxjs/internal/observable/throwError';
import { map } from 'rxjs/internal/operators/map';
import { switchMap } from 'rxjs/internal/operators/switchMap';





export interface WeatherResult {
  city: string;
  country: string;
  latitude: number;
  longitude: number;
  weather: {
    temperature_2m: number;
    relative_humidity_2m: number;
    apparent_temperature: number;
    weather_code: number;
    wind_speed_10m: number;
  };
}

@Injectable({
  providedIn: 'root'
})
export class WeatherService {
  private http = inject(HttpClient);

  searchCity(city: string): Observable<any> {
    const url =
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}` +
      `&count=1&language=it&format=json`;

    return this.http.get<any>(url);
  }

  getWeather(latitude: number, longitude: number): Observable<any> {
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}` +
      `&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m` +
      `&timezone=auto`;

    return this.http.get<any>(url);
  }

  getWeatherByCity(city: string): Observable<WeatherResult> {
    return this.searchCity(city).pipe(
      switchMap((geoResponse) => {
        const place = geoResponse?.results?.[0];

        if (!place) {
          return throwError(() => new Error('Città non trovata'));
        }

        return this.getWeather(place.latitude, place.longitude).pipe(
          map((weatherResponse) => ({
            city: place.name,
            country: place.country,
            latitude: place.latitude,
            longitude: place.longitude,
            weather: weatherResponse.current
          }))
        );
      })
    );
  }
}