import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PublicRoutingModule } from './public-routing-module';
import { TripSearchPageComponent } from './pages/trip-search-page/trip-search-page';

@NgModule({
  imports: [
    CommonModule,
    PublicRoutingModule,
    TripSearchPageComponent // ✅ standalone -> import
  ]
})
export class PublicModule {}
