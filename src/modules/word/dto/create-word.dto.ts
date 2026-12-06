import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsString, MaxLength, Min } from 'class-validator';

export class CreateWordDto {
  @ApiProperty({
    type: Number,
    example: 1,
    description: "dictionary's id",
  })
  @Min(1)
  @IsInt()
  @IsNotEmpty()
  dictionary_id!: number;

  @ApiProperty({
    type: Number,
    example: 1,
    description: "part of speech's id",
  })
  @Min(1)
  @IsInt()
  @IsNotEmpty()
  part_of_speech_id!: number;

  @ApiProperty({
    type: String,
    example: 'Apple',
    description: 'value of word',
  })
  @MaxLength(128)
  @IsString()
  @IsNotEmpty()
  value!: string;
}
