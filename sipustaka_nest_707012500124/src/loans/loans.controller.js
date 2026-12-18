import {
  Bind,
  Body,
  Controller,
  Delete,
  Dependencies,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { validationPipe } from '../common/validation.pipe';
import { CreateLoanDto } from './dto/create-loan.dto';
import { UpdateLoanDto } from './dto/update-loan.dto';
import { LoansService } from './loans.service';

@Controller('loans')
@UseGuards(JwtAuthGuard)
@Dependencies(LoansService)
export class LoansController {
  constructor(loansService) {
    this.loansService = loansService;
  }

  @Get()
  findAll() {
    return this.loansService.findAll();
  }

  @Post()
  @Bind(Req(), Body(validationPipe(CreateLoanDto)))
  create(request, body) {
    return this.loansService.create(body, request.user.sub);
  }

  @Get(':id')
  @Bind(Param('id'))
  findOne(id) {
    return this.loansService.findOne(id);
  }

  @Patch(':id')
  @Bind(Req(), Param('id'), Body(validationPipe(UpdateLoanDto)))
  update(request, id, body) {
    return this.loansService.update(id, body, request.user.sub);
  }

  @Delete(':id')
  @Bind(Req(), Param('id'))
  remove(request, id) {
    return this.loansService.remove(id, request.user.sub);
  }
}

