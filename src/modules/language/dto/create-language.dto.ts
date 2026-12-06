import { ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class CreateLanguageDto {
  @ApiProperty({
    type: String,
    example: 'English',
    description: 'title of language',
  })
  @MaxLength(64)
  @IsString()
  @IsNotEmpty()
  title!: string;

  @ApiProperty({
    type: String,
    example: 'English',
    description: 'native title of language',
  })
  @MaxLength(64)
  @IsString()
  @IsNotEmpty()
  native_title!: string;

  @ApiProperty({
    type: String,
    example: 'en',
    description: 'short code of language',
  })
  @MaxLength(8)
  @IsString()
  @IsNotEmpty()
  short_code!: string;

  @ApiProperty({
    type: Boolean,
    example: false,
    description: 'is language written right to left',
  })
  @IsBoolean()
  @IsOptional()
  is_rtl?: boolean;
}
