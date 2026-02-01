import { Component, AfterViewInit, OnInit } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { RouterModule } from '@angular/router';
import { ApiService, Statistics } from '../services/api.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-tab1',
  templateUrl: 'tab1.page.html',
  styleUrls: ['tab1.page.scss'],
  standalone: false
})
export class Tab1Page implements AfterViewInit, OnInit {

  koleksi = 0;
  siswa = 0;
  jurnal = 0;
  pengalaman = 0;
  loading = false;

  constructor(private apiService: ApiService) { }

  ngOnInit() {
    this.loadStatistics();
  }

  loadStatistics() {
    this.loading = true;
    this.apiService.getStatistics().subscribe({
      next: (response) => {
        this.loading = false;
        if (response.success && response.data) {
          const stats = response.data.overview;
          // Animate counters with real data
          this.animateCounter('koleksi', stats.total_koleksi, 20);
          this.animateCounter('siswa', stats.total_siswa, 30);
          this.animateCounter('jurnal', stats.total_dipinjam, 40);
          this.animateCounter('pengalaman', stats.total_kategori, 50);
        }
      },
      error: (error) => {
        this.loading = false;
        console.error('Failed to load statistics:', error);
        // Fallback to default animation
        this.animateCounter('koleksi', 0, 20);
        this.animateCounter('siswa', 0, 20);
        this.animateCounter('jurnal', 0, 30);
        this.animateCounter('pengalaman', 0, 80);
      }
    });
  }

  ngAfterViewInit() {
    // Keep for lifecycle hook requirement
  }

  animateCounter(
    key: 'koleksi' | 'siswa' | 'jurnal' | 'pengalaman',
    target: number,
    speed: number
  ) {
    let current = 0;
    const step = Math.ceil(target / 50);

    const timer = setInterval(() => {
      current += step;
      if (current >= target) {
        this[key] = target;
        clearInterval(timer);
      } else {
        this[key] = current;
      }
    }, speed);
  }

  ionViewDidEnter() {
    console.log('Tab1Page: ionViewDidEnter');
    // Force remove invisible class if it gets stuck
    const pages = document.querySelectorAll('.ion-page-invisible');
    pages.forEach(page => {
      page.classList.remove('ion-page-invisible');
    });
  }
}
