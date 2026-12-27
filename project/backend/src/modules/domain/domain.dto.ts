import { Type } from "class-transformer";
import {
  IsArray,
  IsDateString,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  IsIn,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
  ValidateIf,
  ArrayMinSize,
  ArrayMaxSize,
} from "class-validator";
import { OmitType, PartialType } from "@nestjs/swagger";
import {
  RequirementType,
  RequirementPriority,
  TestPriority,
  TestCaseStatus,
  ExecutionStatus,
  DefectSeverity,
  DefectPriority,
  DefectSource,
  DefectStatus,
} from "@prisma/client";
export class ListDto {
  @ValidateIf((_object, value) => value !== undefined)
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;
  @ValidateIf((_object, value) => value !== undefined)
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  pageSize?: number;
  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @MaxLength(200)
  search?: string;
  @ValidateIf((_object, value) => value !== undefined)
  @IsUUID()
  testCaseId?: string;
  @ValidateIf((_object, value) => value !== undefined)
  @IsUUID()
  testPlanId?: string;
  @ValidateIf((_object, value) => value !== undefined)
  @IsUUID()
  assigneeId?: string;
  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @MaxLength(50)
  status?: string;
  @ValidateIf((_object, value) => value !== undefined)
  @IsEnum(RequirementType)
  type?: RequirementType;
  @ValidateIf((_object, value) => value !== undefined)
  @IsEnum(TestPriority)
  priority?: TestPriority;
  @ValidateIf((_object, value) => value !== undefined)
  @IsEnum(DefectSeverity)
  severity?: DefectSeverity;
  @ValidateIf((_object, value) => value !== undefined)
  @IsEnum(DefectSource)
  source?: DefectSource;
  @ValidateIf((_object, value) => value !== undefined)
  @IsIn(["true", "false"])
  needsReview?: string;
}
export class RevisionDto {
  @IsInt() @Min(1) expectedRevision: number;
}
export class CreateRequirementDto {
  @IsString() @Matches(/\S/) @MaxLength(250) title: string;
  @IsString() @Matches(/\S/) @MaxLength(20000) description: string;
  @IsEnum(RequirementType) type: RequirementType;
  @ValidateIf((_object, value) => value !== undefined)
  @IsEnum(RequirementPriority)
  priority?: RequirementPriority;
  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @MaxLength(10000)
  acceptanceCriteria?: string;
  @ValidateIf((_object, value) => value !== undefined)
  @IsInt()
  @Min(0)
  @Max(1000)
  storyPoints?: number;
  @ValidateIf((_object, value) => value !== undefined)
  @IsUUID()
  assignedToId?: string;
}
export class UpdateRequirementDto extends PartialType(
  OmitType(CreateRequirementDto, ["assignedToId"] as const),
  { skipNullProperties: false },
) {
  @ValidateIf((_object, value) => value !== undefined && value !== null)
  @IsUUID()
  assignedToId?: string | null;
  @IsInt() @Min(1) expectedRevision: number;
  @IsString() @Matches(/\S/) @MaxLength(2000) changeReason: string;
}
export class CreatePlanDto {
  @IsString() @Matches(/\S/) @MaxLength(250) title: string;
  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @MaxLength(10000)
  description?: string;
  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @MaxLength(5000)
  objectives?: string;
  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @MaxLength(5000)
  scope?: string;
  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @MaxLength(5000)
  entryCriteria?: string;
  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @MaxLength(5000)
  exitCriteria?: string;
  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @MaxLength(500)
  environment?: string;
  @ValidateIf((_object, value) => value !== undefined)
  @IsDateString()
  startDate?: string;
  @ValidateIf((_object, value) => value !== undefined)
  @IsDateString()
  endDate?: string;
  @ValidateIf((_object, value) => value !== undefined)
  @IsArray()
  @ArrayMaxSize(100)
  @IsUUID("all", { each: true })
  testCaseIds?: string[];
}
export class UpdatePlanDto extends PartialType(CreatePlanDto, {
  skipNullProperties: false,
}) {
  @IsInt() @Min(1) expectedRevision: number;
}
export class StepDto {
  @IsString() @Matches(/\S/) @MaxLength(2000) action: string;
  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @MaxLength(2000)
  expectedResult?: string;
}
export class CreateCaseDto {
  @IsString() @Matches(/\S/) @MaxLength(250) title: string;
  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @MaxLength(5000)
  preconditions?: string;
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(100)
  @ValidateNested({ each: true })
  @Type(() => StepDto)
  testSteps: StepDto[];
  @IsString() @Matches(/\S/) @MaxLength(5000) expectedResult: string;
  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @MaxLength(5000)
  testData?: string;
  @ValidateIf((_object, value) => value !== undefined)
  @IsEnum(TestPriority)
  priority?: TestPriority;
  @ValidateIf((_object, value) => value !== undefined)
  @IsEnum(TestCaseStatus)
  status?: TestCaseStatus;
  @ValidateIf((_object, value) => value !== undefined)
  @IsArray()
  @ArrayMaxSize(100)
  @IsUUID("all", { each: true })
  testPlanIds?: string[];
}
export class UpdateCaseDto extends PartialType(CreateCaseDto, {
  skipNullProperties: false,
}) {
  @IsInt() @Min(1) expectedRevision: number;
}
export class CreateLinkDto {
  @IsUUID() requirementId: string;
  @IsUUID() testCaseId: string;
}
export class ReviewLinkDto {
  @IsUUID() requirementVersionId: string;
}
export class ExecutionResultDto {
  @IsEnum(ExecutionStatus) status: ExecutionStatus;
  @IsString() @Matches(/\S/) @MaxLength(10000) actualResult: string;
  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @MaxLength(10000)
  executionNotes?: string;
  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @MaxLength(500)
  environment?: string;
  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @MaxLength(500)
  buildVersion?: string;
}
export class CreateExecutionDto extends ExecutionResultDto {
  @IsUUID() testCaseId: string;
  @ValidateIf((_object, value) => value !== undefined)
  @IsUUID()
  testPlanId?: string;
  @IsInt() @Min(1) expectedRevision: number;
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(100)
  @IsUUID("all", { each: true })
  expectedRequirementVersionIds: string[];
}
export class CreateDefectDto {
  @IsEnum(DefectSource) source: DefectSource;
  @ValidateIf((_object, value) => value !== undefined)
  @IsUUID()
  testExecutionId?: string;
  @ValidateIf((_object, value) => value !== undefined)
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(100)
  @IsUUID("all", { each: true })
  requirementVersionIds?: string[];
  @IsString() @Matches(/\S/) @MaxLength(250) title: string;
  @IsString() @Matches(/\S/) @MaxLength(10000) description: string;
  @IsString() @Matches(/\S/) @MaxLength(10000) stepsToReproduce: string;
  @IsEnum(DefectSeverity) severity: DefectSeverity;
  @IsEnum(DefectPriority) priority: DefectPriority;
}
export class AssignDto extends RevisionDto {
  @IsUUID() assigneeId: string;
}
export class ResolveDto extends RevisionDto {
  @IsString() @Matches(/\S/) @MaxLength(10000) resolutionNotes: string;
}
export class RejectDto extends RevisionDto {
  @IsString() @Matches(/\S/) @MaxLength(2000) reason: string;
}
export class VerificationDto extends RevisionDto {
  @IsUUID() testCaseId: string;
  @IsString() @Matches(/\S/) @MaxLength(2000) note: string;
}
export class RetestDto extends ExecutionResultDto {
  @IsInt() @Min(1) expectedRevision: number;
}
