import { Routes } from '@angular/router';
import { TripSearchPageComponent } from './features/public/pages/trip-search-page/trip-search-page';
import { TripDetailPageComponent } from './features/public/pages/trip-detail-page/trip-detail-page';

export const routes: Routes = [
  { path: '', component: TripSearchPageComponent },
  { path: 'trips/:id', component: TripDetailPageComponent },

  // Booking / Auth / User / Manager: on les branche ensuite (mêmes principes)
  { path: '**', redirectTo: '' }
];
