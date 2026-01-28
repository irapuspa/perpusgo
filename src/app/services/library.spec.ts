import { TestBed } from '@angular/core/testing';
import { BookService } from './book.service';
import { RiwayatService } from './riwayat.service';

describe('BookService', () => {
  let service: BookService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [RiwayatService]
    });
    service = TestBed.inject(BookService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
