import { ApiProperty } from '@nestjs/swagger';
import {
  ArrayUnique,
  IsArray,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { CefrLevel } from '../../../core/enum';

export class CreateMeaningDto {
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
    type: String,
    example: 'olma',
    description: 'short value of meaning',
  })
  @MaxLength(128)
  @IsString()
  @IsOptional()
  short_value?: string;

  @ApiProperty({
    type: String,
    example: 'olma daraxtining mevasi',
    description: 'value of meaning',
  })
  @IsString()
  @IsNotEmpty()
  value!: string;

  @ApiProperty({
    type: String,
    example: 'mostly used in daily speech',
    description: 'notes abaout meaning',
  })
  @IsString()
  @IsOptional()
  notes?: string;

  @ApiProperty({
    enum: CefrLevel,
    example: CefrLevel.A1,
    description: 'cefr level of meaning',
  })
  @IsEnum(CefrLevel)
  @IsOptional()
  cefr_level?: CefrLevel;

  @ApiProperty({
    type: Number,
    example: 1,
    description: 'position in list',
  })
  @Min(1)
  @IsInt()
  @IsOptional()
  position?: number;

  @ApiProperty({
    type: [Number],
    example: [1, 2],
    description: 'properties of meaning',
    required: false,
  })
  @ArrayUnique()
  @IsInt({ each: true })
  @IsArray()
  @IsOptional()
  property_ids?: number[];
}
