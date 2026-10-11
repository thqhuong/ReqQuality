import { Body, Controller, Get, HttpCode, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthRequest } from '../../common/auth.types';
import { AuthService } from './auth.service';
import { LoginDto, RegisterDto } from './auth.dto';
import { LoginThrottleGuard } from './login-throttle.guard';
import { Public } from './public.decorator';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Public()
  @UseGuards(LoginThrottleGuard)
  @Post('register')
  register(@Body() input: RegisterDto) { return this.auth.register(input); }

  @Public()
  @UseGuards(LoginThrottleGuard)
  @HttpCode(200)
  @Post('login')
  login(@Body() input: LoginDto) { return this.auth.login(input); }

  @ApiBearerAuth()
  @Get('me')
  me(@Req() request: AuthRequest) { return request.user; }
}
