import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../config/database/prisma.service';
import { successRes } from '../../core/helper/success-response';
import { CreatePartOfSpeechDto } from './dto/create-part-of-speech.dto';
import { UpdatePartOfSpeechDto } from './dto/update-part-of-speech.dto';

@Injectable()
export class PartOfSpeechService {
  constructor(private readonly db: PrismaService) {}

  async create(dto: CreatePartOfSpeechDto) {
    const { language_id, title, short_title, description, position } = dto;

    const language = await this.db.languages.findUnique({
      where: { id: language_id },
    });
    if (!language) {
      throw new NotFoundException('Language not found');
    }

    const exist = await this.db.part_of_speech.findFirst({
      where: { language_id, title },
    });
    if (exist) {
      throw new ConflictException(
        'Part of speech with this title already exists in this language',
      );
    }

    return successRes(
      await this.db.part_of_speech.create({
        data: { language_id, title, short_title, description, position },
      }),
      201,
    );
  }

  async getAll(language_id?: number) {
    return successRes(
      await this.db.part_of_speech.findMany({
        where: language_id ? { language_id } : {},
        orderBy: [{ language_id: 'asc' }, { position: 'asc' }],
      }),
    );
  }

  async getById(id: number) {
    const partOfSpeech = await this.db.part_of_speech.findUnique({
      where: { id },
      include: { languages: true },
    });
    if (!partOfSpeech) {
      throw new NotFoundException('Part of speech not found');
    }
    return successRes(partOfSpeech);
  }

  async update(id: number, dto: UpdatePartOfSpeechDto) {
    const { language_id, title, short_title, description, position } = dto;

    const partOfSpeech = await this.db.part_of_speech.findUnique({
      where: { id },
    });
    if (!partOfSpeech) {
      throw new NotFoundException('Part of speech not found');
    }

    if (language_id) {
      const language = await this.db.languages.findUnique({
        where: { id: language_id },
      });
      if (!language) {
        throw new NotFoundException('Language not found');
      }

      if (language_id !== partOfSpeech.language_id) {
        const words = await this.db.words.count({
          where: { part_of_speech_id: id },
        });
        if (words) {
          throw new BadRequestException(
            'Language cannot be changed while part of speech has words',
          );
        }
      }
    }

    if (title || language_id) {
      const exist = await this.db.part_of_speech.findFirst({
        where: {
          language_id: language_id ?? partOfSpeech.language_id,
          title: title ?? partOfSpeech.title,
          id: { not: id },
        },
      });
      if (exist) {
        throw new ConflictException(
          'Part of speech with this title already exists in this language',
        );
      }
    }

    return successRes(
      await this.db.part_of_speech.update({
        where: { id },
        data: { language_id, title, short_title, description, position },
      }),
    );
  }

  async delete(id: number) {
    await this.getById(id);

    const words = await this.db.words.count({
      where: { part_of_speech_id: id },
    });
    if (words) {
      throw new BadRequestException('Part of speech is being used');
    }

    await this.db.part_of_speech.delete({ where: { id } });

    return successRes({ message: 'Part of speech deleted successfully' }, 204);
  }
}
