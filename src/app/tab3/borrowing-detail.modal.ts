import { Component, Input } from '@angular/core';
import { IonicModule, ModalController } from '@ionic/angular';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-borrowing-detail-modal',
    templateUrl: './borrowing-detail.modal.html',
    standalone: true,
    imports: [IonicModule, CommonModule]
})
export class BorrowingDetailModal {
    @Input() riwayat: any;

    constructor(private modalCtrl: ModalController) { }

    close() {
        this.modalCtrl.dismiss();
    }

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

    formatNumber(num: number): string {
        return num.toLocaleString('id-ID');
    }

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
}
