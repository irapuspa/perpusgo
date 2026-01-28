import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class LibraryService {

  // daftar buku dipinjam
  private bukuDipinjam: any[] = [];

  // observable untuk tab 2 & tab 3
  private bukuDipinjamSubject = new BehaviorSubject<any[]>([]);
  bukuDipinjam$ = this.bukuDipinjamSubject.asObservable();

  constructor() {}

  pinjamBuku(buku: any) {
    buku.tersedia = false;
    this.bukuDipinjam.push(buku);

    // PENTING: kirim data terbaru
    this.bukuDipinjamSubject.next(this.bukuDipinjam);
  }

  kembalikanBuku(buku: any) {
    buku.tersedia = true;
    this.bukuDipinjam = this.bukuDipinjam.filter(b => b !== buku);

    // update ulang data
    this.bukuDipinjamSubject.next(this.bukuDipinjam);
  }

  getRiwayat() {
    return this.bukuDipinjam;
  }
}
