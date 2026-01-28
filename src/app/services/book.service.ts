import { Injectable } from '@angular/core';
import { ApiService, Book } from './api.service';
import { Observable, BehaviorSubject, of } from 'rxjs';
import { map, tap, catchError } from 'rxjs/operators';

export interface RiwayatPinjam {
  judul: string;
  penulis: string;
  namaPeminjam: string;
  tanggalPinjam: string;
  tanggalKembali?: string;
  status: 'Dipinjam' | 'Dikembalikan';
}

// Type alias for compatibility with existing code
export type Buku = Book;

@Injectable({
  providedIn: 'root'
})
export class BookService {
  private booksSubject = new BehaviorSubject<Book[]>([]);
  public books$ = this.booksSubject.asObservable();

  private riwayatSubject = new BehaviorSubject<RiwayatPinjam[]>([]);
  public riwayat$ = this.riwayatSubject.asObservable();

  constructor(private apiService: ApiService) {
    this.loadBooksFromAPI();
  }

  // ============================================
  // LOAD DATA FROM API
  // ============================================

  private loadBooksFromAPI() {
    this.apiService.getBooks().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.booksSubject.next(response.data.books);
        }
      },
      error: (error) => {
        console.error('Failed to load books:', error);
      }
    });
  }

  // ============================================
  // GETTERS (for compatibility)
  // ============================================

  getBuku(): Book[] {
    return this.booksSubject.value;
  }

  get buku(): Book[] {
    return this.booksSubject.value;
  }

  // Set buku (for initial load from Tab2)
  setBuku(data: Book[]) {
    this.booksSubject.next(data);
  }

  getRiwayat(): RiwayatPinjam[] {
    return this.riwayatSubject.value;
  }

  // ============================================
  // BOOKS CRUD
  // ============================================

  loadBooks(filters?: {
    kategori?: string;
    status?: string;
    search?: string;
  }): Observable<Book[]> {
    return this.apiService.getBooks(filters).pipe(
      map(response => {
        if (response.success && response.data) {
          this.booksSubject.next(response.data.books);
          return response.data.books;
        }
        return [];
      }),
      catchError(error => {
        console.error('Failed to load books:', error);
        return of([]);
      })
    );
  }

  getBookById(id: number): Observable<Book | null> {
    return this.apiService.getBookById(id).pipe(
      map(response => {
        if (response.success && response.data) {
          return response.data.book;
        }
        return null;
      }),
      catchError(error => {
        console.error('Failed to get book:', error);
        return of(null);
      })
    );
  }

  tambahBuku(data: Partial<Book>): Observable<boolean> {
    // Set defaults
    const bookData: Partial<Book> = {
      judul: data.judul || '',
      penulis: data.penulis || '',
      penerbit: data.penerbit || '-',
      tahun_terbit: data.tahun_terbit || new Date().getFullYear(),
      isbn: data.isbn || undefined,
      halaman: data.halaman || 0,
      kategori_id: data.kategori_id || 11, // Default to "Lainnya"
      bahasa: data.bahasa || 'Indonesia',
      rating: data.rating || 0,
      stok: data.stok ?? 1,
      deskripsi: data.deskripsi || '-',
      materi: data.materi || [],
      gambar: data.gambar || 'assets/images/default-book.jpg'
    };

    return this.apiService.createBook(bookData).pipe(
      map(response => {
        if (response.success) {
          // Reload books after adding
          this.loadBooksFromAPI();
          return true;
        }
        return false;
      }),
      catchError(error => {
        console.error('Failed to add book:', error);
        return of(false);
      })
    );
  }

  updateBuku(id: number, data: Partial<Book>): Observable<boolean> {
    return this.apiService.updateBook(id, data).pipe(
      map(response => {
        if (response.success) {
          // Update local cache
          const books = this.booksSubject.value;
          const index = books.findIndex(b => b.id === id);
          if (index !== -1) {
            books[index] = { ...books[index], ...data };
            this.booksSubject.next([...books]);
          }
          return true;
        }
        return false;
      }),
      catchError(error => {
        console.error('Failed to update book:', error);
        return of(false);
      })
    );
  }

  hapusBuku(idOrIndex: number, isIndex: boolean = true): Observable<boolean> {
    let bookId: number;

    if (isIndex) {
      // Old behavior: index-based deletion
      const books = this.booksSubject.value;
      if (idOrIndex < 0 || idOrIndex >= books.length) {
        return of(false);
      }
      bookId = books[idOrIndex].id!;
    } else {
      // New behavior: ID-based deletion
      bookId = idOrIndex;
    }

    return this.apiService.deleteBook(bookId).pipe(
      map(response => {
        if (response.success) {
          // Remove from local cache
          const books = this.booksSubject.value.filter(b => b.id !== bookId);
          this.booksSubject.next(books);
          return true;
        }
        return false;
      }),
      catchError(error => {
        console.error('Failed to delete book:', error);
        return of(false);
      })
    );
  }

  // ============================================
  // BORROWING (Legacy - now uses API through components)
  // ============================================

  pinjam(
    buku: Book,
    namaPeminjam: string,
    kelasPeminjam?: string,
    jurusanPeminjam?: string
  ): void {
    // This method is kept for backward compatibility
    // but actual borrowing should use ApiService.borrowBook
    // from the component with proper user_id

    if (!buku.stok || buku.stok <= 0 || buku.status === 'Dipinjam') return;

    const today = new Date().toISOString().split('T')[0];

    // Update local cache (optimistic update)
    const books = this.booksSubject.value;
    const index = books.findIndex(b => b.id === buku.id);
    if (index !== -1) {
      books[index] = {
        ...books[index],
        stok: (books[index].stok || 1) - 1,
        status: 'Dipinjam'
      };
      this.booksSubject.next([...books]);
    }

    // Add to local riwayat cache
    const riwayat = this.riwayatSubject.value;
    riwayat.unshift({
      judul: buku.judul,
      penulis: buku.penulis,
      namaPeminjam,
      tanggalPinjam: today,
      status: 'Dipinjam'
    });
    this.riwayatSubject.next([...riwayat]);
  }

  kembalikan(buku: Book): void {
    // Legacy method - kept for compatibility
    if (buku.status !== 'Dipinjam') return;

    const today = new Date().toISOString().split('T')[0];

    // Update local cache
    const books = this.booksSubject.value;
    const index = books.findIndex(b => b.id === buku.id);
    if (index !== -1) {
      books[index] = {
        ...books[index],
        stok: (books[index].stok || 0) + 1,
        status: 'Tersedia'
      };
      this.booksSubject.next([...books]);
    }

    // Update riwayat
    const riwayat = this.riwayatSubject.value;
    const riwayatItem = riwayat.find(
      r => r.judul === buku.judul && r.status === 'Dipinjam'
    );
    if (riwayatItem) {
      riwayatItem.status = 'Dikembalikan';
      riwayatItem.tanggalKembali = today;
      this.riwayatSubject.next([...riwayat]);
    }
  }
}
