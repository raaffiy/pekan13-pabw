import { Transform } from 'class-transformer';
import { IsDateString, IsIn, IsInt, IsNotEmpty, IsOptional, Min } from 'class-validator';

const trim = ({ value }) => (typeof value === 'string' ? value.trim() : value);

const emptyToNull = ({ value }) => {
  if (value === undefined) return undefined;
  if (value === '' || value === null) return null;
  return typeof value === 'string' ? value.trim() : value;
};

const toInteger = ({ value }) => {
  if (value === '' || value === null || value === undefined) return undefined;
  if (typeof value === 'number') return value;
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (trimmed === '') return undefined;
    const num = Number(trimmed);
    return Number.isNaN(num) ? value : num;
  }
  return value;
};

export class UpdateLoanDto {
  @IsOptional()
  @Transform(toInteger)
  @IsInt({ message: 'ID buku harus berupa angka bulat' })
  @Min(1, { message: 'ID buku tidak valid' })
  book_id;

  @IsOptional()
  @Transform(trim)
  @IsNotEmpty({ message: 'Tanggal pinjam wajib diisi' })
  @IsDateString({}, { message: 'Format tanggal pinjam tidak valid' })
  tanggal_pinjam;

  @IsOptional()
  @Transform(emptyToNull)
  @IsDateString({}, { message: 'Format tanggal kembali tidak valid' })
  tanggal_kembali;

  @IsOptional()
  @IsIn(['Dipinjam', 'Dikembalikan'], {
    message: 'Status harus bernilai Dipinjam atau Dikembalikan',
  })
  status;
}

