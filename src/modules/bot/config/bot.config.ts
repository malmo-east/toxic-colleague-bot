import { registerAs } from '@nestjs/config';
import { validateConfig } from '../../../shared/utils/validate-config';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { BotConfig } from './bot-config.type';

class EnvironmentVariablesValidator {
    @IsString()
    @IsNotEmpty()
    BOT_TOKEN: string;

    @IsOptional()
    @IsString()
    ADMIN_IDS?: string;
}

export default registerAs<BotConfig>('bot', () => {
    console.info(`Register BotConfig from environment variables`);
    validateConfig(process.env, EnvironmentVariablesValidator);

    const adminIds = (process.env.ADMIN_IDS ?? '')
        .split(',')
        .map(id => Number.parseInt(id.trim(), 10))
        .filter(id => Number.isFinite(id));

    return {
        token: process.env.BOT_TOKEN as string,
        adminIds,
    };
});
