import { Component, OnInit } from '@angular/core';
import { IonicModule, ModalController, AlertController, ToastController } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BookDetailModal } from './book-detail.modal';
import { BookService, Buku } from '../services/book.service';
import { ApiService } from '../services/api.service';
import { AuthService } from '../services/auth.service';
import { RiwayatService } from '../services/riwayat.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-tab2',
  templateUrl: './tab2.page.html',
  styleUrls: ['./tab2.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule]
})
export class Tab2Page implements OnInit {
  searchText = '';
  selectedKategori = 'Semua';
  selectedStatus = 'Semua';
  loading = false;

  constructor(
    private modalCtrl: ModalController,
    private alertCtrl: AlertController,
    private toastCtrl: ToastController,
    public bookService: BookService,
    private apiService: ApiService,
    private authService: AuthService,
    private riwayatService: RiwayatService,
    private router: Router
  ) { }

  ngOnInit() {
    this.loadBooks();
  }

  loadBooks() {
    this.loading = true;
    this.bookService.loadBooks().subscribe({
      next: () => {
        this.loading = false;
      },
      error: (error) => {
        this.loading = false;
        console.error('Failed to load books:', error);
      }
    });
  }


  // 🔍 FILTER
  get bukuFiltered() {
    return this.bookService.getBuku().filter(b =>
      (b.judul.toLowerCase().includes(this.searchText.toLowerCase()) ||
        b.penulis.toLowerCase().includes(this.searchText.toLowerCase())) &&
      (this.selectedKategori === 'Semua' || b.nama_kategori === this.selectedKategori) &&
      (this.selectedStatus === 'Semua' || b.status === this.selectedStatus)
    );
  }

  // 📖 BUKA MODAL
  async openDetail(buku: Buku) {
    const modal = await this.modalCtrl.create({
      component: BookDetailModal,
      componentProps: { buku },
      backdropDismiss: false
    });

    await modal.present();

    const { data } = await modal.onDidDismiss();

    if (data?.pindahTab3) {
      this.router.navigate(
        ['/tabs/tab3'],
        { replaceUrl: true }
      );
    }
  }

  // 📚 PINJAM BUKU - Updated to use API
  async pinjam(buku: Buku) {
    // Check if user is logged in
    if (!this.authService.userId) {
      const toast = await this.toastCtrl.create({
        message: 'Anda harus login terlebih dahulu',
        duration: 2000,
        color: 'warning'
      });
      await toast.present();
      return;
    }

    // Check book availability
    if (!buku.stok || buku.stok <= 0) {
      const toast = await this.toastCtrl.create({
        message: 'Stok buku habis',
        duration: 2000,
        color: 'danger'
      });
      await toast.present();
      return;
    }

    // Show confirmation dialog
    const alert = await this.alertCtrl.create({
      header: 'Pinjam Buku',
      message: `Apakah Anda yakin ingin meminjam buku "${buku.judul}"?`,
      inputs: [
        {
          name: 'durasi',
          type: 'number',
          placeholder: 'Durasi peminjaman (hari)',
          value: 14,
          min: 1,
          max: 30
        }
      ],
      buttons: [
        {
          text: 'Batal',
          role: 'cancel'
        },
        {
          text: 'Pinjam',
          handler: async (data) => {
            const durasi = parseInt(data.durasi) || 14;
            await this.processBorrowing(buku, durasi);
          }
        }
      ]
    });

    await alert.present();
  }

  private async processBorrowing(buku: Buku, durasi: number) {
    const loading = await this.alertCtrl.create({
      message: 'Memproses peminjaman...',
      backdropDismiss: false
    });
    await loading.present();

    this.apiService.borrowBook({
      book_id: buku.id!,
      user_id: this.authService.userId!,
      durasi_hari: durasi
    }).subscribe({
      next: async (response) => {
        await loading.dismiss();

        if (response.success) {
          // Reload books to update stok
          this.loadBooks();

          // Reload riwayat for Tab3
          if (this.authService.userId) {
            this.riwayatService.loadRiwayatByUser(this.authService.userId).subscribe();
          }

          // Show success message
          const toast = await this.toastCtrl.create({
            message: `Berhasil meminjam buku "${buku.judul}"`,
            duration: 2000,
            color: 'success',
            buttons: [
              {
                text: 'Lihat Riwayat',
                handler: () => {
                  this.router.navigate(['/tabs/tab3']);
                }
              }
            ]
          });
          await toast.present();
        }
      },
      error: async (error) => {
        await loading.dismiss();

        const toast = await this.toastCtrl.create({
          message: error.message || 'Gagal meminjam buku',
          duration: 3000,
          color: 'danger'
        });
        await toast.present();
      }
    });
  }
}
