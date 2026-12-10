import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsOptional, Min } from 'class-validator';

export class CreateWordListItemDto {
  @ApiProperty({
    type: Number,
    example: 1,
    description: "word list's id",
  })
  @Min(1)
  @IsInt()
  @IsNotEmpty()
  word_list_id!: number;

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
    required: false,
    description: 'order of the word in list, by default goes to the end',
  })
  @Min(1)
  @IsInt()
  @IsOptional()
  position?: number;
}
