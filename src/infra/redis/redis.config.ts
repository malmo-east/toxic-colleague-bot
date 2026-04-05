import { registerAs } from '@nestjs/config';
import { IsBooleanString, IsNumberString, IsOptional, IsString } from 'class-validator';
import { validateConfig } from '../../shared/utils/validate-config';
import { RedisConfig } from './redis-config.type';

class RedisEnvValidator {
    @IsOptional()
    @IsString()
    REDIS_URL?: string;

    @IsOptional()
    @IsString()
    REDIS_HOST?: string;

    @IsOptional()
    @IsNumberString()
    REDIS_PORT?: string;

    @IsOptional()
    @IsString()
    REDIS_PASSWORD?: string;

    @IsOptional()
    @IsNumberString()
    REDIS_DB?: string;

    @IsOptional()
    @IsBooleanString()
    REDIS_TLS?: string;
}

export default registerAs<RedisConfig>('redis', () => {
    validateConfig(process.env, RedisEnvValidator);

    const tls = process.env.REDIS_TLS === 'true';

    return {
        url: process.env.REDIS_URL?.trim() || undefined,
        host: process.env.REDIS_HOST?.trim() || '127.0.0.1',
        port: Number.parseInt(process.env.REDIS_PORT ?? '6379', 10),
        password: process.env.REDIS_PASSWORD?.trim() || undefined,
        db: Number.parseInt(process.env.REDIS_DB ?? '0', 10),
        tls,
    };
});
