import { Buku  } from "../tab2/tab2.page";
export interface RiwayatPinjam {
  judul: string;
  penulis: string;
  namaPeminjam: string;
  tanggalPinjam: string;
  tanggalKembali?: string;
  status: 'Dipinjam' | 'Dikembalikan';
}
