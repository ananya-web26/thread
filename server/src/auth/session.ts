import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import type { Response } from "express";

export const SESSION_COOKIE_NAME = "thread_session";

const SESSION_MAX_AGE = 7 * 24 * 60 * 60 * 1000;
const TOKEN_ISSUER = "thread-api";

export interface SessionPayload {
  userId: string;
  version: number;
}

export function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret || Buffer.byteLength(secret) < 32) {
    throw new Error("JWT_SECRET must be set to a secret of at least 32 bytes");
  }
  return secret;
}

export function createSessionToken(userId: string, version: number): string {
  return jwt.sign({ sub: userId, version }, getJwtSecret(), {
    expiresIn: "7d",
    issuer: TOKEN_ISSUER,
  });
}

export function getSessionPayload(token: string): SessionPayload | null {
  try {
    const payload = jwt.verify(token, getJwtSecret(), { issuer: TOKEN_ISSUER });
    if (
      typeof payload !== "object" ||
      typeof payload.sub !== "string" ||
      !mongoose.isValidObjectId(payload.sub) ||
      typeof payload.version !== "number" ||
      !Number.isInteger(payload.version)
    ) {
      return null;
    }
    return { userId: payload.sub, version: payload.version };
  } catch {
    return null;
  }
}

function cookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? ("none" as const) : ("lax" as const),
    path: "/",
  };
}

export function setSessionCookie(
  response: Response,
  userId: string,
  version: number
): void {
  response.cookie(SESSION_COOKIE_NAME, createSessionToken(userId, version), {
    ...cookieOptions(),
    maxAge: SESSION_MAX_AGE,
  });
}

export function clearSessionCookie(response: Response): void {
  response.clearCookie(SESSION_COOKIE_NAME, cookieOptions());
}
