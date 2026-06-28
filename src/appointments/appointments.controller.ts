import { Controller, Get, Post, Patch, Param, Body, UseGuards, Request, Query, BadRequestException } from '@nestjs/common';
import { AppointmentsService } from './appointments.service';
import { CreateAppointmentDto, UpdateStatusDto } from './dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { PrismaService } from '../prisma/prisma.service';

@Controller('appointments')
export class AppointmentsController {
  constructor(
    private appointmentsService: AppointmentsService,
    private prisma: PrismaService,
  ) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('PATIENT')
  async create(@Request() req, @Body() dto: CreateAppointmentDto) {
    // Get patient ID from userId
    const patient = await this.prisma.patient.findUnique({
      where: { userId: req.user.userId },
    });

    if (!patient) {
      throw new BadRequestException('Patient profile not found');
    }

    return this.appointmentsService.create(patient.id, req.user.userId, dto);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  async findAll(
    @Request() req,
    @Query('patientId') patientId?: string,
    @Query('doctorId') doctorId?: string,
    @Query('status') status?: string,
  ) {
    return this.appointmentsService.findAll({ patientId, doctorId, status });
  }

  @Get('patient/me')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('PATIENT')
  async getMyAppointments(@Request() req) {
    const patient = await this.prisma.patient.findUnique({
      where: { userId: req.user.userId },
    });

    if (!patient) {
      throw new BadRequestException('Patient profile not found');
    }

    return this.appointmentsService.findByPatient(patient.id, req.user.userId);
  }

  @Get('doctor/me')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('DOCTOR')
  async getDoctorAppointments(@Request() req) {
    const doctor = await this.prisma.doctor.findUnique({
      where: { userId: req.user.userId },
    });

    if (!doctor) {
      throw new BadRequestException('Doctor profile not found');
    }

    return this.appointmentsService.findByDoctor(doctor.id, req.user.userId);
  }

  @Patch(':id/status')
  @UseGuards(JwtAuthGuard)
  async updateStatus(@Param('id') id: string, @Request() req, @Body() dto: UpdateStatusDto) {
    return this.appointmentsService.updateStatus(id, req.user.userId, dto);
  }
}
