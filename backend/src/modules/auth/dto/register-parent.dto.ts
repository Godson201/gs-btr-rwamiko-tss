import { IsDateString, IsEmail, IsNotEmpty, IsOptional, IsString, MinLength, Matches, ValidateIf } from 'class-validator';

export class RegisterParentDto {
  @ValidateIf(o => o.email !== undefined || !o.phone)
  @IsEmail()
  email?: string;

  @IsString()
  @MinLength(8)
  password: string;

  @IsString()
  @IsNotEmpty()
  firstName: string;

  @IsString()
  @IsNotEmpty()
  lastName: string;

  @ValidateIf(o => o.phone !== undefined || !o.email)
  @Matches(/^07[2389]\d{7}$/, { message: "Enter a 10-digit MTN or Airtel number" })
  phone?: string;

  @IsOptional()
  @IsString()
  nickname?: string;

  @IsOptional()
  @IsString()
  jobTitle?: string;

  @IsOptional()
  @IsDateString()
  dateOfBirth?: string;

  @IsOptional()
  @IsString()
  relationship?: string;

  @IsOptional()
  @IsString()
  occupation?: string;

  @IsOptional()
  @IsString()
  residenceLocationId?: string;

  @IsOptional()
  @IsString()
  workplaceLocationId?: string;

}
