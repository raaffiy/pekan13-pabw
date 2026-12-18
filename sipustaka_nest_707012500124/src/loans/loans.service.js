import {
  Dependencies,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { BooksService } from '../books/books.service';
import { Loan } from './loan.entity';

function formatDateOnly(value) {
  if (!value) return null;
  if (typeof value === 'string') return value.slice(0, 10);
  if (value instanceof Date) {
    const year = value.getFullYear();
    const month = String(value.getMonth() + 1).padStart(2, '0');
    const day = String(value.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
  return String(value).slice(0, 10);
}

@Injectable()
@Dependencies(getRepositoryToken(Loan), BooksService)
export class LoansService {
  constructor(loansRepository, booksService) {
    this.loansRepository = loansRepository;
    this.booksService = booksService;
  }

  toResponse(loan) {
    return {
      id: loan.id,
      book_id: Number(loan.book_id),
      user_id: Number(loan.user_id),
      tanggal_pinjam: formatDateOnly(loan.tanggal_pinjam),
      tanggal_kembali: formatDateOnly(loan.tanggal_kembali),
      status: loan.status,
      created_at: loan.created_at,
      updated_at: loan.updated_at,
      book: loan.book ? this.booksService.toResponse(loan.book) : null,
      user: loan.user
        ? { id: loan.user.id, name: loan.user.name, email: loan.user.email }
        : null,
    };
  }

  async ensureBookExists(bookId) {
    try {
      await this.booksService.findEntity(bookId);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw new UnprocessableEntityException({
          message: 'Data yang dikirim tidak valid',
          errors: { book_id: ['Buku tidak ditemukan'] },
        });
      }
      throw error;
    }
  }

  ensureValidDateOrder(tanggalPinjam, tanggalKembali) {
    if (tanggalKembali && tanggalPinjam && tanggalKembali < tanggalPinjam) {
      throw new UnprocessableEntityException({
        message: 'Data yang dikirim tidak valid',
        errors: {
          tanggal_kembali: ['Tanggal kembali harus sama atau setelah tanggal pinjam'],
        },
      });
    }
  }

  async findEntity(id) {
    const loan = await this.loansRepository.findOne({
      where: { id: Number(id) },
      relations: { book: true, user: true },
    });
    if (!loan) throw new NotFoundException('Data peminjaman tidak ditemukan');
    return loan;
  }

  async findOwnedLoan(id, userId, action = 'mengubah') {
    const loan = await this.findEntity(id);
    if (Number(loan.user_id) !== Number(userId)) {
      throw new ForbiddenException(
        `Anda tidak memiliki izin untuk ${action} peminjaman ini`,
      );
    }
    return loan;
  }

  async findAll() {
    const loans = await this.loansRepository.find({
      relations: { book: true, user: true },
      order: { created_at: 'DESC', id: 'DESC' },
    });
    return loans.map((loan) => this.toResponse(loan));
  }

  async findOne(id) {
    return this.toResponse(await this.findEntity(id));
  }

  async create(data, userId) {
    await this.ensureBookExists(data.book_id);
    const tanggalPinjam = formatDateOnly(data.tanggal_pinjam);
    const tanggalKembali = formatDateOnly(data.tanggal_kembali);
    this.ensureValidDateOrder(tanggalPinjam, tanggalKembali);

    const loan = await this.loansRepository.save(
      this.loansRepository.create({
        book_id: Number(data.book_id),
        user_id: Number(userId),
        tanggal_pinjam: tanggalPinjam,
        tanggal_kembali: tanggalKembali,
        status: data.status || 'Dipinjam',
      }),
    );
    return this.findOne(loan.id);
  }

  async update(id, data, userId) {
    const loan = await this.findOwnedLoan(id, userId, 'mengubah');

    if (data.book_id !== undefined) {
      await this.ensureBookExists(data.book_id);
      loan.book_id = Number(data.book_id);
      loan.book = undefined;
    }

    const nextTanggalPinjam =
      data.tanggal_pinjam !== undefined
        ? formatDateOnly(data.tanggal_pinjam)
        : formatDateOnly(loan.tanggal_pinjam);
    const nextTanggalKembali =
      data.tanggal_kembali !== undefined
        ? formatDateOnly(data.tanggal_kembali)
        : formatDateOnly(loan.tanggal_kembali);

    this.ensureValidDateOrder(nextTanggalPinjam, nextTanggalKembali);

    if (data.tanggal_pinjam !== undefined) loan.tanggal_pinjam = nextTanggalPinjam;
    if (data.tanggal_kembali !== undefined) loan.tanggal_kembali = nextTanggalKembali;
    if (data.status !== undefined) loan.status = data.status;

    await this.loansRepository.save(loan);
    return this.findOne(loan.id);
  }

  async remove(id, userId) {
    const loan = await this.findOwnedLoan(id, userId, 'menghapus');
    await this.loansRepository.remove(loan);
    return { message: 'Data peminjaman berhasil dihapus' };
  }
}

