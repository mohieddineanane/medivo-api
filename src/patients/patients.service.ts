import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdatePatientDto } from './dto';

@Injectable()
export class PatientsService {
  constructor(private prisma: PrismaService) {}

  async findById(id: string) {
    const patient = await this.prisma.patient.findUnique({
      where: { id },
      include: {
        user: { select: { email: true } },
        appointments: { include: { doctor: true, cabinet: true } },
      },
    });

    if (!patient) {
      throw new NotFoundException('Patient not found');
    }

    return patient;
  }

  async findByUserId(userId: string) {
    const patient = await this.prisma.patient.findUnique({
      where: { userId },
      include: {
        user: { select: { email: true } },
        appointments: { include: { doctor: true, cabinet: true } },
      },
    });

    if (!patient) {
      throw new NotFoundException('Patient not found');
    }

    return patient;
  }

  async update(id: string, userId: string, dto: UpdatePatientDto) {
    const patient = await this.prisma.patient.findUnique({
      where: { id },
    });

    if (!patient) {
      throw new NotFoundException('Patient not found');
    }

    if (patient.userId !== userId) {
      throw new ForbiddenException('You can only update your own profile');
    }

    const birthDate = dto.birthDate ? new Date(dto.birthDate) : undefined;

    const updatedPatient = await this.prisma.patient.update({
      where: { id },
      data: {
        firstName: dto.firstName ?? patient.firstName,
        lastName: dto.lastName ?? patient.lastName,
        phone: dto.phone ?? patient.phone,
        birthDate: birthDate ?? patient.birthDate,
      },
      include: {
        user: { select: { email: true } },
        appointments: { include: { doctor: true, cabinet: true } },
      },
    });

    return updatedPatient;
  }
}
