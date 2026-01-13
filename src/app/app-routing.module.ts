import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { AuthGuard } from './core/auth/auth-guard';
import { RoleGuard } from './core/auth/role-guard';

const routes: Routes = [
  { path: '', loadChildren: () => import('./features/public/public-module').then(m => m.PublicModule) },

  { path: 'auth', loadChildren: () => import('./features/auth/auth-module').then(m => m.AuthModule) },

  {
    path: 'booking',
    canActivate: [AuthGuard],
    loadChildren: () => import('./features/booking/booking-module').then(m => m.BookingModule)
  },

  {
    path: 'me',
    canActivate: [AuthGuard],
    loadChildren: () => import('./features/user/user-module').then(m => m.UserModule)
  },

  {
    path: 'manager',
    canActivate: [AuthGuard, RoleGuard],
    data: { role: 'manager' },
    loadChildren: () => import('./features/manager/manager-module').then(m => m.ManagerModule)
  },

  { path: '**', redirectTo: '' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}
