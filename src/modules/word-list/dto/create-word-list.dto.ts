import { ApiProperty } from '@nestjs/swagger';
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateWordListDto {
  @ApiProperty({
    type: Number,
    example: 1,
    description: "word list category's id",
  })
  @Min(1)
  @IsInt()
  @IsNotEmpty()
  category_id!: number;

  @ApiProperty({
    type: String,
    example: 'Unit 1 - Travel',
    description: 'list title',
  })
  @MaxLength(128)
  @IsString()
  @IsNotEmpty()
  title!: string;

  @ApiProperty({
    type: String,
    example: 'Words from the first unit',
    required: false,
    description: 'list descripton',
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({
    type: Number,
    example: 1,
    required: false,
    description: 'order of the list inside category',
  })
  @Min(1)
  @IsInt()
  @IsOptional()
  position?: number;
}
