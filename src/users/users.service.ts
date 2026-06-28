import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateProfileDto } from './dto';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findById(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: { patient: true, doctor: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, ...userWithoutPassword } = user as any;
    return userWithoutPassword;
  }

  async findByEmail(email: string) {
    const user = await this.prisma.user.findUnique({
      where: { email },
      include: { patient: true, doctor: true },
    });

    return user;
  }

  async updateProfile(id: string, dto: UpdateProfileDto) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: { patient: true, doctor: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.role === 'PATIENT' && user.patient) {
      await this.prisma.patient.update({
        where: { id: user.patient.id },
        data: {
          firstName: dto.firstName ?? user.patient.firstName,
          lastName: dto.lastName ?? user.patient.lastName,
          phone: dto.phone ?? user.patient.phone,
        },
      });
    } else if (user.role === 'DOCTOR' && user.doctor) {
      await this.prisma.doctor.update({
        where: { id: user.doctor.id },
        data: {
          firstName: dto.firstName ?? user.doctor.firstName,
          lastName: dto.lastName ?? user.doctor.lastName,
          phone: dto.phone ?? user.doctor.phone,
        },
      });
    }

    const updatedUser = await this.prisma.user.findUnique({
      where: { id },
      include: { patient: true, doctor: true },
    });

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, ...userWithoutPassword } = updatedUser as any;
    return userWithoutPassword;
  }
}
