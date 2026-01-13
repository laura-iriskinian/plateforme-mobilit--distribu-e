import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';
import { ApiError } from '../api/models';

@Injectable({ providedIn: 'root' })
export class ErrorService {
  private readonly _errors = new Subject<ApiError>();
  errors$ = this._errors.asObservable();

  push(err: ApiError) { this._errors.next(err); }
}
