import { ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

export class CreatePronunciationCategoryDto {
  @ApiProperty({
    type: Number,
    example: 1,
    description: "language's id",
  })
  @Min(1)
  @IsInt()
  @IsNotEmpty()
  language_id!: number;

  @ApiProperty({
    type: String,
    example: 'British',
    description: 'title of pronounciation category',
  })
  @MaxLength(128)
  @IsString()
  @IsNotEmpty()
  title!: string;

  @ApiProperty({
    type: String,
    example: 'UK english pronunciation',
    description: 'description of pronunciation category',
  })
  @IsString()
  @IsNotEmpty()
  description!: string;

  @ApiProperty({
    type: Number,
    example: 1,
    description: 'position in list',
  })
  @Min(1)
  @IsInt()
  @IsOptional()
  position?: number;
}
