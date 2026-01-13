import { TestBed } from '@angular/core/testing';
import { ErrorInterceptor } from './error-interceptor';

describe('ErrorInterceptor', () => {
  it('should be created', () => {
    const interceptor = TestBed.runInInjectionContext(() => new ErrorInterceptor({} as any));
    expect(interceptor).toBeTruthy();
  });
});
