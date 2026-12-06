import {
  BadRequestException,
  ConflictException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../config/database/prisma.service';
import { successRes } from '../../core/helper/success-response';
import { CreateExampleDto } from './dto/create-example.dto';
import { UpdateExampleDto } from './dto/update-example.dto';

@Injectable()
export class ExampleService {
  constructor(private readonly db: PrismaService) {}

  async create(dto: CreateExampleDto) {
    const { meaning_id } = dto;
    const value = dto.value.trim();
    const usage = dto.usage.trim();
    if (!value || !usage) {
      throw new BadRequestException('Value and usage should not be empty');
    }

    const meaning = await this.db.meanings.findUnique({
      where: { id: meaning_id },
    });
    if (!meaning) {
      throw new NotFoundException('Meaning not found');
    }

    const exist = await this.db.examples.findFirst({
      where: { meaning_id, value },
    });
    if (exist) {
      throw new ConflictException('This example already exist for this meaning');
    }

    const newExample = await this.db.examples.create({
      data: { meaning_id, value, usage },
    });
    return successRes(newExample, 201);
  }

  async getAll(meaning_id?: number) {
    const examples = await this.db.examples.findMany({
      where: meaning_id ? { meaning_id } : {},
      orderBy: { id: 'asc' },
    });
    return successRes(examples);
  }

  async getById(id: number) {
    const example = await this.db.examples.findUnique({
      where: { id },
      include: { meaning: true },
    });
    if (!example) {
      throw new NotFoundException('Example not found');
    }
    return successRes(example);
  }

  async update(id: number, dto: UpdateExampleDto) {
    const { meaning_id } = dto;
    const value = dto.value?.trim();
    const usage = dto.usage?.trim();

    if (value === '' || usage === '') {
      throw new BadRequestException('Value and usage should not be empty');
    }

    const example = await this.db.examples.findUnique({ where: { id } });
    if (!example) {
      throw new NotFoundException('Example not found');
    }

    if (meaning_id) {
      const meaning = await this.db.meanings.findUnique({
        where: { id: meaning_id },
      });
      if (!meaning) {
        throw new NotFoundException('Meaning not found');
      }
    }

    if (value || meaning_id) {
      const exist = await this.db.examples.findFirst({
        where: {
          meaning_id: meaning_id ?? example.meaning_id,
          value: value ?? example.value,
          id: { not: id },
        },
      });
      if (exist) {
        throw new ConflictException('This example already exists for this meaning');
      }
    }

    return successRes(
      await this.db.examples.update({
        where: { id },
        data: { meaning_id, value, usage },
      }),
    );
  }

  async delete(id: number) {
    const example = await this.getById(id);

    await this.db.examples.delete({ where: { id } });

    return successRes({ message: 'Example deleted successfully' }, 204);
  }
}
