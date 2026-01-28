import { Injectable } from '@angular/core';
import { HttpClient, HttpParams, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError, BehaviorSubject } from 'rxjs';
import { catchError, tap, map } from 'rxjs/operators';
import { environment } from '../../environments/environment';

// ============================================
// INTERFACES
// ============================================

export interface ApiResponse<T = any> {
    success: boolean;
    message: string;
    data?: T;
}

export interface Book {
    id?: number;
    judul: string;
    penulis: string;
    penerbit?: string;
    tahun_terbit?: number;
    isbn?: string;
    halaman?: number;
    kategori_id?: number;
    nama_kategori?: string;
    bahasa?: string;
    rating?: number;
    status?: 'Tersedia' | 'Dipinjam';
    stok?: number;
    deskripsi?: string;
    materi?: string[];
    gambar?: string;
    created_at?: string;
    updated_at?: string;
}

export interface BooksResponse {
    books: Book[];
    pagination: {
        total: number;
        page: number;
        limit: number;
        total_pages: number;
    };
}

export interface Borrowing {
    id?: number;
    book_id?: number;
    user_id?: number;
    judul?: string;
    penulis?: string;
    gambar?: string;
    nama_peminjam?: string;
    kelas?: string;
    jurusan?: string;
    tanggal_pinjam: string;
    tanggal_kembali?: string;
    tanggal_jatuh_tempo?: string;
    status: 'Dipinjam' | 'Dikembalikan' | 'Terlambat';
    denda?: number;
    hari_terlambat?: number;
}

export interface BorrowingsResponse {
    borrowings: Borrowing[];
    total?: number;
    pagination?: {
        total: number;
        page: number;
        limit: number;
        total_pages: number;
    };
}

export interface User {
    id: number;
    username: string;
    nama_lengkap: string;
    role: 'admin' | 'siswa';
    kelas?: string;
    jurusan?: string;
    email?: string;
    no_telepon?: string;
    foto_profil?: string;
    created_at?: string;
}

export interface LoginResponse {
    user: User;
    token: string;
    expires_in: number;
}

export interface Statistics {
    overview: {
        total_koleksi: number;
        total_siswa: number;
        total_dipinjam: number;
        total_kategori: number;
        total_terlambat: number;
        total_denda: number;
    };
    kategori_breakdown: Array<{
        nama_kategori: string;
        jumlah_buku: number;
    }>;
    peminjaman_trends: Array<{
        tanggal: string;
        jumlah_peminjaman: number;
    }>;
    top_books: Array<{
        judul: string;
        penulis: string;
        gambar: string;
        total_peminjaman: number;
    }>;
}

@Injectable({
    providedIn: 'root'
})
export class ApiService {
    private baseUrl = environment.apiUrl;
    private loadingSubject = new BehaviorSubject<boolean>(false);
    public loading$ = this.loadingSubject.asObservable();

    constructor(private http: HttpClient) { }

    // ============================================
    // LOADING STATE
    // ============================================

    private setLoading(isLoading: boolean) {
        this.loadingSubject.next(isLoading);
    }

    // ============================================
    // ERROR HANDLER
    // ============================================

    private handleError(error: HttpErrorResponse) {
        let errorMessage = 'An error occurred';

        if (error.error instanceof ErrorEvent) {
            // Client-side error
            errorMessage = `Error: ${error.error.message}`;
        } else {
            // Server-side error
            if (error.error && error.error.message) {
                errorMessage = error.error.message;
            } else {
                errorMessage = `Error Code: ${error.status}\nMessage: ${error.message}`;
            }
        }

        console.error('API Error:', errorMessage, error);
        return throwError(() => new Error(errorMessage));
    }

    // ============================================
    // AUTHENTICATION API
    // ============================================

    login(username: string, password: string): Observable<ApiResponse<LoginResponse>> {
        this.setLoading(true);
        return this.http.post<ApiResponse<LoginResponse>>(
            `${this.baseUrl}/auth.php?action=login`,
            { username, password }
        ).pipe(
            tap(() => this.setLoading(false)),
            catchError(err => {
                this.setLoading(false);
                return this.handleError(err);
            })
        );
    }

    register(data: {
        username: string;
        password: string;
        nama_lengkap: string;
        kelas?: string;
        jurusan?: string;
        email?: string;
        no_telepon?: string;
    }): Observable<ApiResponse<LoginResponse>> {
        this.setLoading(true);
        return this.http.post<ApiResponse<LoginResponse>>(
            `${this.baseUrl}/auth.php?action=register`,
            data
        ).pipe(
            tap(() => this.setLoading(false)),
            catchError(err => {
                this.setLoading(false);
                return this.handleError(err);
            })
        );
    }

