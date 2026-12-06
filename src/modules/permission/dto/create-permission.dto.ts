import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreatePermissionDto {
  @ApiProperty({
    type: String,
    example: "language",
    description: "resource of permission",
  })
  @MaxLength(32)
  @IsString()
  @IsNotEmpty()
  resource!: string;

  @ApiProperty({
    type: String,
    example: "create",
    description: "action of permission",
  })
  @MaxLength(32)
  @IsString()
  @IsNotEmpty()
  action!: string;

  @ApiProperty({
    type: String,
    example: "this is permission to create",
    description: "description of permission",
  })
  @IsString()
  @IsOptional()
  description!: string;
}
