import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../config/database/prisma.service';
import { successRes } from '../../core/helper/success-response';
import { CreateWordListDto } from './dto/create-word-list.dto';
import { UpdateWordListDto } from './dto/update-word-list.dto';

@Injectable()
export class WordListService {
  constructor(private readonly db: PrismaService) {}

  private async findOwnCategory(userId: number, id: number) {
    const category = await this.db.word_list_categories.findFirst({
      where: { id, user_id: userId },
    });
    if (!category) {
      throw new NotFoundException('Word list category not found');
    }
    return category;
  }

  private async findOwn(userId: number, id: number) {
    const wordList = await this.db.word_lists.findFirst({
      where: { id, category: { user_id: userId } },
      include: { category: true },
    });
    if (!wordList) {
      throw new NotFoundException('Word list not found');
    }
    return wordList;
  }

  async create(userId: number, dto: CreateWordListDto) {
    const { category_id, description, position } = dto;
    const title = dto.title.trim();
    if (!title) {
      throw new BadRequestException('Title should not be empty');
    }

    await this.findOwnCategory(userId, category_id);

    const exist = await this.db.word_lists.findFirst({
      where: { category_id, title },
    });
    if (exist) {
      throw new ConflictException('List with this title already exists in this category');
    }

    const [newList] = await this.db.$transaction([
      this.db.word_lists.create({
        data: {
          category_id,
          title,
          description: description?.trim() || null,
          position,
        },
      }),
      this.db.word_list_categories.update({
        where: { id: category_id },
        data: { list_count: { increment: 1 } },
      }),
    ]);
    return successRes(newList, 201);
  }

  async getAll(userId: number, category_id?: number, word_id?: number) {
    const lists = await this.db.word_lists.findMany({
      where: {
        category: { user_id: userId },
        ...(category_id ? { category_id } : {}),
      },
      include: {
        category: { select: { id: true, title: true, dictionary_id: true } },
        items: word_id
          ? { where: { word_id }, select: { word_id: true } }
          : false,
      },
      orderBy: [{ position: 'asc' }, { id: 'asc' }],
    });

    if (!word_id) {
      return successRes(lists);
    }

    return successRes(
      lists.map(({ items, ...list }) => ({
        ...list,
        has_word: items.length > 0,
      })),
    );
  }

  async getById(userId: number, id: number) {
    await this.findOwn(userId, id);
    const wordList = await this.db.word_lists.findUnique({
      where: { id },
      include: {
        category: true,
        items: {
          orderBy: [{ position: 'asc' }, { word_id: 'asc' }],
          include: {
            word: {
              include: {
                partOfSpeech: true,
                meanings: { orderBy: { position: 'asc' } },
                pronunciations: { include: { category: true } },
              },
            },
          },
        },
      },
    });
    return successRes(wordList!);
  }

  async update(userId: number, id: number, dto: UpdateWordListDto) {
    const { category_id, position } = dto;
    const title = dto.title?.trim();
    if (title === '') {
      throw new BadRequestException('Title should not be empty');
    }

    const wordList = await this.findOwn(userId, id);

    const moving = !!category_id && category_id !== wordList.category_id;
    if (moving) {
      const target = await this.findOwnCategory(userId, category_id);
      if (target.dictionary_id !== wordList.category.dictionary_id) {
        throw new BadRequestException(
          'List can only be moved to a category of the same dictionary',
        );
      }
    }

    if (title || moving) {
      const exist = await this.db.word_lists.findFirst({
        where: {
          category_id: category_id ?? wordList.category_id,
          title: title ?? wordList.title,
          id: { not: id },
        },
      });
      if (exist) {
        throw new ConflictException('List with this title already exists in this category');
      }
    }

    const updated = await this.db.$transaction(async (tx) => {
      if (moving) {
        await tx.word_list_categories.update({
          where: { id: wordList.category_id },
          data: {
            list_count: { decrement: 1 },
            word_count: { decrement: wordList.word_count },
          },
        });
        await tx.word_list_categories.update({
          where: { id: category_id },
          data: {
            list_count: { increment: 1 },
            word_count: { increment: wordList.word_count },
          },
        });
      }
      return tx.word_lists.update({
        where: { id },
        data: {
          category_id,
          title,
          position,
          description:
            dto.description === undefined
              ? undefined
              : dto.description?.trim() || null,
        },
      });
    });

    return successRes(updated);
  }

  async delete(userId: number, id: number) {
    const wordList = await this.findOwn(userId, id);

    await this.db.$transaction([
      this.db.word_lists.delete({ where: { id } }),
      this.db.word_list_categories.update({
        where: { id: wordList.category_id },
        data: {
          list_count: { decrement: 1 },
          word_count: { decrement: wordList.word_count },
        },
      }),
    ]);

    return successRes({ message: 'Word list deleted successfully' }, 204);
  }
}
