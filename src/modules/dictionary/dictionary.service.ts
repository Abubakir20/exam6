import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../config/database/prisma.service';
import { successRes } from '../../core/helper/success-response';
import { CreateDictionaryDto } from './dto/create-dictionary.dto';
import { UpdateDictionaryDto } from './dto/update-dictionary.dto';

@Injectable()
export class DictionaryService {
  constructor(private readonly db: PrismaService) {}

  async create(dto: CreateDictionaryDto) {
    const {
      title,
      description,
      source_language_id,
      target_language_id,
      is_active,
    } = dto;

    await this.checkLanguages(source_language_id, target_language_id);
    await this.checkExists(title, source_language_id, target_language_id);

    return successRes(
      await this.db.dictionaries.create({
        data: {
          title,
          description,
          source_language_id,
          target_language_id,
          is_active,
        },
      }),
      201,
    );
  }

  async getAll(source_language_id?: number, target_language_id?: number) {
    return successRes(
      await this.db.dictionaries.findMany({
        where: {
          ...(source_language_id ? { source_language_id } : {}),
          ...(target_language_id ? { target_language_id } : {}),
        },
        orderBy: { id: 'asc' },
      }),
    );
  }

  async getById(id: number) {
    const dictionary = await this.db.dictionaries.findUnique({
      where: { id },
      include: { sourceLanguage: true, targetLanguage: true },
    });
    if (!dictionary) {
      throw new NotFoundException('Dictionary not found');
    }
    return successRes(dictionary);
  }

  async update(id: number, dto: UpdateDictionaryDto) {
    const {
      title,
      description,
      source_language_id,
      target_language_id,
      is_active,
    } = dto;

    const dictionary = await this.db.dictionaries.findUnique({
      where: { id },
    });
    if (!dictionary) {
      throw new NotFoundException('Dictionary not found');
    }

    const oldTitle = dictionary.title;
    const sourceId = source_language_id ?? dictionary.source_language_id;
    const targetId = target_language_id ?? dictionary.target_language_id;

    if (source_language_id || target_language_id) {
      await this.checkLanguages(sourceId, targetId);
    }

    if (
      sourceId !== dictionary.source_language_id &&
      dictionary.word_count > 0
    ) {
      throw new BadRequestException(
        'Source language cannot be changed while dictionary has words',
      );
    }

    if (title || source_language_id || target_language_id) {
      await this.checkExists(title ?? dictionary.title, sourceId, targetId, id);
    }

    return successRes(
      await this.db.dictionaries.update({
        where: { id },
        data: {
          title,
          description,
          source_language_id,
          target_language_id,
          is_active,
        },
      }),
    );
  }

  async delete(id: number) {
    const dictionary = await this.db.dictionaries.findUnique({
      where: { id },
      include: { _count: { select: { words: true } } },
    });
    if (!dictionary) {
      throw new NotFoundException('Dictionary not found');
    }
    if (dictionary._count.words) {
      throw new BadRequestException('Dictionary is being used');
    }

    await this.db.dictionaries.delete({ where: { id } });

    return successRes({ message: 'Dictionary deleted successfully' }, 204);
  }

  private async checkLanguages(sourceId: number, targetId: number) {
    if (sourceId === targetId) {
      throw new BadRequestException(
        'Source and target language must be different',
      );
    }

    const source = await this.db.languages.findUnique({
      where: { id: sourceId },
    });
    if (!source) {
      throw new NotFoundException('Source language not found');
    }

    const target = await this.db.languages.findUnique({
      where: { id: targetId },
    });
    if (!target) {
      throw new NotFoundException('Target language not found');
    }
  }

  private async checkExists(
    title: string,
    source_language_id: number,
    target_language_id: number,
    id?: number,
  ) {
    const exist = await this.db.dictionaries.findFirst({
      where: { title, source_language_id, target_language_id, id: { not: id } },
    });
    if (exist) {
      throw new ConflictException(
        'Dictionary with this title already exists for these languages',
      );
    }
  }
}
