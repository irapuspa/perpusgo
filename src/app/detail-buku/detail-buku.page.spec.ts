import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DetailBukuPage } from './detail-buku.page';

describe('DetailBukuPage', () => {
  let component: DetailBukuPage;
  let fixture: ComponentFixture<DetailBukuPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(DetailBukuPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
