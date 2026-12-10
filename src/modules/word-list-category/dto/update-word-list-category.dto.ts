import { OmitType, PartialType } from '@nestjs/swagger';
import { CreateWordListCategoryDto } from './create-word-list-category.dto';

export class UpdateWordListCategoryDto extends PartialType(
  OmitType(CreateWordListCategoryDto, ['dictionary_id'] as const),
) {}
