import { Controller, Get } from '@nestjs/common';
import { Command, Ctx, Start, Update } from 'nestjs-telegraf';
import { AppService } from './app.service';

@Controller()
export class AppController {
    constructor(private readonly appService: AppService) {}

    @Start()
    getHello(): string {
        return this.appService.getHello();
    }
}
