import { Controller, Get, Patch, Body, UseGuards, Request } from '@nestjs/common';
import { PatientsService } from './patients.service';
import { UpdatePatientDto } from './dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';

@Controller('patients')
export class PatientsController {
  constructor(private patientsService: PatientsService) {}

  @Get('me')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('PATIENT')
  async getMe(@Request() req) {
    return this.patientsService.findByUserId(req.user.userId);
  }

  @Patch('me')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('PATIENT')
  async updateMe(@Request() req, @Body() dto: UpdatePatientDto) {
    const patient = await this.patientsService.findByUserId(req.user.userId);
    return this.patientsService.update(patient.id, req.user.userId, dto);
  }
}
