import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../config/database/prisma.service';
import { successRes } from '../../core/helper/success-response';
import { CreateWordDto } from './dto/create-word.dto';
import { UpdateWordDto } from './dto/update-word.dto';

@Injectable()
export class WordService {
  constructor(private readonly db: PrismaService) {}

  async create(dto: CreateWordDto) {
    const { dictionary_id, part_of_speech_id } = dto;
    const value = dto.value.trim().replace(/\s+/g, " ");
    const normalized_value = this.normalize(value);
    if (!normalized_value) {
      throw new BadRequestException('Word value should not be empty');
    }

    await this.checkRelations(dictionary_id, part_of_speech_id);
    await this.checkExists(dictionary_id, part_of_speech_id, normalized_value);

    const [word] = await this.db.$transaction([
      this.db.words.create({
        data: { dictionary_id, part_of_speech_id, value, normalized_value },
      }),
      this.db.dictionaries.update({
        where: { id: dictionary_id },
        data: { word_count: { increment: 1 } },
      }),
    ]);

    return successRes(word, 201);
  }

  async getAll(
    dictionary_id?: number,
    part_of_speech_id?: number,
    search?: string,
  ) {
    const normalized = search ? this.normalize(search) : '';

    return successRes(
      await this.db.words.findMany({
        where: {
          ...(dictionary_id ? { dictionary_id } : {}),
          ...(part_of_speech_id ? { part_of_speech_id } : {}),
          ...(normalized
            ? { normalized_value: { startsWith: normalized } }
            : {}),
        },
        include: {
          partOfSpeech: true,
          meanings: { orderBy: { position: 'asc' } },
          pronunciations: {
            take: 1,
            orderBy: { category: { position: 'asc' } },
          },
        },
        orderBy: { normalized_value: 'asc' },
      }),
    );
  }

  async getDetails(id: number) {
    const word = await this.db.words.findUnique({
      where: { id },
      include: {
        dictionary: {
          include: { sourceLanguage: true, targetLanguage: true },
        },
        partOfSpeech: true,
        pronunciations: {
          include: { category: true },
          orderBy: { category: { position: 'asc' } },
        },
        meanings: {
          orderBy: { position: 'asc' },
          include: {
            examples: { orderBy: { id: 'asc' } },
            meaningProperties: {
              include: { property: { include: { category: true } } },
            },
          },
        },
      },
    });
    if (!word) {
      throw new NotFoundException('Word not found');
    }
    return successRes(word);
  }

  async getById(id: number) {
    const word = await this.db.words.findUnique({
      where: { id },
      include: { dictionary: true, partOfSpeech: true },
    });
    if (!word) {
      throw new NotFoundException('Word not fount');
    }
    return successRes(word);
  }

  async update(id: number, dto: UpdateWordDto) {
    const { dictionary_id, part_of_speech_id } = dto;

    const word = await this.db.words.findUnique({ where: { id } });
    if (!word) {
      throw new NotFoundException('Word not found');
    }

    let value: string | undefined;
    let normalized_value: string | undefined;
    if (dto.value !== undefined) {
      value = dto.value.trim().replace(/\s+/g, " ");
      normalized_value = this.normalize(value);
      if (!normalized_value) {
        throw new BadRequestException('Word value should not be empty');
      }
    }

    const dictionaryId = dictionary_id ?? word.dictionary_id;
    const partOfSpeechId = part_of_speech_id ?? word.part_of_speech_id;

    if (dictionary_id || part_of_speech_id) {
      await this.checkRelations(dictionaryId, partOfSpeechId);
    }

    if (normalized_value || dictionary_id || part_of_speech_id) {
      await this.checkExists(
        dictionaryId,
        partOfSpeechId,
        normalized_value ?? word.normalized_value,
        id,
      );
    }

    const updateWord = this.db.words.update({
      where: { id },
      data: { dictionary_id, part_of_speech_id, value, normalized_value },
    });

    if (dictionaryId === word.dictionary_id) {
      return successRes(await updateWord);
    }

    const [updated] = await this.db.$transaction([
      updateWord,
      this.db.dictionaries.update({
        where: { id: word.dictionary_id },
        data: { word_count: { decrement: 1 } },
      }),
      this.db.dictionaries.update({
        where: { id: dictionaryId },
        data: { word_count: { increment: 1 } },
      }),
    ]);

    return successRes(updated);
  }

  async delete(id: number) {
    const word = await this.db.words.findUnique({
      where: { id },
      include: {
        _count: { select: { meanings: true, pronunciations: true } },
        wordListItems: { include: { wordList: true } },
      },
    });
    if (!word) {
      throw new NotFoundException('Word not found');
    }
    if (word._count.meanings || word._count.pronunciations) {
      throw new BadRequestException('Word is being used');
    }

    await this.db.$transaction([
      ...word.wordListItems.flatMap(({ wordList }) => [
        this.db.word_lists.update({
          where: { id: wordList.id },
          data: { word_count: { decrement: 1 } },
        }),
        this.db.word_list_categories.update({
          where: { id: wordList.category_id },
          data: { word_count: { decrement: 1 } },
        }),
      ]),
      this.db.words.delete({ where: { id } }),
      this.db.dictionaries.update({
        where: { id: word.dictionary_id },
        data: { word_count: { decrement: 1 } },
      }),
    ]);

    return successRes({ message: 'Word deleted successfully' }, 204);
  }

  private normalize(value: string) {
    return value.trim().replace(/\s+/g, ' ').toLowerCase();
  }

  private async checkRelations(dictionaryId: number, partOfSpeechId: number) {
    const dictionary = await this.db.dictionaries.findUnique({
      where: { id: dictionaryId },
    });
    if (!dictionary) {
      throw new NotFoundException('Dictionary not found');
    }

    const partOfSpeech = await this.db.part_of_speech.findUnique({
      where: { id: partOfSpeechId },
    });
    if (!partOfSpeech) {
      throw new NotFoundException('Part of speech not found');
    }

    if (partOfSpeech.language_id !== dictionary.source_language_id) {
      throw new BadRequestException(
        "Part of speech must belong to the dictionary's source language",
      );
    }
  }

  private async checkExists(
    dictionary_id: number,
    part_of_speech_id: number,
    normalized_value: string,
    id?: number,
  ) {
    const exist = await this.db.words.findFirst({
      where: {
        dictionary_id,
        part_of_speech_id,
        normalized_value,
        id: { not: id },
      },
    });
    if (exist) {
      throw new ConflictException(
        'Word with this value and part of speech already exists in this dictionary',
      );
    }
  }
}
