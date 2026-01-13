import { Injectable } from '@angular/core';
import { GatewayApiService } from './gateway-api.service';
import { Reservation } from './models';

@Injectable({ providedIn: 'root' })
export class ReservationsApiService {
  constructor(private api: GatewayApiService) {}

  create(tripId: string, seats: number) {
    return this.api.post<Reservation>(`/reservations`, { tripId, seats });
  }

  myReservations() {
    return this.api.get<Reservation[]>(`/reservations/me`);
  }

  cancel(reservationId: string) {
    return this.api.post<Reservation>(`/reservations/${reservationId}/cancel`, {});
  }

  reservationsForTrip(tripId: string) {
    return this.api.get<Reservation[]>(`/manager/trips/${tripId}/reservations`);
  }
}
