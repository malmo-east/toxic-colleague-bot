import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { DEFAULT_BOT_NAME } from 'nestjs-telegraf';
import request from 'supertest';
import { Telegraf } from 'telegraf';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';

describe('AppController (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('/ (GET)', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Hello World!');
  });

  afterEach(async () => {
    const bot = app.get<Telegraf>(DEFAULT_BOT_NAME);
    jest.spyOn(bot, 'stop').mockImplementation(() => {});
    await app.close();
  });
});
