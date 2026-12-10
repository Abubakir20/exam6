import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, Min } from 'class-validator';

export class UpdateWordListItemDto {
  @ApiProperty({
    type: Number,
    example: 2,
    description: 'new position of the word in list',
  })
  @Min(1)
  @IsInt()
  @IsNotEmpty()
  position!: number;
}
