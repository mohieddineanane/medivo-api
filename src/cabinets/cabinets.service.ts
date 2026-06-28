import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCabinetDto, UpdateCabinetDto } from './dto';

@Injectable()
export class CabinetsService {
  constructor(private prisma: PrismaService) {}

  async create(doctorId: string, userId: string, dto: CreateCabinetDto) {
    const doctor = await this.prisma.doctor.findUnique({
      where: { id: doctorId },
    });

    if (!doctor) {
      throw new NotFoundException('Doctor not found');
    }

    if (doctor.userId !== userId) {
      throw new ForbiddenException('You can only create cabinets for your profile');
    }

    const cabinet = await this.prisma.cabinet.create({
      data: {
        ...dto,
        doctorId,
      },
      include: { schedules: true },
    });

    return cabinet;
  }

  async findAll(doctorId?: string) {
    const where = doctorId ? { doctorId } : {};

    const cabinets = await this.prisma.cabinet.findMany({
      where,
      include: { schedules: true, doctor: { select: { firstName: true, lastName: true } } },
    });

    return cabinets;
  }

  async findById(id: string) {
    const cabinet = await this.prisma.cabinet.findUnique({
      where: { id },
      include: { schedules: true, doctor: true },
    });

    if (!cabinet) {
      throw new NotFoundException('Cabinet not found');
    }

    return cabinet;
  }

  async update(id: string, userId: string, dto: UpdateCabinetDto) {
    const cabinet = await this.prisma.cabinet.findUnique({
      where: { id },
      include: { doctor: true },
    });

    if (!cabinet) {
      throw new NotFoundException('Cabinet not found');
    }

    if (cabinet.doctor.userId !== userId) {
      throw new ForbiddenException('You can only update your own cabinets');
    }

    const updatedCabinet = await this.prisma.cabinet.update({
      where: { id },
      data: dto,
      include: { schedules: true },
    });

    return updatedCabinet;
  }

  async delete(id: string, userId: string) {
    const cabinet = await this.prisma.cabinet.findUnique({
      where: { id },
      include: { doctor: true },
    });

    if (!cabinet) {
      throw new NotFoundException('Cabinet not found');
    }

    if (cabinet.doctor.userId !== userId) {
      throw new ForbiddenException('You can only delete your own cabinets');
    }

    await this.prisma.cabinet.delete({
      where: { id },
    });

    return { message: 'Cabinet deleted successfully' };
  }
}
