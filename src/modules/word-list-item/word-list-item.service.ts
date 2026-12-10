import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../config/database/prisma.service';
import { successRes } from '../../core/helper/success-response';
import { CreateWordListItemDto } from './dto/create-word-list-item.dto';
import { UpdateWordListItemDto } from './dto/update-word-list-item.dto';

@Injectable()
export class WordListItemService {
  constructor(private readonly db: PrismaService) {}

  private async findOwnList(userId: number, id: number) {
    const wordList = await this.db.word_lists.findFirst({
      where: { id, category: { user_id: userId } },
      include: { category: true },
    });
    if (!wordList) {
      throw new NotFoundException('Word list not found');
    }
    return wordList;
  }

  private async findOwnItem(userId: number, word_list_id: number, word_id: number) {
    const item = await this.db.word_list_items.findFirst({
      where: { word_list_id, word_id, wordList: { category: { user_id: userId } } },
      include: { wordList: true },
    });
    if (!item) {
      throw new NotFoundException('This word is not in the list');
    }
    return item;
  }

  async create(userId: number, dto: CreateWordListItemDto) {
    const { word_list_id, word_id } = dto;

    const wordList = await this.findOwnList(userId, word_list_id);

    const word = await this.db.words.findUnique({ where: { id: word_id } });
    if (!word) {
      throw new NotFoundException('Word not found');
    }
    if (word.dictionary_id !== wordList.category.dictionary_id) {
      throw new BadRequestException(
        "Word does not belong to this list's dictionary",
      );
    }

    const exist = await this.db.word_list_items.findUnique({
      where: { word_list_id_word_id: { word_list_id, word_id } },
    });
    if (exist) {
      throw new ConflictException('This word already exist in this list');
    }

    const last = await this.db.word_list_items.findFirst({
      where: { word_list_id },
      orderBy: { position: 'desc' },
    });
    const position = dto.position ?? (last ? last.position + 1 : 1);

    const [item] = await this.db.$transaction([
      this.db.word_list_items.create({
        data: { word_list_id, word_id, position },
      }),
      this.db.word_lists.update({
        where: { id: word_list_id },
        data: { word_count: { increment: 1 } },
      }),
      this.db.word_list_categories.update({
        where: { id: wordList.category_id },
        data: { word_count: { increment: 1 } },
      }),
    ]);
    return successRes(item, 201);
  }

  async getAll(userId: number, word_list_id?: number, word_id?: number) {
    if (word_list_id) {
      await this.findOwnList(userId, word_list_id);
    }

    const items = await this.db.word_list_items.findMany({
      where: {
        wordList: { category: { user_id: userId } },
        ...(word_list_id ? { word_list_id } : {}),
        ...(word_id ? { word_id } : {}),
      },
      include: {
        word: { include: { partOfSpeech: true } },
        wordList: { select: { id: true, title: true, category_id: true } },
      },
      orderBy: [{ word_list_id: 'asc' }, { position: 'asc' }],
    });
    return successRes(items);
  }

  async update(
    userId: number,
    word_list_id: number,
    word_id: number,
    dto: UpdateWordListItemDto,
  ) {
    await this.findOwnItem(userId, word_list_id, word_id);

    return successRes(
      await this.db.word_list_items.update({
        where: { word_list_id_word_id: { word_list_id, word_id } },
        data: { position: dto.position },
      }),
    );
  }

  async delete(userId: number, word_list_id: number, word_id: number) {
    const item = await this.findOwnItem(userId, word_list_id, word_id);

    await this.db.$transaction([
      this.db.word_list_items.delete({
        where: { word_list_id_word_id: { word_list_id, word_id } },
      }),
      this.db.word_lists.update({
        where: { id: word_list_id },
        data: { word_count: { decrement: 1 } },
      }),
      this.db.word_list_categories.update({
        where: { id: item.wordList.category_id },
        data: { word_count: { decrement: 1 } },
      }),
    ]);

    return successRes({ message: 'Word removed from the list' }, 204);
  }
}
