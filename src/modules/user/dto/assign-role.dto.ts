import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNotEmpty } from 'class-validator';

export class AssignRoleDto {
  @ApiProperty({
    type: Number,
    example: 1,
    description: "role's id",
  })
  @IsInt()
  @IsNotEmpty()
  roleId!: number;
}
