import pino from "pino";

export const logger = pino({
  name: "nweta-api",
  level: process.env.LOG_LEVEL ?? "info"
});
