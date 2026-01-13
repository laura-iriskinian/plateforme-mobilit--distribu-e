export type Role = 'client' | 'manager';

export interface ApiError {
  code: string;
  message: string;
  details?: any;
}

export interface User {
  id: string;
  email: string;
  role: Role;
}

export type ReservationStatus = 'pending' | 'confirmed' | 'canceled' | 'expired';

export interface Trip {
  id: string;
  from: string;
  to: string;
  dateTime: string;
  seatsTotal: number;
  seatsAvailable: number;
  // bonus optional:
  steps?: string[];
  price?: number;
}

export interface Reservation {
  id: string;
  tripId: string;
  userId: string;
  seats: number;
  status: ReservationStatus;
  createdAt: string;
}
