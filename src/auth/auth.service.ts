import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  InternalServerErrorException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async register(dto: {
    email: string;
    password: string;
    role: 'PATIENT' | 'DOCTOR';
    firstName: string;
    lastName: string;
    phone?: string;
    specialty?: string;
  }) {
    // Vérifier si l'email existe déjà
    const existingUser = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (existingUser) {
      throw new ConflictException('Cet email est déjà utilisé');
    }

    if (!process.env.JWT_SECRET) {
      throw new InternalServerErrorException('JWT_SECRET n’est pas configuré');
    }

    // Hasher le mot de passe
    const hashedPassword = await bcrypt.hash(dto.password, 10);

    const { user, token } = await this.prisma.$transaction(async (tx) => {
      const createdUser = await tx.user.create({
        data: {
          email: dto.email,
          password: hashedPassword,
          role: dto.role,
        },
      });

      if (dto.role === 'PATIENT') {
        await tx.patient.create({
          data: {
            firstName: dto.firstName,
            lastName: dto.lastName,
            phone: dto.phone,
            userId: createdUser.id,
          },
        });
      } else if (dto.role === 'DOCTOR') {
        await tx.doctor.create({
          data: {
            firstName: dto.firstName,
            lastName: dto.lastName,
            phone: dto.phone,
            specialty: dto.specialty || 'Généraliste',
            userId: createdUser.id,
          },
        });
      }

      const signedToken = this.jwtService.sign({
        sub: createdUser.id,
        email: createdUser.email,
        role: createdUser.role,
      });

      return { user: createdUser, token: signedToken };
    });

    return { token, role: user.role };
  }

  async login(dto: { email: string; password: string }) {
    // Trouver l'utilisateur
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (!user) {
      throw new UnauthorizedException('Email ou mot de passe incorrect');
    }

    // Vérifier le mot de passe
    const isPasswordValid = await bcrypt.compare(dto.password, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Email ou mot de passe incorrect');
    }

    // Générer le token JWT
    const token = this.jwtService.sign({
      sub: user.id,
      email: user.email,
      role: user.role,
    });

    return { token, role: user.role };
  }
}