    getProfile(userId: number): Observable<ApiResponse<{ user: User; statistics: any }>> {
        return this.http.get<ApiResponse<{ user: User; statistics: any }>>(
            `${this.baseUrl}/auth.php?action=profile&user_id=${userId}`
        ).pipe(
            catchError(this.handleError)
        );
    }

    updateProfile(userId: number, data: Partial<User>): Observable<ApiResponse> {
        return this.http.put<ApiResponse>(
            `${this.baseUrl}/auth.php?action=profile&user_id=${userId}`,
            data
        ).pipe(
            catchError(this.handleError)
        );
    }

    // ============================================
    // BOOKS API
    // ============================================

    getBooks(filters?: {
        kategori?: string;
        status?: string;
        search?: string;
        page?: number;
        limit?: number;
    }): Observable<ApiResponse<BooksResponse>> {
        let params = new HttpParams();

        if (filters) {
            if (filters.kategori) params = params.set('kategori', filters.kategori);
            if (filters.status) params = params.set('status', filters.status);
            if (filters.search) params = params.set('search', filters.search);
            if (filters.page) params = params.set('page', filters.page.toString());
            if (filters.limit) params = params.set('limit', filters.limit.toString());
        }

        this.setLoading(true);
        return this.http.get<ApiResponse<BooksResponse>>(
            `${this.baseUrl}/books.php`,
            { params }
        ).pipe(
            tap(() => this.setLoading(false)),
            catchError(err => {
                this.setLoading(false);
                return this.handleError(err);
            })
        );
    }

    getBookById(id: number): Observable<ApiResponse<{ book: Book }>> {
        return this.http.get<ApiResponse<{ book: Book }>>(
            `${this.baseUrl}/books.php?id=${id}`
        ).pipe(
            catchError(this.handleError)
        );
    }

    createBook(book: Partial<Book>): Observable<ApiResponse<{ id: number }>> {
        return this.http.post<ApiResponse<{ id: number }>>(
            `${this.baseUrl}/books.php`,
            book
        ).pipe(
            catchError(this.handleError)
        );
    }

    updateBook(id: number, book: Partial<Book>): Observable<ApiResponse> {
        return this.http.put<ApiResponse>(
            `${this.baseUrl}/books.php?id=${id}`,
            book
        ).pipe(
            catchError(this.handleError)
        );
    }

    deleteBook(id: number): Observable<ApiResponse> {
        return this.http.delete<ApiResponse>(
            `${this.baseUrl}/books.php?id=${id}`
        ).pipe(
            catchError(this.handleError)
        );
    }

    // ============================================
    // BORROWINGS API
    // ============================================

    getAllBorrowings(filters?: {
        status?: string;
        page?: number;
        limit?: number;
    }): Observable<ApiResponse<BorrowingsResponse>> {
        let params = new HttpParams();

        if (filters) {
            if (filters.status) params = params.set('status', filters.status);
            if (filters.page) params = params.set('page', filters.page.toString());
            if (filters.limit) params = params.set('limit', filters.limit.toString());
        }

        return this.http.get<ApiResponse<BorrowingsResponse>>(
            `${this.baseUrl}/borrowings.php`,
            { params }
        ).pipe(
            catchError(this.handleError)
        );
    }

    getUserBorrowings(userId: number): Observable<ApiResponse<BorrowingsResponse>> {
        this.setLoading(true);
        return this.http.get<ApiResponse<BorrowingsResponse>>(
            `${this.baseUrl}/borrowings.php?user_id=${userId}`
        ).pipe(
            tap(() => this.setLoading(false)),
            catchError(err => {
                this.setLoading(false);
                return this.handleError(err);
            })
        );
    }

    borrowBook(data: {
        book_id: number;
        user_id: number;
        durasi_hari?: number;
    }): Observable<ApiResponse> {
        this.setLoading(true);
        return this.http.post<ApiResponse>(
            `${this.baseUrl}/borrowings.php`,
            data
        ).pipe(
            tap(() => this.setLoading(false)),
            catchError(err => {
                this.setLoading(false);
                return this.handleError(err);
            })
        );
    }

    returnBook(borrowingId: number): Observable<ApiResponse> {
        this.setLoading(true);
        return this.http.put<ApiResponse>(
            `${this.baseUrl}/borrowings.php?id=${borrowingId}`,
            {}
        ).pipe(
            tap(() => this.setLoading(false)),
            catchError(err => {
                this.setLoading(false);
                return this.handleError(err);
            })
        );
    }

    // ============================================
    // STATISTICS API
    // ============================================

    getStatistics(): Observable<ApiResponse<Statistics>> {
        this.setLoading(true);
        return this.http.get<ApiResponse<Statistics>>(
            `${this.baseUrl}/stats.php`
        ).pipe(
            tap(() => this.setLoading(false)),
            catchError(err => {
                this.setLoading(false);
                return this.handleError(err);
            })
        );
    }
}
