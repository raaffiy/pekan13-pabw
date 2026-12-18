import {
  Bind,
  Body,
  Controller,
  Delete,
  Dependencies,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { basename, resolve } from 'node:path';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { validationPipe } from '../common/validation.pipe';
import { BooksService } from './books.service';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';
import { bookCoverOptions, validateCoverSize } from './upload.config';

@Controller('books')
@Dependencies(BooksService)
export class BooksController {
  constructor(booksService) {
    this.booksService = booksService;
  }

  // ---------- Endpoint publik ----------
  @Get()
  findAll() {
    return this.booksService.findAll();
  }

  @Get(':id')
  @Bind(Param('id'))
  findOne(id) {
    return this.booksService.findOne(id);
  }

  @Get(':id/cover')
  @Bind(Param('id'), Res())
  async showCover(id, response) {
    const book = await this.booksService.findCover(id);
    response.setHeader(
      'Content-Disposition',
      `inline; filename="${encodeURIComponent(basename(book.cover))}"`,
    );
    return response.sendFile(resolve(book.cover));
  }

  // ---------- Endpoint yang wajib login ----------
  @Post()
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor('cover', bookCoverOptions))
  @Bind(Body(validationPipe(CreateBookDto)), UploadedFile())
  create(body, file) {
    validateCoverSize(file);
    return this.booksService.create(body, file);
  }

  // Dipakai ReactJS: POST /api/books/:id dengan _method=PATCH
  @Post(':id')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor('cover', bookCoverOptions))
  @Bind(Param('id'), Body(validationPipe(UpdateBookDto)), UploadedFile())
  updateFromForm(id, body, file) {
    validateCoverSize(file);
    return this.booksService.update(id, body, file);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor('cover', bookCoverOptions))
  @Bind(Param('id'), Body(validationPipe(UpdateBookDto)), UploadedFile())
  update(id, body, file) {
    validateCoverSize(file);
    return this.booksService.update(id, body, file);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @Bind(Param('id'))
  remove(id) {
    return this.booksService.remove(id);
  }
}

