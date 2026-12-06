import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../config/database/prisma.service';
import { successRes } from '../../core/helper/success-response';
import { CreateLanguageDto } from './dto/create-language.dto';
import { UpdateLanguageDto } from './dto/update-language.dto';

@Injectable()
export class LanguageService {
  constructor(private readonly db: PrismaService) {}

  async create(dto: CreateLanguageDto) {
    const { title, native_title, short_code, is_rtl } = dto;

    await this.checkExists(title, native_title, short_code);

    return successRes(
      await this.db.languages.create({
        data: { title, native_title, short_code, is_rtl },
      }),
      201,
    );
  }

  async getAll() {
    return successRes(
      await this.db.languages.findMany({ orderBy: { id: 'asc' } }),
    );
  }

  async getById(id: number) {
    const language = await this.db.languages.findUnique({ where: { id } });
    if (!language) {
      throw new NotFoundException('Language not found');
    }
    return successRes(language);
  }

  async update(id: number, dto: UpdateLanguageDto) {
    const { title, native_title, short_code, is_rtl } = dto;
    await this.getById(id);

    await this.checkExists(title, native_title, short_code, id);

    return successRes(
      await this.db.languages.update({
        where: { id },
        data: { title, native_title, short_code, is_rtl },
      }),
    );
  }

  async delete(id: number) {
    const language = await this.db.languages.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            partOfSpeeches: true,
            propertyCategories: true,
            pronuncation_categoies: true,
            sourceDictionaries: true,
            targetDictionaries: true,
          },
        },
      },
    });
    if (!language) {
      throw new NotFoundException('Language not found');
    }

    const {
      partOfSpeeches,
      propertyCategories,
      pronuncation_categoies,
      sourceDictionaries,
      targetDictionaries,
    } = language._count;
    if (
      partOfSpeeches ||
      propertyCategories ||
      pronuncation_categoies ||
      sourceDictionaries ||
      targetDictionaries
    ) {
      throw new BadRequestException('Language is being used');
    }

    await this.db.languages.delete({ where: { id } });

    return successRes({ message: 'Language deleted successfully' }, 204);
  }

  private async checkExists(
    title?: string,
    native_title?: string,
    short_code?: string,
    id?: number,
  ) {
    if (title) {
      const exist = await this.db.languages.findFirst({
        where: { title, id: { not: id } },
      });
      if (exist) {
        throw new ConflictException('Language with this title already exists');
      }
    }

    if (native_title) {
      const exist = await this.db.languages.findFirst({
        where: { native_title, id: { not: id } },
      });
      if (exist) {
        throw new ConflictException(
          'Language with this native title already exists',
        );
      }
    }

    if (short_code) {
      const exist = await this.db.languages.findFirst({
        where: { short_code, id: { not: id } },
      });
      if (exist) {
        throw new ConflictException(
          'Language with this short code already exists',
        );
      }
    }
  }
}
