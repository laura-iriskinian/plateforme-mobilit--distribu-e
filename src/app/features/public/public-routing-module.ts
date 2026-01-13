import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TripSearchPageComponent } from './pages/trip-search-page/trip-search-page';

const routes: Routes = [
  { path: '', component: TripSearchPageComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PublicRoutingModule {}
