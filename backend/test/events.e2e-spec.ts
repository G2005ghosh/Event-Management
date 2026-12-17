import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from './../src/app.module';

describe('EventsController (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('/events (POST) - should fail without auth', () => {
    return request(app.getHttpServer())
      .post('/events')
      .send({ title: 'New Test Event' })
      .expect(401);
  });

  afterAll(async () => {
    await app.close();
  });
});
