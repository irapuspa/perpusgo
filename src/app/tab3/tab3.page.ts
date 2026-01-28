import { Component, OnInit } from '@angular/core';
import { IonicModule, AlertController, ModalController } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { RiwayatService } from '../services/riwayat.service';
import { AuthService } from '../services/auth.service';
import { ApiService } from '../services/api.service';
import { BookService } from '../services/book.service';
import { BorrowingDetailModal } from './borrowing-detail.modal';

@Component({
  selector: 'app-tab3',
  standalone: true,
  imports: [IonicModule, CommonModule],
  templateUrl: './tab3.page.html'
})
export class Tab3Page implements OnInit {
  loading = false;

  constructor(
    public riwayatService: RiwayatService,
    private authService: AuthService,
    private apiService: ApiService,
    private alertCtrl: AlertController,
    private modalCtrl: ModalController,
    private bookService: BookService
  ) { }

  ngOnInit() {
    this.loadRiwayat();
  }

  loadRiwayat() {
    const userId = this.authService.userId;
    if (userId) {
      this.loading = true;
      this.riwayatService.loadRiwayatByUser(userId).subscribe({
        next: () => {
          this.loading = false;
        },
        error: (error) => {
          this.loading = false;
          console.error('Failed to load riwayat:', error);
        }
      });
    } else {
      // If not logged in, try to load from admin view (all borrowings)
      this.loading = true;
      this.riwayatService.loadAllBorrowings().subscribe({
        next: () => {
          this.loading = false;
        },
        error: (error) => {
          this.loading = false;
          console.error('Failed to load all borrowings:', error);
        }
      });
    }
  }

  handleRefresh(event: any) {
    this.loadRiwayat();
    setTimeout(() => {
      event.target.complete();
    }, 1000);
  }

  get riwayatPinjam() {
    return this.riwayatService.getRiwayat();
  }

  // Helper: Format date to readable Indonesian format
  formatDate(dateString: string): string {
    if (!dateString) return '-';
    const date = new Date(dateString);
    const options: Intl.DateTimeFormatOptions = {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    };
    return date.toLocaleDateString('id-ID', options);
  }

  // Helper: Format number with thousand separator
  formatNumber(num: number): string {
    return num.toLocaleString('id-ID');
  }

  // Helper: Get badge color based on status
  getBadgeColor(status: string): string {
    switch (status) {
      case 'Dipinjam':
        return 'warning';
      case 'Dikembalikan':
        return 'success';
      case 'Terlambat':
        return 'danger';
      default:
        return 'medium';
    }
  }

  // Show detail borrowing
  async showDetail(riwayat: any) {
    const modal = await this.modalCtrl.create({
      component: BorrowingDetailModal,
      componentProps: {
        riwayat: riwayat
      }
    });

    await modal.present();
  }

  // Return book
  async returnBook(riwayat: any) {
    let dendaMessage = '';
    if (riwayat.hari_terlambat && riwayat.hari_terlambat > 0) {
      const estimatedFine = riwayat.hari_terlambat * 1000;
      dendaMessage = `<br><br><strong style="color: var(--ion-color-danger)">Perhatian:</strong> Buku terlambat ${riwayat.hari_terlambat} hari. Denda: Rp ${this.formatNumber(estimatedFine)}`;
    }

    const alert = await this.alertCtrl.create({
      header: 'Kembalikan Buku',
      message: `Apakah Anda yakin ingin mengembalikan buku <strong>"${riwayat.judul}"</strong>?${dendaMessage}`,
      buttons: [
        {
          text: 'Batal',
          role: 'cancel'
        },
        {
          text: 'Kembalikan',
          handler: async () => {
            await this.processReturn(riwayat);
          }
        }
      ]
    });

    await alert.present();
  }

  private async processReturn(riwayat: any) {
    const loading = await this.alertCtrl.create({
      message: 'Memproses pengembalian...',
      backdropDismiss: false
    });
    await loading.present();

    this.apiService.returnBook(riwayat.id).subscribe({
      next: async (response) => {
        await loading.dismiss();

        if (response.success) {
          // Reload riwayat for Tab3
          this.loadRiwayat();

          // Reload books for Tab2 to update stock/status
          this.bookService.loadBooks().subscribe();

          const fineMessage = response.data.denda && response.data.denda > 0
            ? `<br><br>Denda: <strong style="color: var(--ion-color-danger)">Rp ${this.formatNumber(response.data.denda)}</strong>`
            : '<br><br>Tidak ada denda.';

          const successAlert = await this.alertCtrl.create({
            header: 'Berhasil!',
            message: `Buku "${response.data.book_title}" telah dikembalikan.${fineMessage}`,
            buttons: ['OK']
          });
          await successAlert.present();
        }
      },
      error: async (error) => {
        await loading.dismiss();

        const errorAlert = await this.alertCtrl.create({
          header: 'Gagal',
          message: error.message || 'Gagal mengembalikan buku',
          buttons: ['OK']
        });
        await errorAlert.present();
      }
    });
  }
}
