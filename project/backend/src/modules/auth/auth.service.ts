import { BadRequestException, ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Prisma } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../../prisma/prisma.service';
import { AuthUser, publicUserSelect } from '../../common/auth.types';
import { LoginDto, RegisterDto } from './auth.dto';

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService, private readonly jwt: JwtService) {}

  private async session(user: AuthUser) {
    return {
      accessToken: await this.jwt.signAsync({ sub: user.id }),
      user: { id: user.id, email: user.email, fullName: user.fullName },
    };
  }

  async register(input: RegisterDto) {
    if (Buffer.byteLength(input.password, 'utf8') > 72) {
      throw new BadRequestException('Mật khẩu tối đa 72 byte.');
    }
    const passwordHash = await bcrypt.hash(input.password, 12);
    try {
      const user = await this.prisma.user.create({
        data: { email: input.email.toLowerCase().trim(), fullName: input.fullName, passwordHash },
        select: publicUserSelect,
      });
      return this.session(user);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('Email đã được đăng ký.');
      }
      throw error;
    }
  }

  async login(input: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: input.email.toLowerCase().trim() } });
    const valid = user && user.isActive && Buffer.byteLength(input.password, 'utf8') <= 72
      && await bcrypt.compare(input.password, user.passwordHash);
    if (!valid) throw new UnauthorizedException('Email hoặc mật khẩu không chính xác.');
    return this.session(user);
  }

  async identify(token: string): Promise<AuthUser> {
    try {
      const payload = await this.jwt.verifyAsync<{ sub: string }>(token);
      if (!payload.sub || typeof payload.sub !== 'string') throw new Error('Missing subject');
      const user = await this.prisma.user.findUnique({
        where: { id: payload.sub }, select: { ...publicUserSelect, isActive: true },
      });
      if (!user?.isActive) throw new Error('Inactive user');
      return { id: user.id, email: user.email, fullName: user.fullName };
    } catch {
      throw new UnauthorizedException('Phiên đăng nhập hết hạn hoặc không hợp lệ.');
    }
  }
}
