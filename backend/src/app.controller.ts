import { download } from './utils/stored-upload';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { CurrentUser } from './decorators/current-user.decorator';
import type { AuthenticatedUser } from './modules/auth/auth.types';
import { Controller, Get, Header, NotFoundException, Param, ServiceUnavailableException, UseGuards } from '@nestjs/common';
import { PrismaService } from './database/prisma.service';

@Controller()
export class AppController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  getApiInfo() {
    return {
      name: 'G.S BTR RWAMIKO TSS API',
      status: 'running',
      version: '1.0',
      ...(process.env.NODE_ENV !== 'production' && { documentation: '/api/docs' }),
      health: '/api/health',
    };
  }

  @Get('avatars/:filename')
  @UseGuards(JwtAuthGuard)
  @Header('Cache-Control', 'private, no-store')
  async avatar(@Param('filename') filename: string, @CurrentUser() user: AuthenticatedUser) {
    const owner = await this.prisma.user.findUnique({ where: { id: user.id }, select: { avatar: true } });
    if (owner?.avatar !== '/uploads/avatars/' + filename) throw new NotFoundException();
    return download(this.prisma, 'avatars', filename);
  }

  @Get('health')
  async getHealth() {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return { status: 'ok', api: 'up', database: 'connected' };
    } catch {
      throw new ServiceUnavailableException('Database unavailable');
    }
  }
}
