import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { TripsApiService } from '../../../../core/api/trips-api';
import { Trip } from '../../../../core/api/models';
import { LoadingComponent } from '../../../../shared/components/loading/loading';

@Component({
  selector: 'app-trip-detail-page',
  standalone: true,
  imports: [CommonModule, RouterModule, LoadingComponent], // ✅ CommonModule pour *ngIf
  templateUrl: './trip-detail-page.html',
  styleUrls: ['./trip-detail-page.scss']
})
export class TripDetailPageComponent {
  loading = true;
  trip: Trip | null = null;
  errorMsg = '';

  constructor(private route: ActivatedRoute, private trips: TripsApiService) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) { this.errorMsg = 'Trajet introuvable.'; this.loading = false; return; }

    this.trips.getById(id).subscribe({
      next: (t: any) => { this.trip = t; this.loading = false; },
      error: (e: any) => { this.errorMsg = e?.message ?? 'Erreur chargement trajet.'; this.loading = false; }
    });
  }
}
