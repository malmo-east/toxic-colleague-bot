import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { BOT } from './bot.constants';
import { BotService } from './bot.service';

describe('BotService', () => {
    let service: BotService;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                BotService,
                {
                    provide: ConfigService,
                    useValue: {
                        get: jest.fn().mockReturnValue(undefined),
                    },
                },
                {
                    provide: BOT,
                    useValue: {
                        api: {
                            setMyCommands: jest.fn().mockResolvedValue(true),
                        },
                        start: jest.fn().mockResolvedValue(undefined),
                        stop: jest.fn().mockResolvedValue(undefined),
                    },
                },
            ],
        }).compile();

        service = module.get<BotService>(BotService);
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });
});
