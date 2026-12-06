import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../config/database/prisma.service';
import { successRes } from '../../core/helper/success-response';
import { CreatePronunciationDto } from './dto/create-pronunciation.dto';
import { UpdatePronunciationDto } from './dto/update-pronunciation.dto';

@Injectable()
export class PronunciationService {
  constructor(private readonly db: PrismaService) {}

  async create(dto: CreatePronunciationDto) {
    const { word_id, category_id, audio } = dto;
    const value = dto.value.trim();
    if (!value) {
      throw new BadRequestException('Pronunciation value should not be empty');
    }

    await this.checkRelations(word_id, category_id);
    await this.checkExists(word_id, category_id, value);

    const pronunciation = await this.db.pronunciations.create({
      data: { word_id, category_id, value, audio },
    });
    return successRes(pronunciation, 201);
  }

  async getAll(word_id?: number, category_id?: number) {
    return successRes(
      await this.db.pronunciations.findMany({
        where: {
          ...(word_id ? { word_id } : {}),
          ...(category_id ? { category_id } : {}),
        },
        orderBy: { id: 'asc' },
      }),
    );
  }

  async getById(id: number) {
    const pronunciation = await this.db.pronunciations.findUnique({
      where: { id },
      include: { word: true, category: true },
    });
    if (!pronunciation) {
      throw new NotFoundException('Pronunciation not found');
    }
    return successRes(pronunciation);
  }

  async update(id: number, dto: UpdatePronunciationDto) {
    const { word_id, category_id, audio } = dto;
    const value = dto.value?.trim();
    if (value === '') {
      throw new BadRequestException('Pronunciation value should not be empty');
    }

    const pronunciation = await this.db.pronunciations.findUnique({
      where: { id },
    });
    if (!pronunciation) {
      throw new NotFoundException('Pronunciation not found');
    }

    const wordId = word_id ?? pronunciation.word_id;
    const categoryId = category_id ?? pronunciation.category_id;

    if (word_id || category_id) {
      await this.checkRelations(wordId, categoryId);
    }

    if (value || word_id || category_id) {
      await this.checkExists(
        wordId,
        categoryId,
        value ?? pronunciation.value,
        id,
      );
    }

    return successRes(
      await this.db.pronunciations.update({
        where: { id },
        data: { word_id, category_id, value, audio },
      }),
    );
  }

  async delete(id: number) {
    await this.getById(id);

    await this.db.pronunciations.delete({ where: { id } });

    return successRes({ message: 'Pronunciation deleted succesfully' }, 204);
  }

  private async checkRelations(wordId: number, categoryId: number) {
    const word = await this.db.words.findUnique({
      where: { id: wordId },
      include: { dictionary: true },
    });
    if (!word) {
      throw new NotFoundException('Word not found');
    }

    const category = await this.db.pronuncation_categoies.findUnique({
      where: { id: categoryId },
    });
    if (!category) {
      throw new NotFoundException('Pronunciation category not found');
    }

    const sourceLanguage = word.dictionary.source_language_id;
    if (category.language_id !== word.dictionary.source_language_id) {
      throw new BadRequestException(
        "Pronunciation category must belong to the word's language",
      );
    }
  }

  private async checkExists(
    word_id: number,
    category_id: number,
    value: string,
    id?: number,
  ) {
    const exist = await this.db.pronunciations.findFirst({
      where: { word_id, category_id, value, id: { not: id } },
    });
    if (exist) {
      throw new ConflictException(
        'This pronunciation already exists for this word in this category',
      );
    }
  }
}
