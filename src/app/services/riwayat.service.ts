import { Injectable } from '@angular/core';
import { ApiService, Borrowing } from './api.service';
import { Observable, BehaviorSubject, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';

export interface RiwayatPinjam {
  judul: string;
  penulis: string;
  namaPeminjam: string;
  tanggalPinjam: string;
  tanggalKembali?: string;
  status: 'Dipinjam' | 'Dikembalikan';
}

@Injectable({
  providedIn: 'root'
})
export class RiwayatService {
  private riwayatSubject = new BehaviorSubject<Borrowing[]>([]);
  public riwayat$ = this.riwayatSubject.asObservable();

  constructor(private apiService: ApiService) { }

  // ============================================
  // GETTERS
  // ============================================

  getRiwayat(): Borrowing[] {
    return this.riwayatSubject.value;
  }

  // ============================================
  // LOAD FROM API
  // ============================================

  loadRiwayatByUser(userId: number): Observable<Borrowing[]> {
    return this.apiService.getUserBorrowings(userId).pipe(
      map(response => {
        if (response.success && response.data) {
          this.riwayatSubject.next(response.data.borrowings);
          return response.data.borrowings;
        }
        return [];
      }),
      catchError(error => {
        console.error('Failed to load riwayat:', error);
        return of([]);
      })
    );
  }

  loadAllBorrowings(filters?: { status?: string }): Observable<Borrowing[]> {
    return this.apiService.getAllBorrowings(filters).pipe(
      map(response => {
        if (response.success && response.data) {
          this.riwayatSubject.next(response.data.borrowings);
          return response.data.borrowings;
        }
        return [];
      }),
      catchError(error => {
        console.error('Failed to load all borrowings:', error);
        return of([]);
      })
    );
  }

  // ============================================
  // LEGACY METHODS (for compatibility)
  // ============================================

  tambahRiwayat(data: RiwayatPinjam) {
    // This is now handled via API in borrowBook
    // Keep for backward compatibility but don't use
    console.warn('tambahRiwayat is deprecated. Use ApiService.borrowBook instead');
  }

  updatePengembalian(judul: string, tanggalKembali: string) {
    // This is now handled via API in returnBook
    // Keep for backward compatibility but don't use
    console.warn('updatePengembalian is deprecated. Use ApiService.returnBook instead');
  }
}
