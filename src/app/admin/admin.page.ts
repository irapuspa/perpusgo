import { Component, OnInit } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { BookService } from '../services/book.service';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-admin',
  templateUrl: './admin.page.html',
  styleUrls: ['./admin.page.scss'],
  standalone: false
})
export class AdminPage implements OnInit {

  judul: string = '';
  penulis: string = '';

  constructor(
    private bookService: BookService,
    private auth: AuthService,
    private router: Router
  ) { }

  ngOnInit() {
  }

  tambahBuku() {
    if (!this.judul || !this.penulis) return;

    // ✅ SESUAI DENGAN BookService
    this.bookService.tambahBuku({
      judul: this.judul,
      penulis: this.penulis,
      stok: 1
    });

    this.judul = '';
    this.penulis = '';
  }

  hapusBuku(index: number) {
    // ✅ SESUAI DENGAN BookService
    this.bookService.hapusBuku(index);
  }

  get buku() {
    return this.bookService.getBuku();
  }

  logout() {
    this.auth.logout();
    this.router.navigateByUrl('/tabs/tab4');
  }
}
