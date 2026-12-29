import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { AccountStatus, ParentStatus } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service';

const APPROVAL_INCLUDE = {
  user: {
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      phone: true,
      createdAt: true,
      residenceLocation: true,
      workplaceLocation: true,
    },
  },
  requestedStudent: {
    select: {
      id: true,
      admissionNo: true,
      parentId: true,
      user: { select: { firstName: true, lastName: true } },
    },
  },
} as const;

@Injectable()
export class ParentsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.parent.findMany({
      include: {
        user: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
      orderBy: { user: { firstName: 'asc' } },
    });
  }

  findApprovals(status: ParentStatus) {
    return this.prisma.parent.findMany({
      where: { status },
      include: APPROVAL_INCLUDE,
      orderBy: { createdAt: 'desc' },
    });
  }

  async approve(parentId: string, approvedById: string) {
    const parent = await this.prisma.parent.findUnique({ where: { id: parentId } });
    if (!parent) {
      throw new NotFoundException('Parent not found');
    }

    let studentLinkWarning: string | null = null;

    return this.prisma.$transaction(async (tx) => {
      if (parent.requestedStudentId) {
        const student = await tx.student.findUnique({ where: { id: parent.requestedStudentId } });
        if (student && !student.parentId) {
          await tx.student.updateMany({
            where: { id: student.id, parentId: null },
            data: { parentId: parent.id },
          });
        } else if (student?.parentId && student.parentId !== parent.id) {
          studentLinkWarning =
            'The requested student is already linked to a different parent — resolve this manually from the student edit page.';
        }
      }

      const updated = await tx.parent.update({
        where: { id: parentId },
        data: { status: ParentStatus.APPROVED, approvedAt: new Date(), approvedById },
        include: APPROVAL_INCLUDE,
      });

      await tx.user.update({
        where: { id: updated.userId },
        data: { accountStatus: AccountStatus.ACTIVE },
      });

      return { parent: updated, studentLinkWarning };
    });
  }

  async reject(parentId: string) {
    const parent = await this.prisma.parent.findUnique({ where: { id: parentId } });
    if (!parent) {
      throw new NotFoundException('Parent not found');
    }

    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.parent.update({
        where: { id: parentId },
        data: { status: ParentStatus.REJECTED },
        include: APPROVAL_INCLUDE,
      });

      await tx.user.update({
        where: { id: updated.userId },
        data: { accountStatus: AccountStatus.REJECTED },
      });

      return updated;
    });
  }

  async requestLink(userId: string, input: { studentName: string; admissionNo: string }) {
    const parent = await this.prisma.parent.findUnique({ where: { userId } });
    if (!parent || parent.status === 'REJECTED') throw new ForbiddenException();
    const admissionNo = input.admissionNo.trim();
    const studentName = input.studentName.trim();
    return this.prisma.parentLinkRequest.upsert({
      where: { parentId_admissionNo: { parentId: parent.id, admissionNo } },
      create: { parentId: parent.id, admissionNo, studentName },
      update: {},
      select: { id: true, status: true },
    });
  }

  requests(userId?: string) {
    return this.prisma.parentLinkRequest.findMany({
      where: userId ? { parent: { userId } } : { status: 'PENDING' },
      select: {
        id: true,
        studentName: true,
        admissionNo: true,
        status: true,
        parent: !userId && {
          select: {
            status: true,
            user: { select: { firstName: true, lastName: true, phone: true, email: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async review(id: string, decision: string, reviewer: string) {
    if (!['approve', 'reject'].includes(decision)) throw new BadRequestException();
    return this.prisma.$transaction(async (tx) => {
      const request = await tx.parentLinkRequest.findUnique({ where: { id }, include: { parent: true } });
      if (!request || request.status !== 'PENDING') throw new NotFoundException();
      if (decision === 'approve') {
        if (request.parent.status !== 'APPROVED')
          throw new BadRequestException('Approve the verified parent first.');
        const result = await tx.student.updateMany({
          where: { admissionNo: request.admissionNo, parentId: null },
          data: { parentId: request.parentId },
        });
        if (!result.count) throw new BadRequestException('No unlinked student with that admission number.');
      }
      const result = await tx.parentLinkRequest.updateMany({
        where: { id, status: 'PENDING' },
        data: {
          status: decision === 'approve' ? 'APPROVED' : 'REJECTED',
          reviewedAt: new Date(),
          reviewedBy: reviewer,
        },
      });
      if (!result.count) throw new BadRequestException('Already reviewed');
      return { id };
    });
  }

  async findMyChildren(userId: string) {
    const parent = await this.prisma.parent.findUnique({ where: { userId } });
    if (!parent) {
      throw new NotFoundException('Parent profile not found');
    }

    if (parent.status !== 'APPROVED') throw new ForbiddenException();
    return this.prisma.student.findMany({
      where: { parentId: parent.id },
      select: {
        id: true,
        admissionNo: true,
        academicYear: true,
        user: { select: { firstName: true, lastName: true } },
        class: { select: { id: true, name: true, level: true, section: true } },
      },
    });
  }
}
