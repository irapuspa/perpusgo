import { Component } from '@angular/core';
import { IonicModule, ToastController, LoadingController } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-tab4',
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule],
  templateUrl: './tab4.page.html',
  styleUrls: ['./tab4.page.scss']
})
export class Tab4Page {

  username = '';
  password = '';

  constructor(
    private auth: AuthService,
    private router: Router,
    private toastCtrl: ToastController,
    private loadingCtrl: LoadingController
  ) { }

  async loginAdmin() {
    if (!this.username || !this.password) {
      this.showError('Username dan password harus diisi');
      return;
    }

    const loading = await this.loadingCtrl.create({
      message: 'Login...'
    });
    await loading.present();

    this.auth.loginAdmin(this.username, this.password).subscribe({
      next: async (success) => {
        await loading.dismiss();
        if (success) {
          // Check if user is actually admin
          if (this.auth.isAdmin()) {
            this.router.navigateByUrl('/admin');
          } else {
            this.showError('Anda bukan admin');
            this.auth.logout();
          }
        } else {
          this.showError('Username atau password salah');
        }
      },
      error: async (error) => {
        await loading.dismiss();
        this.showError(error.message || 'Login gagal');
      }
    });
  }

  async loginSiswa() {
    if (!this.username || !this.password) {
      this.showError('Username dan password harus diisi');
      return;
    }

    const loading = await this.loadingCtrl.create({
      message: 'Login...'
    });
    await loading.present();

    this.auth.loginSiswa(this.username, this.password).subscribe({
      next: async (success) => {
        await loading.dismiss();
        if (success) {
          const toast = await this.toastCtrl.create({
            message: `Selamat datang, ${this.auth.currentUser?.nama_lengkap}!`,
            color: 'success',
            duration: 2000
          });
          await toast.present();
          this.router.navigateByUrl('/tabs/tab1');
        } else {
          this.showError('Username atau password salah');
        }
      },
      error: async (error) => {
        await loading.dismiss();
        this.showError(error.message || 'Login gagal');
      }
    });
  }

  async showError(message: string = 'Username atau password salah') {
    const toast = await this.toastCtrl.create({
      message,
      color: 'danger',
      duration: 2000
    });
    await toast.present();
  }
}
