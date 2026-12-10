import { ApiProperty } from '@nestjs/swagger';
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateWordListCategoryDto {
  @ApiProperty({
    type: Number,
    example: 1,
    description: "dictionary's id",
  })
  @Min(1)
  @IsInt()
  @IsNotEmpty()
  dictionary_id!: number;

  @ApiProperty({
    type: Number,
    example: null,
    required: false,
    description: "parent categoy's id",
  })
  @Min(1)
  @IsInt()
  @IsOptional()
  parent_id?: number;

  @ApiProperty({
    type: String,
    example: 'IELTS',
    description: 'category title',
  })
  @MaxLength(128)
  @IsString()
  @IsNotEmpty()
  title!: string;

  @ApiProperty({
    type: String,
    example: 'Words for IELTS preparation',
    required: false,
    description: 'category description',
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({
    type: Number,
    example: 1,
    required: false,
    description: 'order of the category',
  })
  @Min(1)
  @IsInt()
  @IsOptional()
  position?: number;
}
