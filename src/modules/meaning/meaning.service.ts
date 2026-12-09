import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../config/database/prisma.service';
import { successRes } from '../../core/helper/success-response';
import { CefrLevel } from '../../core/enum';
import { CreateMeaningDto } from './dto/create-meaning.dto';
import { UpdateMeaningDto } from './dto/update-meaning.dto';

@Injectable()
export class MeaningService {
  constructor(private readonly db: PrismaService) {}

  async create(dto: CreateMeaningDto) {
    const { word_id, short_value, notes, cefr_level, position, property_ids } =
      dto;
    const value = dto.value.trim().replace(/\s+/g, " ");
    const normalized_value = this.normalize(value);
    if (!normalized_value) {
      throw new BadRequestException('Meaning value should not be empty');
    }

    const wordData = await this.checkWord(word_id);
    await this.checkExists(word_id, normalized_value);
    if (property_ids?.length) {
      await this.checkProperties(property_ids);
    }

    return successRes(
      await this.db.meanings.create({
        data: {
          word_id,
          short_value,
          value,
          normalized_value,
          notes,
          cefr_level,
          position,
          meaningProperties: property_ids?.length
            ? {
                create: property_ids.map((property_id) => ({ property_id })),
              }
            : undefined,
        },
        include: this.propertiesInclude,
      }),
      201,
    );
  }

  async getAll(word_id?: number, cefr_level?: CefrLevel) {
    return successRes(
      await this.db.meanings.findMany({
        where: {
          ...(word_id ? { word_id } : {}),
          ...(cefr_level ? { cefr_level } : {}),
        },
        orderBy: [{ word_id: 'asc' }, { position: 'asc' }],
      }),
    );
  }

  async getById(id: number) {
    const meaning = await this.db.meanings.findUnique({
      where: { id },
      include: { word: true, ...this.propertiesInclude },
    });
    if (!meaning) {
      throw new NotFoundException('Meaning not found');
    }
    return successRes(meaning);
  }

  async update(id: number, dto: UpdateMeaningDto) {
    const { word_id, short_value, notes, cefr_level, position, property_ids } =
      dto;

    const meaning = await this.db.meanings.findUnique({ where: { id } });
    if (!meaning) {
      throw new NotFoundException('Meaning not found');
    }

    let value: string | undefined;
    let normalized_value: string | undefined;
    if (dto.value !== undefined) {
      value = dto.value.trim().replace(/\s+/g, " ");
      normalized_value = this.normalize(value);
      if (!normalized_value) {
        throw new BadRequestException('Meaning value should not be empty');
      }
    }

    if (word_id) {
      await this.checkWord(word_id);
    }

    if (normalized_value || word_id) {
      await this.checkExists(
        word_id ?? meaning.word_id,
        normalized_value ?? meaning.normalized_value ?? '',
        id,
      );
    }

    if (property_ids?.length) {
      await this.checkProperties(property_ids);
    }

    return successRes(
      await this.db.meanings.update({
        where: { id },
        data: {
          word_id,
          short_value,
          value,
          normalized_value,
          notes,
          cefr_level,
          position,
          meaningProperties: property_ids
            ? {
                deleteMany: {},
                create: property_ids.map((property_id) => ({ property_id })),
              }
            : undefined,
        },
        include: this.propertiesInclude,
      }),
    );
  }

  async delete(id: number) {
    await this.getById(id);

    const examples = await this.db.examples.count({ where: { meaning_id: id } });
    if (examples) {
      throw new BadRequestException('Meaning is being used');
    }

    await this.db.meanings.delete({ where: { id } });

    return successRes({ message: 'Meaning deleted successfully' }, 204);
  }

  private readonly propertiesInclude = {
    meaningProperties: {
      include: { property: { include: { category: true } } },
    },
  };

  private normalize(value: string) {
    return value.trim().replace(/\s+/g, ' ').toLowerCase();
  }

  private async checkWord(word_id: number) {
    const word = await this.db.words.findUnique({ where: { id: word_id } });
    if (!word) {
      throw new NotFoundException('Word not found');
    }
  }

  private async checkExists(
    word_id: number,
    normalized_value: string,
    id?: number,
  ) {
    const exist = await this.db.meanings.findFirst({
      where: { word_id, normalized_value, id: { not: id } },
    });
    if (exist) {
      throw new ConflictException(
        'Meaning with this value already exists for this word',
      );
    }
  }

  private async checkProperties(ids: number[]) {
    const properties = await this.db.properties.findMany({
      where: { id: { in: ids } },
      include: { category: true },
    });
    if (properties.length !== ids.length) {
      throw new NotFoundException('Some of properties not found');
    }

    const used = new Set<number>();
    for (const property of properties) {
      if (!property.category.is_mutually_exclusive) continue;
      if (used.has(property.category_id)) {
        throw new BadRequestException(
          `Only one property can be choosen from "${property.category.title}" category`,
        );
      }
      used.add(property.category_id);
    }
  }
}
