import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BookingFlowPage } from './booking-flow-page';

describe('BookingFlowPage', () => {
  let component: BookingFlowPage;
  let fixture: ComponentFixture<BookingFlowPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BookingFlowPage]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BookingFlowPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
