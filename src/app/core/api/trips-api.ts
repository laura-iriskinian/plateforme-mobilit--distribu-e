import { Injectable } from '@angular/core';
import { GatewayApiService } from './gateway-api.service';

@Injectable({ providedIn: 'root' })
export class TripsApiService {
  constructor(private api: GatewayApiService) {}

  search(params: any) {
    return this.api.get('/trips', params);
  }

  getById(id: string) {
    return this.api.get(`/trips/${id}`);
  }
}
