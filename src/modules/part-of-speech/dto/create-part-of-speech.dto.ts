import { ApiProperty } from '@nestjs/swagger';
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

export class CreatePartOfSpeechDto {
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
    example: 'noun',
    description: 'title of part of speech',
  })
  @MaxLength(64)
  @IsString()
  @IsNotEmpty()
  title!: string;

  @ApiProperty({
    type: String,
    example: 'n.',
    description: 'short title of part of speach',
  })
  @MaxLength(16)
  @IsString()
  @IsNotEmpty()
  short_title!: string;

  @ApiProperty({
    type: String,
    example: 'a word used to identify people, places or things',
    description: 'description of part of speech',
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
