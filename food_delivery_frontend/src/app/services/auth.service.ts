import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly apiUrl = 'http://localhost:8000/api/auth';

  constructor(private http: HttpClient) {}

  login(payload: { email: string; password: string }): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/login`, payload);
  }

  register(payload: {
    email: string;
    password: string;
    name: string;
    phone: string;
    address: string;
    role: string;
  }): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/register`, payload);
  }
}
