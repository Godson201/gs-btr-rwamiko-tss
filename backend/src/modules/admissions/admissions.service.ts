import { IncomingFile, prepareUpload } from '../../utils/stored-upload';
import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { AdmissionStatus } from '@prisma/client';
import { randomBytes } from 'crypto';
import { PrismaService } from '../../database/prisma.service';
import { CreateAdmissionDto } from './dto/create-admission.dto';
import { UpdateAdmissionStatusDto } from './dto/update-admission-status.dto';

@Injectable()
export class AdmissionsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateAdmissionDto, resultDocument: IncomingFile, profilePicture: IncomingFile, submittedById?: string) {
    const applicationNo = `ADM-${new Date().getFullYear()}-${randomBytes(12).toString('hex').toUpperCase()}`;
    if (dto.submissionKey) {
      const previous = await this.prisma.admissionApplication.findUnique({ where: { submissionKey: dto.submissionKey } });
      if (previous) {
        if (previous.submittedById !== (submittedById ?? null) || previous.guardianEmail !== dto.guardianEmail.toLowerCase()) {
          throw new ConflictException('Application already submitted');
        }
        return { applicationNo: previous.applicationNo, status: previous.status, submittedAt: previous.createdAt };
      }
    }
    const report = prepareUpload('admissions', resultDocument);
    const photo = prepareUpload('admissions', profilePicture);
    const [, application] = await this.prisma.$transaction([
      this.prisma.storedUpload.createMany({ data: [report, photo] }),
      this.prisma.admissionApplication.create({
        data: {
          ...dto, submittedById,
          studentDateOfBirth: new Date(dto.studentDateOfBirth),
          guardianEmail: dto.guardianEmail.toLowerCase(),
          applicationNo,
          resultDocumentUrl: report.key,
          resultDocumentName: resultDocument.originalname,
          profilePictureUrl: photo.key,
          profilePictureName: profilePicture.originalname,
        },
      }),
    ]).catch(error => {
      if (error?.code === 'P2002') throw new ConflictException('Application already submitted. Check your application status.');
      throw error;
    });
    return { applicationNo: application.applicationNo, status: application.status, submittedAt: application.createdAt };
  }

  track(applicationNo: string, email: string) {
    return this.prisma.admissionApplication.findFirst({
      where: { applicationNo: applicationNo.toUpperCase(), guardianEmail: email.toLowerCase() },
      select: { status: true },
    });
  }

  findAll(status?: AdmissionStatus) {
    return this.prisma.admissionApplication.findMany({ where: status ? { status } : undefined, orderBy: { createdAt: 'desc' } });
  }

  async updateStatus(id: string, dto: UpdateAdmissionStatusDto, reviewedById: string) {
    const existing = await this.prisma.admissionApplication.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Admission application not found');
    return this.prisma.admissionApplication.update({ where: { id }, data: { ...dto, reviewedById, reviewedAt: new Date() } });
  }
}
