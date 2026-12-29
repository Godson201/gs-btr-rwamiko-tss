import { Matches, MaxLength } from 'class-validator';
import { Body, Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { ParentStatus, Role } from '@prisma/client';
import { CurrentUser } from '../../decorators/current-user.decorator';
import { Roles } from '../../decorators/roles.decorator';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import { RolesGuard } from '../../guards/roles.guard';
import { AuthenticatedUser } from '../auth/auth.types';
import { ParentsService } from './parents.service';

class LinkRequestDto {
  @Matches(/\S/) @MaxLength(80) admissionNo: string;
  @Matches(/\S/) @MaxLength(160) studentName: string;
}

@Controller('parents')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ParentsController {
  constructor(private readonly parentsService: ParentsService) {}

  @Get()
  @Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.TEACHER)
  findAll() {
    return this.parentsService.findAll();
  }

  @Post('me/requests')
  @Roles(Role.PARENT)
  request(@CurrentUser() user: AuthenticatedUser, @Body() body: LinkRequestDto) {
    return this.parentsService.requestLink(user.id, body);
  }

  @Get('me/requests')
  @Roles(Role.PARENT)
  mine(@CurrentUser() user: AuthenticatedUser) {
    return this.parentsService.requests(user.id);
  }

  @Get('requests')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  pending() {
    return this.parentsService.requests();
  }

  @Post('requests/:id/:decision')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  decide(@Param('id') id: string, @Param('decision') decision: string, @CurrentUser() user: AuthenticatedUser) {
    return this.parentsService.review(id, decision, user.id);
  }

  @Get('me/children')
  @Roles(Role.PARENT)
  findMyChildren(@CurrentUser() user: AuthenticatedUser) {
    return this.parentsService.findMyChildren(user.id);
  }

  @Get('approvals')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  findApprovals(@Query('status') status?: ParentStatus) {
    return this.parentsService.findApprovals(status ?? ParentStatus.PENDING);
  }

  @Post('approvals/:id/approve')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  approve(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.parentsService.approve(id, user.id);
  }

  @Post('approvals/:id/reject')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  reject(@Param('id') id: string) {
    return this.parentsService.reject(id);
  }
}
