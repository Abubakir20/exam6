import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsPhoneNumber,
  IsString,
  IsStrongPassword,
  MaxLength,
} from 'class-validator';
import { Gender } from '../../../core/enum';

export class CreateUserDto {
  @ApiProperty({
    type: String,
    example: 'johndoe',
    description: 'username',
  })
  @MaxLength(64)
  @IsString()
  @IsNotEmpty()
  username!: string;

  @ApiProperty({
    type: String,
    example: 'John',
    description: 'first name',
  })
  @MaxLength(32)
  @IsString()
  @IsNotEmpty()
  first_name!: string;

  @ApiProperty({
    type: String,
    example: 'Doe',
    description: 'last name',
  })
  @MaxLength(32)
  @IsString()
  @IsNotEmpty()
  last_name!: string;

  @ApiProperty({
    type: String,
    example: '+998901234567',
    description: 'phone number',
  })
  @IsPhoneNumber('UZ')
  @IsNotEmpty()
  phone!: string;

  @ApiProperty({
    type: String,
    example: 'johndoe@gmail.com',
    description: 'email',
  })
  @IsEmail()
  @IsNotEmpty()
  email!: string;

  @ApiProperty({
    enum: Gender,
    example: Gender.MALE,
    description: 'gender',
  })
  @IsEnum(Gender)
  @IsNotEmpty()
  gender!: Gender;

  @ApiProperty({
    type: String,
    example: 'User123!',
    description: 'password',
  })
  @MaxLength(128)
  @IsStrongPassword()
  @IsNotEmpty()
  password!: string;

  @ApiProperty({
    type: String,
    example: '20.08.2005',
    description: 'birth date',
  })
  @IsString()
  @IsNotEmpty()
  birth_date!: string;
}
