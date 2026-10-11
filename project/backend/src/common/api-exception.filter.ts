import { ArgumentsHost, Catch, ExceptionFilter, HttpException, Logger } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { Request, Response } from 'express';

@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(ApiExceptionFilter.name);

  catch(error: unknown, host: ArgumentsHost) {
    const context = host.switchToHttp();
    const response = context.getResponse<Response>();
    const request = context.getRequest<Request>();
    let status = 500;
    let message: string | string[] = 'Không thể xử lý yêu cầu. Vui lòng thử lại.';
    if (error instanceof HttpException) {
      status = error.getStatus();
      const body = error.getResponse();
      message = typeof body === 'string' ? body : (body as { message: string | string[] }).message;
    } else if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2002') { status = 409; message = 'Dữ liệu đã tồn tại. Vui lòng kiểm tra lại.'; }
      if (error.code === 'P2025') { status = 404; message = 'Không tìm thấy dữ liệu.'; }
      if (error.code === 'P2003') { status = 400; message = 'Liên kết dữ liệu không hợp lệ.'; }
      if (error.code === 'P2034') { status = 409; message = 'Dữ liệu vừa thay đổi. Vui lòng tải lại và thử lại.'; }
    }
    if (status === 500) this.logger.error(`${request.method} ${request.path}: ${error instanceof Error ? error.message : 'Unhandled error'}`);
    response.status(status).json({ statusCode: status, message, path: request.path });
  }
}
