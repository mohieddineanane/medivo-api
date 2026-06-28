import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAppointmentDto, UpdateStatusDto } from './dto';

@Injectable()
export class AppointmentsService {
  constructor(private prisma: PrismaService) {}

  async create(patientId: string, userId: string, dto: CreateAppointmentDto) {
    // Verify patient belongs to user
    const patient = await this.prisma.patient.findUnique({
      where: { id: patientId },
    });

    if (!patient) {
      throw new NotFoundException('Patient not found');
    }

    if (patient.userId !== userId) {
      throw new ForbiddenException('You can only create appointments for your own profile');
    }

    // Verify doctor exists
    const doctor = await this.prisma.doctor.findUnique({
      where: { id: dto.doctorId },
    });

    if (!doctor) {
      throw new NotFoundException('Doctor not found');
    }

    // Verify cabinet exists and belongs to doctor
    const cabinet = await this.prisma.cabinet.findUnique({
      where: { id: dto.cabinetId },
    });

    if (!cabinet) {
      throw new NotFoundException('Cabinet not found');
    }

    if (cabinet.doctorId !== doctor.id) {
      throw new BadRequestException('Cabinet does not belong to the selected doctor');
    }

    const appointment = await this.prisma.appointment.create({
      data: {
        date: new Date(dto.date),
        notes: dto.notes,
        patientId,
        doctorId: dto.doctorId,
        cabinetId: dto.cabinetId,
      },
      include: {
        patient: { include: { user: { select: { email: true } } } },
        doctor: { include: { user: { select: { email: true } } } },
        cabinet: true,
      },
    });

    return appointment;
  }

  async findAll(filters?: { patientId?: string; doctorId?: string; status?: string }) {
    const where: any = {};

    if (filters?.patientId) {
      where.patientId = filters.patientId;
    }

    if (filters?.doctorId) {
      where.doctorId = filters.doctorId;
    }

    if (filters?.status) {
      where.status = filters.status;
    }

    const appointments = await this.prisma.appointment.findMany({
      where,
      include: {
        patient: { include: { user: { select: { email: true } } } },
        doctor: { include: { user: { select: { email: true } } } },
        cabinet: true,
      },
      orderBy: { date: 'asc' },
    });

    return appointments;
  }

  async findByPatient(patientId: string, userId: string) {
    const patient = await this.prisma.patient.findUnique({
      where: { id: patientId },
    });

    if (!patient) {
      throw new NotFoundException('Patient not found');
    }

    if (patient.userId !== userId) {
      throw new ForbiddenException('You can only view your own appointments');
    }

    const appointments = await this.prisma.appointment.findMany({
      where: { patientId },
      include: {
        patient: { include: { user: { select: { email: true } } } },
        doctor: { include: { user: { select: { email: true } } } },
        cabinet: true,
      },
      orderBy: { date: 'asc' },
    });

    return appointments;
  }

  async findByDoctor(doctorId: string, userId: string) {
    const doctor = await this.prisma.doctor.findUnique({
      where: { id: doctorId },
    });

    if (!doctor) {
      throw new NotFoundException('Doctor not found');
    }

    if (doctor.userId !== userId) {
      throw new ForbiddenException('You can only view your own appointments');
    }

    const appointments = await this.prisma.appointment.findMany({
      where: { doctorId },
      include: {
        patient: { include: { user: { select: { email: true } } } },
        doctor: { include: { user: { select: { email: true } } } },
        cabinet: true,
      },
      orderBy: { date: 'asc' },
    });

    return appointments;
  }

  async updateStatus(id: string, userId: string, dto: UpdateStatusDto) {
    const appointment = await this.prisma.appointment.findUnique({
      where: { id },
      include: { doctor: true, patient: true },
    });

    if (!appointment) {
      throw new NotFoundException('Appointment not found');
    }

    // Only doctor or patient can update appointment status
    if (appointment.doctor.userId !== userId && appointment.patient.userId !== userId) {
      throw new ForbiddenException('You cannot update this appointment');
    }

    const updatedAppointment = await this.prisma.appointment.update({
      where: { id },
      data: { status: dto.status },
      include: {
        patient: { include: { user: { select: { email: true } } } },
        doctor: { include: { user: { select: { email: true } } } },
        cabinet: true,
      },
    });

    return updatedAppointment;
  }
}
