import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BookingRecapPage } from './booking-recap-page';

describe('BookingRecapPage', () => {
  let component: BookingRecapPage;
  let fixture: ComponentFixture<BookingRecapPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BookingRecapPage]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BookingRecapPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
