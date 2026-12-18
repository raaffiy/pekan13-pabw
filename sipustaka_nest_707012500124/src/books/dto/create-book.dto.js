import { Transform } from 'class-transformer';
import { IsInt, IsNotEmpty, IsString, Max, MaxLength, Min } from 'class-validator';

const trim = ({ value }) => (typeof value === 'string' ? value.trim() : value);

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

export class CreateBookDto {
  @Transform(trim)
  @IsString({ message: 'Judul buku harus berupa teks' })
  @IsNotEmpty({ message: 'Judul buku wajib diisi' })
  @MaxLength(200, { message: 'Judul buku maksimal 200 karakter' })
  judul;

  @Transform(trim)
  @IsString({ message: 'Penulis harus berupa teks' })
  @IsNotEmpty({ message: 'Penulis wajib diisi' })
  @MaxLength(150, { message: 'Penulis maksimal 150 karakter' })
  penulis;

  @Transform(trim)
  @IsString({ message: 'Penerbit harus berupa teks' })
  @IsNotEmpty({ message: 'Penerbit wajib diisi' })
  @MaxLength(150, { message: 'Penerbit maksimal 150 karakter' })
  penerbit;

  @Transform(toInteger)
  @IsNotEmpty({ message: 'Tahun terbit wajib diisi' })
  @IsInt({ message: 'Tahun terbit harus berupa angka bulat' })
  @Min(1000, { message: 'Tahun terbit minimal 1000' })
  @Max(2100, { message: 'Tahun terbit maksimal 2100' })
  tahun_terbit;

  @Transform(toInteger)
  @IsNotEmpty({ message: 'Stok wajib diisi' })
  @IsInt({ message: 'Stok harus berupa angka bulat' })
  @Min(0, { message: 'Stok minimal 0' })
  stok;
}

