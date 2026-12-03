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

    @IsString()
    @IsOptional()
    description!: string;
}