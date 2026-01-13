import { TestBed } from '@angular/core/testing';

import { TripsApi } from './trips-api';

describe('TripsApi', () => {
  let service: TripsApi;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TripsApi);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
