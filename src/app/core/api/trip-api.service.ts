import { Injectable } from '@angular/core';
import { GatewayApiService } from './gateway-api.service';
import { Trip } from './models';

@Injectable({ providedIn: 'root' })
export class TripsApiService {
  constructor(private api: GatewayApiService) {}

  search(params: { from?: string; to?: string; date?: string; page?: number; limit?: number }) {
    return this.api.get<{ items: Trip[]; total: number }>(`/trips`, params);
  }

  getById(id: string) {
    return this.api.get<Trip>(`/trips/${id}`);
  }

  create(trip: Partial<Trip>) {
    return this.api.post<Trip>(`/manager/trips`, trip);
  }

  update(id: string, trip: Partial<Trip>) {
    return this.api.put<Trip>(`/manager/trips/${id}`, trip);
  }
}
