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

export class CreatePropertyCategoryDto {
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
    example: 'number',
    description: 'title of property category',
  })
  @MaxLength(64)
  @IsString()
  @IsNotEmpty()
  title!: string;

  @ApiProperty({
    type: String,
    example: 'grammatical number: singular or plural',
    description: 'description of property category',
  })
  @IsString()
  @IsNotEmpty()
  description!: string;

  @ApiProperty({
    type: Boolean,
    example: true,
    description: 'only one property of this category can be selected',
  })
  @IsBoolean()
  @IsOptional()
  is_mutually_exclusive?: boolean;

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
