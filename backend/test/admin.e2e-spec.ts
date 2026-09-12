import { Test, TestingModule } from "@nestjs/testing";
import { INestApplication, ValidationPipe } from "@nestjs/common";
import supertest from "supertest";
import { AppModule } from "../src/app.module";

describe("Admin API (e2e)", () => {
  let app: INestApplication;
  let adminToken: string;
  let attendeeToken: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe());
    app.setGlobalPrefix("api");
    await app.init();

    // Login as admin
    const adminRes = await request(app.getHttpServer())
      .post("/api/auth/login")
      .send({
        email: process.env.SUPER_ADMIN_EMAIL ?? "admin@gatherly.events",
        password: process.env.SUPER_ADMIN_PASSWORD ?? "password123",
      });
    adminToken = adminRes.body.access_token;

    // Login as attendee
    const attendeeRes = await request(app.getHttpServer())
      .post("/api/auth/login")
      .send({ email: "sarah.attendee@gatherly.events", password: "password123" });
    attendeeToken = attendeeRes.body.access_token;
  });

  afterAll(async () => { await app.close(); });

  it("should return 401 for unauthenticated admin route", async () => {
    await request(app.getHttpServer())
      .get("/api/admin/analytics")
      .expect(401);
  });

  it("should return 403 for attendee accessing admin route", async () => {
    await request(app.getHttpServer())
      .get("/api/admin/analytics")
      .set("Authorization", `Bearer ${attendeeToken}`)
      .expect(403);
  });

  it("admin should access analytics", async () => {
    const res = await request(app.getHttpServer())
      .get("/api/admin/analytics")
      .set("Authorization", `Bearer ${adminToken}`)
      .expect(200);
    expect(res.body).toHaveProperty("totalUsers");
    expect(res.body).toHaveProperty("totalRevenue");
  });

  it("admin should list users", async () => {
    const res = await request(app.getHttpServer())
      .get("/api/admin/users")
      .set("Authorization", `Bearer ${adminToken}`)
      .expect(200);
    expect(res.body).toHaveProperty("data");
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it("admin should list organizers", async () => {
    const res = await request(app.getHttpServer())
      .get("/api/admin/organizers")
      .set("Authorization", `Bearer ${adminToken}`)
      .expect(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it("admin should list all events", async () => {
    const res = await request(app.getHttpServer())
      .get("/api/admin/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .expect(200);
    expect(res.body).toHaveProperty("data");
  });

  it("admin should access audit logs", async () => {
    const res = await request(app.getHttpServer())
      .get("/api/admin/audit-logs")
      .set("Authorization", `Bearer ${adminToken}`)
      .expect(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it("attendee should not access admin users list", async () => {
    await request(app.getHttpServer())
      .get("/api/admin/users")
      .set("Authorization", `Bearer ${attendeeToken}`)
      .expect(403);
  });
});