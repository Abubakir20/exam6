import {
  BadRequestException,
  ConflictException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../config/database/prisma.service';
import { successRes } from '../../core/helper/success-response';
import { CreateWordListCategoryDto } from './dto/create-word-list-category.dto';
import { UpdateWordListCategoryDto } from './dto/update-word-list-category.dto';

@Injectable()
export class WordListCategoryService {
  constructor(private readonly db: PrismaService) {}

  private async findOwn(userId: number, id: number) {
    const category = await this.db.word_list_categories.findFirst({
      where: { id, user_id: userId },
    });
    if (!category) {
      throw new NotFoundException('Word list category not found');
    }
    return category;
  }

  async create(userId: number, dto: CreateWordListCategoryDto) {
    const { dictionary_id, parent_id, description, position } = dto;
    const title = dto.title.trim();
    if (!title) {
      throw new BadRequestException('Title should not be empty');
    }

    const dictionary = await this.db.dictionaries.findUnique({
      where: { id: dictionary_id },
    });
    if (!dictionary) {
      throw new NotFoundException('Dictionary not found');
    }

    if (parent_id) {
      const parent = await this.findOwn(userId, parent_id);
      if (parent.dictionary_id !== dictionary_id) {
        throw new BadRequestException(
          'Parent category belongs to another dictionary',
        );
      }
    }

    const exist = await this.db.word_list_categories.findFirst({
      where: {
        user_id: userId,
        dictionary_id,
        parent_id: parent_id ?? null,
        title,
      },
    });
    if (exist) {
      throw new ConflictException('Category with this title already exist');
    }

    const newCategory = await this.db.word_list_categories.create({
      data: {
        user_id: userId,
        dictionary_id,
        parent_id,
        title,
        description: description?.trim() || null,
        position,
      },
    });
    return successRes(newCategory, 201);
  }

  async getAll(userId: number, dictionary_id?: number) {
    const categories = await this.db.word_list_categories.findMany({
      where: { user_id: userId, ...(dictionary_id ? { dictionary_id } : {}) },
      include: {
        wordLists: { orderBy: [{ position: 'asc' }, { id: 'asc' }] },
      },
      orderBy: [{ position: 'asc' }, { id: 'asc' }],
    });
    return successRes(categories);
  }

  async getById(userId: number, id: number) {
    await this.findOwn(userId, id);
    const category = await this.db.word_list_categories.findUnique({
      where: { id },
      include: {
        dictionary: true,
        children: { orderBy: [{ position: 'asc' }, { id: 'asc' }] },
        wordLists: { orderBy: [{ position: 'asc' }, { id: 'asc' }] },
      },
    });
    return successRes(category!);
  }

  async update(userId: number, id: number, dto: UpdateWordListCategoryDto) {
    const { parent_id, position } = dto;
    const title = dto.title?.trim();
    if (title === '') {
      throw new BadRequestException('Title should not be empty');
    }

    const category = await this.findOwn(userId, id);

    if (parent_id) {
      if (parent_id === id) {
        throw new BadRequestException('Category can not be its own parent');
      }
      const parent = await this.findOwn(userId, parent_id);
      if (parent.dictionary_id !== category.dictionary_id) {
        throw new BadRequestException(
          'Parent category belongs to another dictionary',
        );
      }
      let current = parent.parent_id;
      while (current) {
        if (current === id) {
          throw new BadRequestException(
            'Category can not be moved inside its own child',
          );
        }
        const next = await this.db.word_list_categories.findUnique({
          where: { id: current },
        });
        current = next?.parent_id ?? null;
      }
    }

    if (title || parent_id !== undefined) {
      const exist = await this.db.word_list_categories.findFirst({
        where: {
          user_id: userId,
          dictionary_id: category.dictionary_id,
          parent_id: parent_id === undefined ? category.parent_id : parent_id,
          title: title ?? category.title,
          id: { not: id },
        },
      });
      if (exist) {
        throw new ConflictException('Category with this title already exist');
      }
    }

    return successRes(
      await this.db.word_list_categories.update({
        where: { id },
        data: {
          title,
          parent_id,
          position,
          description:
            dto.description === undefined
              ? undefined
              : dto.description?.trim() || null,
        },
      }),
    );
  }

  async delete(userId: number, id: number) {
    await this.findOwn(userId, id);

    await this.db.word_list_categories.delete({ where: { id } });

    return successRes({ message: 'Word list category deleted successfully' }, 204);
  }
}
