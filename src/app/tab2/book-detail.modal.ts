import { Component, Input } from '@angular/core';
import { IonicModule, ModalController, AlertController, ToastController } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { Book } from '../services/api.service';
import { ApiService } from '../services/api.service';
import { AuthService } from '../services/auth.service';
import { BookService } from '../services/book.service';
import { RiwayatService } from '../services/riwayat.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-book-detail-modal',
  templateUrl: './book-detail.modal.html',
  standalone: true,
  imports: [IonicModule, CommonModule]
})
export class BookDetailModal {
  @Input() buku: any;

  constructor(
    private modalCtrl: ModalController,
    private alertCtrl: AlertController,
    private toastCtrl: ToastController,
    private apiService: ApiService,
    private authService: AuthService,
    private bookService: BookService,
    private riwayatService: RiwayatService,
    private router: Router
  ) { }

  close() {
    this.modalCtrl.dismiss();
  }

  async borrowBook() {
    const userId = this.authService.userId;
    if (!userId) {
      const toast = await this.toastCtrl.create({
        message: 'Silakan login terlebih dahulu',
        duration: 2000,
        color: 'warning',
        position: 'top'
      });
      await toast.present();
      return;
    }

    if (!this.buku.stok || this.buku.stok <= 0) {
      const toast = await this.toastCtrl.create({
        message: 'Buku tidak tersedia (stok habis)',
        duration: 2000,
        color: 'danger',
        position: 'top'
      });
      await toast.present();
      return;
    }

    const alert = await this.alertCtrl.create({
      header: 'Pinjam Buku',
      message: `Berapa hari Anda ingin meminjam "${this.buku.judul}"?`,
      inputs: [
        {
          name: 'durasi',
          type: 'number',
          placeholder: 'Jumlah hari',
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
            const durasi = parseInt(data.durasi);
            if (!durasi || durasi < 1) {
              return false;
            }
            await this.processBorrow(durasi);
            return true;
          }
        }
      ]
    });

    await alert.present();
  }

  private async processBorrow(durasi: number) {
    const loading = await this.alertCtrl.create({
      message: 'Memproses peminjaman...',
      backdropDismiss: false
    });
    await loading.present();

    const userId = this.authService.userId!;

    this.apiService.borrowBook({
      book_id: this.buku.id,
      user_id: userId,
      durasi_hari: durasi
    }).subscribe({
      next: async (response) => {
        await loading.dismiss();

        if (response.success) {
          this.bookService.loadBooks().subscribe();
          this.riwayatService.loadRiwayatByUser(userId).subscribe();

          const successToast = await this.toastCtrl.create({
            message: `Berhasil meminjam "${this.buku.judul}"`,
            duration: 3000,
            color: 'success',
            position: 'top',
            buttons: [
              {
                text: 'Lihat Riwayat',
                handler: () => {
                  this.modalCtrl.dismiss();
                  this.router.navigate(['/tabs/tab3']);
                }
              }
            ]
          });
          await successToast.present();

          setTimeout(() => {
            this.modalCtrl.dismiss();
          }, 1000);
        }
      },
      error: async (error) => {
        await loading.dismiss();

        const errorAlert = await this.alertCtrl.create({
          header: 'Gagal',
          message: error.error?.message || 'Gagal meminjam buku',
          buttons: ['OK']
        });
        await errorAlert.present();
      }
    });
  }

  getStockBadgeColor(): string {
    if (!this.buku.stok || this.buku.stok === 0) {
      return 'danger';
    } else if (this.buku.stok <= 3) {
      return 'warning';
    }
    return 'success';
  }

  getStockText(): string {
    if (!this.buku.stok || this.buku.stok === 0) {
      return 'Habis';
    }
    return `${this.buku.stok} tersedia`;
  }
}