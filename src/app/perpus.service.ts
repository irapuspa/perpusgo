import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class PerpusService {

  buku = [
    { id: 1, judul: 'Laskar Pelangi', stok: 3 },
    { id: 2, judul: 'Negeri 5 Menara', stok: 2 },
    { id: 3, judul: 'Bumi', stok: 1 }
  ];

  riwayat: any[] = [];

  user: any = null;

  // ===== LOGIN =====
  login(username: string, password: string): boolean {
    if (username === 'admin' && password === 'admin123') {
      this.user = { role: 'admin', username };
      return true;
    }

    if (password === '123') {
      this.user = { role: 'peminjam', username };
      return true;
    }

    return false;
  }

  logout() {
    this.user = null;
  }

  getUser() {
    return this.user;
  }

  // ===== BUKU =====
  getBuku() {
    return this.buku;
  }

  pinjamBuku(id: number): boolean {
    const buku = this.buku.find(b => b.id === id);
    if (buku && buku.stok > 0) {
      buku.stok--;
      this.riwayat.push({ ...buku, status: 'Dipinjam' });
      return true;
    }
    return false;
  }

  kembalikanBuku(id: number): boolean {
    const buku = this.buku.find(b => b.id === id);
    if (buku) {
      buku.stok++;
      this.riwayat.push({ ...buku, status: 'Dikembalikan' });
      return true;
    }
    return false;
  }

  getRiwayat() {
    return this.riwayat;
  }
}
