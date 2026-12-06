import { ApiProperty } from '@nestjs/swagger';
import {IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateRoleDto {
    @ApiProperty({
        type: String,
        example: 'Student',
        description: "role's title"
    })
    @IsString()
    @IsNotEmpty()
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