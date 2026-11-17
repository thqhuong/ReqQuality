import { Transform, Type } from 'class-transformer';
import { IsDateString, IsEmail, IsEnum, IsInt, IsOptional, IsString, Length, Matches, Max, MaxLength, Min, ValidateIf } from 'class-validator';
import { ProjectRole, ProjectStatus } from '@prisma/client';

export class ProjectListDto {
  @IsOptional() @Type(() => Number) @IsInt() @Min(1)
  page = 1;

  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(100)
  pageSize = 25;

  @IsOptional() @IsString() @MaxLength(200)
  search?: string;
}

export class CreateProjectDto {
  @Transform(({ value }) => typeof value === 'string' ? value.trim().toUpperCase() : value)
  @IsString() @Matches(/^[A-Z][A-Z0-9]{1,9}$/)
  key!: string;

  @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
  @IsString() @Length(2, 120)
  name!: string;

  @IsOptional() @IsString() @MaxLength(5000)
  description?: string;

  @IsOptional() @IsDateString()
  startDate?: string;

  @IsOptional() @IsDateString()
  targetDate?: string;
}

export class UpdateProjectDto {
  @ValidateIf((_, value) => value !== undefined) @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
  @IsString() @Length(2, 120)
  name?: string;

  @IsOptional() @IsString() @MaxLength(5000)
  description?: string;

  @ValidateIf((_, value) => value !== undefined) @IsEnum(ProjectStatus)
  status?: ProjectStatus;

  @IsOptional() @IsDateString()
  startDate?: string | null;

  @IsOptional() @IsDateString()
  targetDate?: string | null;
}

export class AddMemberDto {
  @Transform(({ value }) => typeof value === 'string' ? value.trim().toLowerCase() : value)
  @IsEmail() @MaxLength(254)
  email!: string;

  @IsEnum(ProjectRole)
  role!: ProjectRole;
}

export class UpdateMemberDto {
  @IsEnum(ProjectRole)
  role!: ProjectRole;
}
