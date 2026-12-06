import { ApiProperty } from '@nestjs/swagger';
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

export class CreatePropertyDto {
  @ApiProperty({
    type: Number,
    example: 1,
    description: "property category's id",
  })
  @Min(1)
  @IsInt()
  @IsNotEmpty()
  category_id!: number;

  @ApiProperty({
    type: String,
    example: 'plural',
    description: 'value of property',
  })
  @MaxLength(64)
  @IsString()
  @IsNotEmpty()
  value!: string;

  @ApiProperty({
    type: String,
    example: 'more than one',
    description: 'description of property',
  })
  @IsString()
  @IsOptional()
  description?: string;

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
