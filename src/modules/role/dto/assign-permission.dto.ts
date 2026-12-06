import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNotEmpty } from 'class-validator';

export class AssignPermissionDto {
    @ApiProperty({
        type: Number,
        example: 1,
        description: "permission's id"
    })
    @IsInt()
    @IsNotEmpty()
    permissionId!: number;
}
