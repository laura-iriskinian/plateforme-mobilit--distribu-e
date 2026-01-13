import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TripReservationsPage } from './trip-reservations-page';

describe('TripReservationsPage', () => {
  let component: TripReservationsPage;
  let fixture: ComponentFixture<TripReservationsPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TripReservationsPage]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TripReservationsPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
