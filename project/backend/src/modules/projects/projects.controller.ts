import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, Query, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthRequest } from '../../common/auth.types';
import { ProjectsService } from './projects.service';
import { AddMemberDto, CreateProjectDto, ProjectListDto, UpdateMemberDto, UpdateProjectDto } from './projects.dto';

@ApiTags('Projects')
@ApiBearerAuth()
@Controller('projects')
export class ProjectsController {
  constructor(private readonly projects: ProjectsService) {}

  @Get()
  list(@Req() req: AuthRequest, @Query() query: ProjectListDto) { return this.projects.list(req.user.id, query); }

  @Post()
  create(@Req() req: AuthRequest, @Body() input: CreateProjectDto) { return this.projects.create(req.user.id, input); }

  @Get(':projectId')
  get(@Param('projectId', ParseUUIDPipe) id: string, @Req() req: AuthRequest) { return this.projects.get(id, req.user.id); }

  @Patch(':projectId')
  update(@Param('projectId', ParseUUIDPipe) id: string, @Req() req: AuthRequest, @Body() input: UpdateProjectDto) {
    return this.projects.update(id, req.user.id, input);
  }

  @Get(':projectId/members')
  members(@Param('projectId', ParseUUIDPipe) id: string, @Req() req: AuthRequest, @Query() query: ProjectListDto) {
    return this.projects.members(id, req.user.id, query);
  }

  @Post(':projectId/members')
  addMember(@Param('projectId', ParseUUIDPipe) id: string, @Req() req: AuthRequest, @Body() input: AddMemberDto) {
    return this.projects.addMember(id, req.user.id, input);
  }

  @Patch(':projectId/members/:memberId')
  updateMember(@Param('projectId', ParseUUIDPipe) id: string, @Param('memberId', ParseUUIDPipe) memberId: string,
    @Req() req: AuthRequest, @Body() input: UpdateMemberDto) {
    return this.projects.updateMember(id, memberId, req.user.id, input);
  }

  @Delete(':projectId/members/:memberId')
  removeMember(@Param('projectId', ParseUUIDPipe) id: string, @Param('memberId', ParseUUIDPipe) memberId: string, @Req() req: AuthRequest) {
    return this.projects.updateMember(id, memberId, req.user.id);
  }
}
