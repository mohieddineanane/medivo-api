import { Controller, Get, Patch, Param, Body, Query, UseGuards, Request } from '@nestjs/common';
import { DoctorsService } from './doctors.service';
import { UpdateDoctorDto, FilterDoctorsDto } from './dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';

@Controller('doctors')
export class DoctorsController {
  constructor(private doctorsService: DoctorsService) {}

  @Get()
  async findAll(@Query() filters: FilterDoctorsDto) {
    return this.doctorsService.findAll(filters);
  }

  @Get(':id')
  async findById(@Param('id') id: string) {
    return this.doctorsService.findById(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('DOCTOR')
  async update(@Param('id') id: string, @Request() req, @Body() dto: UpdateDoctorDto) {
    return this.doctorsService.update(id, req.user.userId, dto);
  }
}
