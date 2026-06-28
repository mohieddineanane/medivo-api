import { Controller, Get, Post, Patch, Delete, Param, Body, UseGuards, Request, Query, BadRequestException } from '@nestjs/common';
import { CabinetsService } from './cabinets.service';
import { CreateCabinetDto, UpdateCabinetDto } from './dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { PrismaService } from '../prisma/prisma.service';

@Controller('cabinets')
export class CabinetsController {
  constructor(
    private cabinetsService: CabinetsService,
    private prisma: PrismaService,
  ) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('DOCTOR')
  async create(@Request() req, @Body() createCabinetDto: CreateCabinetDto) {
    // Get doctor ID from userId
    const doctor = await this.prisma.doctor.findUnique({
      where: { userId: req.user.userId },
    });

    if (!doctor) {
      throw new BadRequestException('Doctor profile not found');
    }

    return this.cabinetsService.create(doctor.id, req.user.userId, createCabinetDto);
  }

  @Get()
  async findAll(@Query('doctorId') doctorId?: string) {
    return this.cabinetsService.findAll(doctorId);
  }

  @Get(':id')
  async findById(@Param('id') id: string) {
    return this.cabinetsService.findById(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('DOCTOR')
  async update(@Param('id') id: string, @Request() req, @Body() updateCabinetDto: UpdateCabinetDto) {
    return this.cabinetsService.update(id, req.user.userId, updateCabinetDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('DOCTOR')
  async delete(@Param('id') id: string, @Request() req) {
    return this.cabinetsService.delete(id, req.user.userId);
  }
}
