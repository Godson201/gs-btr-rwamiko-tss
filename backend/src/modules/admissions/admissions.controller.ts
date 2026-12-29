import { ExecutionContext, Injectable, BadRequestException, Body, Controller, Get, Header, Patch, Post, Query, Param, UploadedFiles, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { AdmissionStatus, Role } from '@prisma/client';
import { CurrentUser } from '../../decorators/current-user.decorator';
import { Roles } from '../../decorators/roles.decorator';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import { RolesGuard } from '../../guards/roles.guard';
import { AuthenticatedUser } from '../auth/auth.types';
import { AdmissionsService } from './admissions.service';
import { CreateAdmissionDto } from './dto/create-admission.dto';
import { UpdateAdmissionStatusDto } from './dto/update-admission-status.dto';

import { IncomingFile, download } from '../../utils/stored-upload';
import { PrismaService } from '../../database/prisma.service';
import { Throttle } from '@nestjs/throttler';

@Injectable()
class OptionalAdmissionSession extends JwtAuthGuard {
  canActivate(context: ExecutionContext) {
    if (!context.switchToHttp().getRequest().headers.authorization) return true;
    return super.canActivate(context);
  }
}

@Controller('admissions')
export class AdmissionsController {
  constructor(private readonly prisma: PrismaService, private readonly admissionsService: AdmissionsService) {}

  @Get('media/:filename')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @Header('Cache-Control', 'private, no-store')
  media(@Param('filename') filename: string) {
    return download(this.prisma, 'admissions', filename);
  }

  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @Post()
  @UseGuards(OptionalAdmissionSession)
  @UseInterceptors(FileFieldsInterceptor([
    { name: 'resultDocument', maxCount: 1 },
    { name: 'profilePicture', maxCount: 1 },
  ], {
    limits: { files: 2, fields: 25, fieldSize: 8192, fileSize: 10 * 1024 * 1024 },
    fileFilter: (_req, file, callback) => {
      const valid = file.fieldname === 'resultDocument'
        ? file.mimetype === 'application/pdf'
        : file.fieldname === 'profilePicture' && ['image/jpeg', 'image/jpg'].includes(file.mimetype);
      callback(valid ? null : new BadRequestException(file.fieldname === 'profilePicture' ? 'The profile picture must be a JPG image' : 'The result slip or report card must be a PDF file'), valid);
    },
  }))
  create(@CurrentUser() user: AuthenticatedUser | undefined, @Body() dto: CreateAdmissionDto, @UploadedFiles() files?: { resultDocument?: IncomingFile[]; profilePicture?: IncomingFile[] }) {
    const resultDocument = files?.resultDocument?.[0];
    const profilePicture = files?.profilePicture?.[0];
    if (!resultDocument) throw new BadRequestException('A PDF report card or result slip is required');
    if (!profilePicture) throw new BadRequestException('A JPG student profile picture is required');
    return this.admissionsService.create(dto, resultDocument, profilePicture, user?.portalAccess.includes(Role.PARENT) ? user.id : undefined);
  }

  @Get('mine')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.PARENT)
  mine(@CurrentUser() user: AuthenticatedUser) {
    return this.prisma.admissionApplication.findMany({ where: { submittedById: user.id },
      select: { applicationNo: true, status: true, preferredProgramme: true }, orderBy: { createdAt: 'desc' } });
  }

  @Post('track')
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  trackForm(@Body('applicationNo') number: string, @Body('email') email: string) {
    if (typeof number !== 'string' || typeof email !== 'string') throw new BadRequestException();
    return this.track(number.trim(),email.trim());
  }

  @Throttle({ default: { limit: 15, ttl: 60000 } })
  @Get('track')
  track(@Query('applicationNo') applicationNo?: string, @Query('email') email?: string) {
    if (!applicationNo || !email) throw new BadRequestException('Application number and guardian email are required');
    return this.admissionsService.track(applicationNo, email);
  }

  @Get('admin')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  findAll(@Query('status') status?: AdmissionStatus) { return this.admissionsService.findAll(status); }

  @Patch('admin/:id/status')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  updateStatus(@Param('id') id: string, @Body() dto: UpdateAdmissionStatusDto, @CurrentUser() user: AuthenticatedUser) {
    return this.admissionsService.updateStatus(id, dto, user.id);
  }
}
