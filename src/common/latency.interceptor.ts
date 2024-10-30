import {
    CallHandler,
    ExecutionContext,
    Injectable,
    NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable()
export class LatencyInterceptor implements NestInterceptor {
    intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
        const request = context.switchToHttp().getRequest();
        const url = request.url; // Capture the request URL
        const start = Date.now(); // Start time in milliseconds

        return next.handle().pipe(
            tap(() => {
                const latency = (Date.now() - start) / 1000; // Calculate latency in seconds
                console.log(`URL: ${url} | Latency: ${latency.toFixed(3)}s`); // Log URL and latency
            }),
        );
    }
}
