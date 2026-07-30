import { registerAs } from '@nestjs/config';
import { IsOptional, IsString } from 'class-validator';
import { validateConfig } from '../../shared/utils/validate-config';
import { MongoConfig } from './mongo-config.type';

class MongoEnvValidator {
    @IsOptional()
    @IsString()
    MONGODB_URI?: string;

    @IsOptional()
    @IsString()
    MONGODB_DB?: string;
}

export default registerAs<MongoConfig>('mongo', () => {
    validateConfig(process.env, MongoEnvValidator);

    return {
        uri: process.env.MONGODB_URI?.trim() || 'mongodb://127.0.0.1:27017',
        dbName: process.env.MONGODB_DB?.trim() || 'toxic_colleague',
    };
});
