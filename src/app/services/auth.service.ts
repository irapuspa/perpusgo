import { Injectable } from '@angular/core';
import { ApiService, User, LoginResponse } from './api.service';
import { Observable, BehaviorSubject, of } from 'rxjs';
import { map, tap, catchError } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(private apiService: ApiService) {
    this.loadUserFromStorage();
  }

  // ============================================
  // USER SESSION
  // ============================================

  private loadUserFromStorage() {
    const userJson = localStorage.getItem('currentUser');
    if (userJson) {
      try {
        const user = JSON.parse(userJson);
        this.currentUserSubject.next(user);
      } catch (e) {
        console.error('Failed to parse user from localStorage', e);
        localStorage.removeItem('currentUser');
      }
    }
  }

  private saveUserToStorage(user: User, token: string) {
    localStorage.setItem('currentUser', JSON.stringify(user));
    localStorage.setItem('authToken', token);
    this.currentUserSubject.next(user);
  }

  private clearUserFromStorage() {
    localStorage.removeItem('currentUser');
    localStorage.removeItem('authToken');
    this.currentUserSubject.next(null);
  }

  // ============================================
  // GETTERS
  // ============================================

  get currentUser(): User | null {
    return this.currentUserSubject.value;
  }

  get role(): 'admin' | 'siswa' | null {
    return this.currentUser?.role || null;
  }

  get userId(): number | null {
    return this.currentUser?.id || null;
  }

  get authToken(): string | null {
    return localStorage.getItem('authToken');
  }

  isAdmin(): boolean {
    return this.role === 'admin';
  }

  isLoggedIn(): boolean {
    return this.currentUser !== null;
  }

  // ============================================
  // AUTHENTICATION
  // ============================================

  login(username: string, password: string): Observable<boolean> {
    return this.apiService.login(username, password).pipe(
      map(response => {
        if (response.success && response.data) {
          this.saveUserToStorage(response.data.user, response.data.token);
          return true;
        }
        return false;
      }),
      catchError(error => {
        console.error('Login failed:', error);
        return of(false);
      })
    );
  }

  // Legacy methods for compatibility
  loginAdmin(username: string, password: string): Observable<boolean> {
    return this.login(username, password);
  }

  loginSiswa(username: string, password: string): Observable<boolean> {
    return this.login(username, password);
  }

  register(data: {
    username: string;
    password: string;
    nama_lengkap: string;
    kelas?: string;
    jurusan?: string;
    email?: string;
    no_telepon?: string;
  }): Observable<boolean> {
    return this.apiService.register(data).pipe(
      map(response => {
        if (response.success && response.data) {
          this.saveUserToStorage(response.data.user, response.data.token);
          return true;
        }
        return false;
      }),
      catchError(error => {
        console.error('Registration failed:', error);
        return of(false);
      })
    );
  }

  logout() {
    this.clearUserFromStorage();
  }

  // ============================================
  // PROFILE
  // ============================================

  getProfile(): Observable<User | null> {
    if (!this.userId) return of(null);

    return this.apiService.getProfile(this.userId).pipe(
      map(response => {
        if (response.success && response.data) {
          return response.data.user;
        }
        return null;
      }),
      catchError(error => {
        console.error('Failed to get profile:', error);
        return of(null);
      })
    );
  }

  updateProfile(data: Partial<User>): Observable<boolean> {
    if (!this.userId) return of(false);

    return this.apiService.updateProfile(this.userId, data).pipe(
      map(response => {
        if (response.success) {
          // Update local user data
          const updatedUser = { ...this.currentUser!, ...data };
          this.currentUserSubject.next(updatedUser);
          localStorage.setItem('currentUser', JSON.stringify(updatedUser));
          return true;
        }
        return false;
      }),
      catchError(error => {
        console.error('Failed to update profile:', error);
        return of(false);
      })
    );
  }
}
