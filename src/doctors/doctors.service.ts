import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateDoctorDto, FilterDoctorsDto } from './dto';

@Injectable()
export class DoctorsService {
  constructor(private prisma: PrismaService) {}

  async findAll(filters?: FilterDoctorsDto) {
    const where: any = {};

    if (filters?.city) {
      where.cabinets = {
        some: { city: filters.city },
      };
    }

    if (filters?.governorate) {
      where.cabinets = {
        some: { governorate: filters.governorate },
      };
    }

    if (filters?.specialty) {
      where.specialty = { contains: filters.specialty, mode: 'insensitive' };
    }

    const doctors = await this.prisma.doctor.findMany({
      where,
      include: {
        user: { select: { email: true } },
        cabinets: true,
      },
    });

    return doctors;
  }

  async findById(id: string) {
    const doctor = await this.prisma.doctor.findUnique({
      where: { id },
      include: {
        user: { select: { email: true } },
        cabinets: { include: { schedules: true } },
      },
    });

    if (!doctor) {
      throw new NotFoundException('Doctor not found');
    }

    return doctor;
  }

  async update(id: string, userId: string, dto: UpdateDoctorDto) {
    const doctor = await this.prisma.doctor.findUnique({
      where: { id },
    });

    if (!doctor) {
      throw new NotFoundException('Doctor not found');
    }

    if (doctor.userId !== userId) {
      throw new ForbiddenException('You can only update your own profile');
    }

    const updatedDoctor = await this.prisma.doctor.update({
      where: { id },
      data: dto,
      include: {
        user: { select: { email: true } },
        cabinets: true,
      },
    });

    return updatedDoctor;
  }
}
