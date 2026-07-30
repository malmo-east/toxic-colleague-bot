import { Global, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import mongoConfig from './mongo.config';
import { MongoConfig } from './mongo-config.type';

@Global()
@Module({
    imports: [
        MongooseModule.forRootAsync({
            imports: [ConfigModule.forFeature(mongoConfig)],
            inject: [ConfigService],
            useFactory: (configService: ConfigService) => {
                const cfg = configService.get<MongoConfig>('mongo') as MongoConfig;

                return {
                    uri: cfg.uri,
                    dbName: cfg.dbName,
                };
            },
        }),
    ],
    exports: [MongooseModule],
})
export class MongoModule {}
