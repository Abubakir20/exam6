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

export class CreateDictionaryDto {
  @ApiProperty({
    type: String,
    example: 'English - Uzbek',
    description: 'title of dictionary',
  })
  @MaxLength(128)
  @IsString()
  @IsNotEmpty()
  title!: string;

  @ApiProperty({
    type: String,
    example: 'English to Uzbek dictionary',
    description: 'description of dictionary',
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({
    type: Number,
    example: 1,
    description: "source language's id",
  })
  @Min(1)
  @IsInt()
  @IsNotEmpty()
  source_language_id!: number;

  @ApiProperty({
    type: Number,
    example: 2,
    description: "target language's id",
  })
  @Min(1)
  @IsInt()
  @IsNotEmpty()
  target_language_id!: number;

  @ApiProperty({
    type: Boolean,
    example: true,
    description: 'is dictionary active or not',
  })
  @IsBoolean()
  @IsOptional()
  is_active?: boolean;
}
