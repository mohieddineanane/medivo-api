import { IsString, IsDateString, IsOptional, IsIn, IsUUID } from 'class-validator';

export class CreateAppointmentDto {
  @IsDateString()
  date: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsUUID()
  doctorId: string;

  @IsUUID()
  cabinetId: string;
}

export class UpdateStatusDto {
  @IsIn(['PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED'])
  status: 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED';
}
