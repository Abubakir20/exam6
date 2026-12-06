import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength } from 'class-validator';

export class UpdatePermissionDto {
  @ApiProperty({
    type: String,
    example: "language",
    description: "resource of permission",
  })
  @MaxLength(32)
  @IsString()
  @IsOptional()
  resource!: string;

  @ApiProperty({
    type: String,
    example: "create",
    description: "action of permission",
  })
  @MaxLength(32)
  @IsString()
  @IsOptional()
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
