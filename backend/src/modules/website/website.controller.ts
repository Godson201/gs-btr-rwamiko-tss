import {
  CanActivate,
  ExecutionContext,
  Injectable,
  BadRequestException,
  Body,
  Controller,
  Get,
  Header,
  NotFoundException,
  Param,
  Post,
  StreamableFile,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { IsBoolean, IsIn, IsInt, IsOptional, IsString, Matches, Max, MaxLength, Min } from 'class-validator';
import sharp from 'sharp';
import { PrismaService } from '../../database/prisma.service';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import { PermissionAccessService } from '../rbac/permission-access.service';
import { PERMISSIONS_KEY, type RequiredPermissions } from '../../decorators/permissions.decorator';
import { Reflector } from '@nestjs/core';
import { RequirePermissions } from '../../decorators/permissions.decorator';
import { CurrentUser } from '../../decorators/current-user.decorator';
import type { AuthenticatedUser } from '../auth/auth.types';

class MediaDto {
  @Matches(/\S/) @MaxLength(180) alt: string;
  @IsIn(['AI illustration', 'School photograph', 'School graphic', 'Approved external asset']) source: string;
  @Matches(/\S/) @MaxLength(60) category: string;
  @IsString() @MaxLength(500) description: string;
  @IsIn(['yes']) approved: string;
}

class RevisionDto {
  @Matches(
    /^(hero|about|mission|vision|values|statistics|facilities|contact|fees|calendar|admissions|(?:news|gallery|faq|banner)-[1-9]\d?|trade-(?:CSA|SWD|NIT|ELT|ETE|BDC|ACC)(?:-(?:overview|careers|skills|study|business|requirements|facilities|L[345]|gallery[123]))?)$/,
  )
  section: string;
  @Matches(/\S/) @MaxLength(140) title: string;
  @IsString() @MaxLength(6000) body: string;
  @IsString() @MaxLength(140) titleRw: string;
  @IsString() @MaxLength(6000) bodyRw: string;
  @IsIn([
    '',
    '/admissions',
    '/careers',
    '/programmes',
    '/our-story',
    '/student-life',
    '/auth/signup',
    '/track',
    '/#contact',
  ])
  destination: string;
  @IsString() @MaxLength(60) label: string;
  @IsBoolean() visible: boolean;
  @IsInt() @Min(0) @Max(999) position: number;
  @IsOptional() @Matches(/^[a-z0-9]{20,40}$/) mediaId?: string;
}

const mediaSelect = { id: true, alt: true, source: true } as const;

@Injectable()
export class WebsiteGuard implements CanActivate {
  constructor(
    private readonly access: PermissionAccessService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext) {
    const user: AuthenticatedUser = context.switchToHttp().getRequest().user;
    if (!user || user.accountStatus !== 'ACTIVE') return false;
    const required = this.reflector.get<RequiredPermissions>(PERMISSIONS_KEY, context.getHandler());
    if (!required?.permissions.length) return false;
    const permissions = await this.access.resolve(user.id);
    return required.permissions.every((key) =>
      permissions
        .get(key)
        ?.some((grant) => grant.scope === 'SCHOOL' && ['SYSTEM_ADMIN', 'HEAD_TEACHER'].includes(grant.roleCode)),
    );
  }
}

@Controller('website')
export class WebsiteController {
  constructor(private readonly db: PrismaService) {}

  @Get('published')
  @Header('Cache-Control', 'no-store')
  async published() {
    const rows = await this.db.websiteRevision.findMany({
      where: { publishedAt: { not: null } },
      distinct: ['section'],
      orderBy: [{ publishedAt: 'desc' }, { id: 'desc' }],
      select: {
        section: true,
        title: true,
        body: true,
        titleRw: true,
        bodyRw: true,
        position: true,
        destination: true,
        label: true,
        visible: true,
        media: { select: mediaSelect },
      },
    });
    return rows.filter((row) => row.visible).sort((a, b) => a.position - b.position);
  }

  @Get('images/:id')
  @Header('Cache-Control', 'no-store')
  async image(@Param('id') id: string) {
    if (!(await this.published()).some((row) => row.media?.id === id)) throw new NotFoundException();
    return this.readImage(id);
  }

  private async readImage(id: string) {
    const file = await this.db.websiteMedia.findUnique({ where: { id }, select: { data: true } });
    if (!file) throw new NotFoundException();
    return new StreamableFile(Buffer.from(file.data), { type: 'image/webp' });
  }

  @Get('preview/:id')
  @Header('Cache-Control', 'private, no-store')
  @UseGuards(JwtAuthGuard, WebsiteGuard)
  @RequirePermissions('website.content.manage')
  preview(@Param('id') id: string) {
    return this.readImage(id);
  }

  @Get('editor')
  @Header('Cache-Control', 'private, no-store')
  @UseGuards(JwtAuthGuard, WebsiteGuard)
  @RequirePermissions('website.content.manage')
  async editor() {
    const revisions = await this.db.websiteRevision.findMany({ orderBy: { createdAt: 'desc' } });
    const media = await this.db.websiteMedia.findMany({
      select: { ...mediaSelect, category: true, description: true, uploadedBy: true, createdAt: true },
      orderBy: { createdAt: 'desc' },
    });
    return { revisions, media, live: await this.published() };
  }

  @Post('media')
  @UseGuards(JwtAuthGuard, WebsiteGuard)
  @RequirePermissions('website.content.manage')
  @UseInterceptors(
    FileInterceptor('image', { limits: { files: 1, fileSize: 8 * 1024 * 1024, fields: 5, fieldSize: 2048 } }),
  )
  async upload(
    @Body() dto: MediaDto,
    @UploadedFile() file: { buffer: Buffer; mimetype: string },
    @CurrentUser() user: AuthenticatedUser,
  ) {
    if (!file) throw new BadRequestException('Select an image');
    let data: Uint8Array<ArrayBuffer>;
    try {
      const image = sharp(file.buffer, { limitInputPixels: 24000000, failOn: 'warning' });
      const info = await image.metadata();
      if (
        !['jpeg', 'png', 'webp'].includes(info.format) ||
        file.mimetype !== 'image/' + info.format ||
        (info.pages ?? 1) !== 1 ||
        Math.min(info.width, info.height) < 160
      )
        throw new Error();
      data = new Uint8Array(
        await image
          .rotate()
          .resize(1800, 1400, { fit: 'inside', withoutEnlargement: true })
          .webp({ quality: 82 })
          .toBuffer(),
      );
    } catch {
      throw new BadRequestException(
        'Choose a valid JPG, PNG or WebP, at least 160 pixels per side and up to 24 megapixels.',
      );
    }
    return this.db.websiteMedia.create({
      data: {
        data,
        alt: dto.alt,
        source: dto.source,
        category: dto.category,
        description: dto.description,
        uploadedBy: user.id,
      },
      select: mediaSelect,
    });
  }

  @Post('drafts')
  @UseGuards(JwtAuthGuard, WebsiteGuard)
  @RequirePermissions('website.content.manage')
  async draft(@Body() dto: RevisionDto, @CurrentUser() user: AuthenticatedUser) {
    if (!!dto.destination !== !!dto.label.trim())
      throw new BadRequestException('Provide both a link and its label.');
    if (dto.mediaId && !(await this.db.websiteMedia.count({ where: { id: dto.mediaId } })))
      throw new BadRequestException('Unknown image');
    return this.db.websiteRevision.create({ data: { ...dto, createdBy: user.id } });
  }

  @Post('publish/:id')
  @UseGuards(JwtAuthGuard, WebsiteGuard)
  @RequirePermissions('website.content.manage', 'website.content.publish')
  async publish(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    const result = await this.db.websiteRevision.updateMany({
      where: { id, publishedAt: null },
      data: { publishedAt: new Date(), publishedBy: user.id },
    });
    if (!result.count) throw new BadRequestException('Select an unpublished draft.');
    return { id };
  }
}
