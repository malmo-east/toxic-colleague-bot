import { registerAs } from '@nestjs/config';
import { validateConfig } from '../../../shared/utils/validate-config';
import { IsNotEmpty, IsString } from 'class-validator';
import { BotConfig } from './bot-config.type';

class EnvironmentVariablesValidator {
    @IsString()
    @IsNotEmpty()
    BOT_TOKEN: string;
}

export default registerAs<BotConfig>('bot', () => {
    console.info(`Register BotConfig from environment variables`);
    validateConfig(process.env, EnvironmentVariablesValidator);

    return {
        token: process.env.BOT_TOKEN as string,
    };
});
