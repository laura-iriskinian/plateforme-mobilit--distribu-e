import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TripSearchPage } from './trip-search-page';

describe('TripSearchPage', () => {
  let component: TripSearchPage;
  let fixture: ComponentFixture<TripSearchPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TripSearchPage]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TripSearchPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
