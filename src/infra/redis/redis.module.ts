import { Global, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import Redis from 'ioredis';
import redisConfig from './redis.config';
import { REDIS_CLIENT } from './redis.constants';
import { RedisConfig } from './redis-config.type';

@Global()
@Module({
    imports: [ConfigModule.forFeature(redisConfig)],
    providers: [
        {
            provide: REDIS_CLIENT,
            inject: [ConfigService],
            useFactory: (configService: ConfigService): Redis => {
                const cfg = configService.get<RedisConfig>('redis') as RedisConfig;

                const common = {
                    lazyConnect: true,
                    maxRetriesPerRequest: null,
                } as const;

                if (cfg.url) {
                    return new Redis(cfg.url, {
                        ...common,
                        tls: cfg.tls ? {} : undefined,
                    });
                }

                return new Redis({
                    ...common,
                    host: cfg.host,
                    port: cfg.port,
                    password: cfg.password,
                    db: cfg.db,
                    tls: cfg.tls ? {} : undefined,
                });
            },
        },
    ],
    exports: [REDIS_CLIENT],
})
export class RedisModule {}
