import { ApiProperty } from '@nestjs/swagger';
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

export class CreatePronunciationDto {
  @ApiProperty({
    type: Number,
    example: 1,
    description: "word's id",
  })
  @Min(1)
  @IsInt()
  @IsNotEmpty()
  word_id!: number;

  @ApiProperty({
    type: Number,
    example: 1,
    description: "pronunciation category's id",
  })
  @Min(1)
  @IsInt()
  @IsNotEmpty()
  category_id!: number;

  @ApiProperty({
    type: String,
    example: '/ˈæp.əl/',
    description: 'transcription of word',
  })
  @MaxLength(128)
  @IsString()
  @IsNotEmpty()
  value!: string;

  @ApiProperty({
    type: String,
    example: 'https://example.com/audio/apple-uk.mp3',
    description: 'link to the audio fiel',
  })
  @MaxLength(256)
  @IsString()
  @IsOptional()
  audio?: string;
}
