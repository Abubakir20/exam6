import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsString, MaxLength, Min } from 'class-validator';

export class CreateExampleDto {
  @ApiProperty({
    type: Number,
    example: 1,
    description: "meaning's id",
  })
  @Min(1)
  @IsInt()
  @IsNotEmpty()
  meaning_id!: number;

  @ApiProperty({
    type: String,
    example: 'I eat an apple every day.',
    description: 'example sentance',
  })
  @IsString()
  @IsNotEmpty()
  value!: string;

  @ApiProperty({
    type: String,
    example: 'daily speech',
    description: 'where this example is used',
  })
  @MaxLength(128)
  @IsString()
  @IsNotEmpty()
  usage!: string;
}
