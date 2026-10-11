import { CanActivate, ExecutionContext, HttpException, HttpStatus, Injectable } from '@nestjs/common';

@Injectable()
export class LoginThrottleGuard implements CanActivate {
  private readonly attempts = new Map<string, { count: number; until: number }>();

  canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest();
    const key = request.ip || request.socket?.remoteAddress || 'unknown';
    const now = Date.now();
    for (const [ip, entry] of this.attempts) if (entry.until <= now) this.attempts.delete(ip);
    const entry = this.attempts.get(key) || { count: 0, until: now + 60_000 };
    entry.count += 1;
    this.attempts.set(key, entry);
    if (entry.count > 30) throw new HttpException('Bạn thử quá nhiều lần. Vui lòng chờ một phút.', HttpStatus.TOO_MANY_REQUESTS);
    return true;
  }
}
