import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class SignInDto {
  @ApiProperty({
    type: String,
    example: 'superadmin',
    description: 'username or email',
  })
  @MaxLength(128)
  @IsString()
  @IsNotEmpty()
  login!: string;

  @ApiProperty({
    type: String,
    example: 'superadminmas',
    description: 'password',
  })
  @MaxLength(128)
  @IsString()
  @IsNotEmpty()
  password!: string;
}
