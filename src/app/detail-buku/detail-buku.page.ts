import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-detail-buku',
  standalone: true,
  templateUrl: './detail-buku.page.html',
  styleUrls: ['./detail-buku.page.scss'],
  imports: [
    IonicModule,
    CommonModule
  ]
})
export class DetailBukuPage {

  buku: any;

  constructor(private route: ActivatedRoute) {
    this.route.queryParams.subscribe(params => {
      if (params['data']) {
        this.buku = JSON.parse(params['data']);
      }
    });
  }
}
