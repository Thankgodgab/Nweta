import express, { type Request, type Response } from "express";
import pinoHttp from "pino-http";
import { z } from "zod";
import { logger } from "./logger.js";

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(4000),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development")
});

const env = envSchema.parse(process.env);
const app = express();

app.use(pinoHttp({ logger }));
app.use(express.json());

app.get("/api/v1/health", (_request: Request, response: Response) => {
  response.status(200).json({
    status: "ok",
    service: "nweta-api"
  });
});

app.listen(env.PORT, () => {
  logger.info({ port: env.PORT, environment: env.NODE_ENV }, "API listening");
});
