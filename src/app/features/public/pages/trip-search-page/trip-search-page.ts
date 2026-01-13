import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { TripsApiService } from '../../../../core/api/trips-api';
import { Trip } from '../../../../core/api/models';
import { PaginationComponent } from '../../../../shared/components/pagination/pagination';
import { TripCardComponent } from '../../../../shared/components/trip-card/trip-card';
import { LoadingComponent } from '../../../../shared/components/loading/loading';

@Component({
  selector: 'app-trip-search-page',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, PaginationComponent, TripCardComponent, LoadingComponent],
  templateUrl: './trip-search-page.html',
  styleUrls: ['./trip-search-page.scss']
})
export class TripSearchPageComponent {
  from = '';
  to = '';
  date = '';

  page = 1;
  limit = 6;
  total = 0;

  loading = false;
  items: Trip[] = [];
  errorMsg = '';

  constructor(private trips: TripsApiService) {}

  ngOnInit() {
    this.search();
  }

  search() {
    this.loading = true;
    this.errorMsg = '';
    this.trips.search({ from: this.from, to: this.to, date: this.date, page: this.page, limit: this.limit })
      .subscribe({
        next: (res: any) => {
          // attendu: { items: Trip[], total: number }
          this.items = res.items ?? [];
          this.total = res.total ?? this.items.length;
          this.loading = false;
        },
        error: (e: any) => {
          this.loading = false;
          this.errorMsg = e?.message ?? 'Erreur lors de la recherche.';
        }
      });
  }

  onPageChange(p: number) {
    this.page = p;
    this.search();
  }
}
