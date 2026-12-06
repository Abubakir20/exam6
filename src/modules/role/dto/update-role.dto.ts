import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class UpdateRoleDto {
    @ApiProperty({
        type: String,
        example: 'Student',
        description: "role's title"
    })
    @IsString()
    @IsOptional()
    title!: string;

    @ApiProperty({
        type: String,
        example: "Student's role",
        description: "Student's role "
    })
    @IsString()
    @IsOptional()
    description!: string;
}