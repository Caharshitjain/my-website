import "server-only";
import {
  createHmac,
  timingSafeEqual,
} from "node:crypto";

function sign(payload: string) {
  const secret = process.env.RECOVERY_SIGNING_SECRET;

  if (!secret || secret.length < 64) {
    throw new Error("Recovery signing secret is missing.");
  }

  return createHmac("sha256", secret)
    .update(payload)
    .digest("hex");
}

export function createRecoveryToken(
  userId: string,
  sessionId: string
) {
  const expires = Date.now() + 10 * 60 * 1000;

  const payload = `${userId}.${sessionId}.${expires}`;

  return `${payload}.${sign(payload)}`;
}

export function verifyRecoveryToken(
  token: string,
  userId: string,
  sessionId: string
) {
  const parts = token.split(".");

  if (parts.length !== 4) return false;

  const [id, sid, expires, signature] = parts;

  if (
    id !== userId ||
    sid !== sessionId ||
    !Number.isFinite(Number(expires)) ||
    Number(expires) <= Date.now() ||
    !/^[a-f0-9]{64}$/.test(signature)
  ) {
    return false;
  }

  const expected = sign(`${id}.${sid}.${expires}`);

  return timingSafeEqual(
    Buffer.from(signature, "hex"),
    Buffer.from(expected, "hex")
  );
}

export function readSessionId(accessToken: string) {
  try {
    const payload = JSON.parse(
      Buffer.from(
        accessToken.split(".")[1],
        "base64url"
      ).toString("utf8")
    );

    return typeof payload.session_id === "string"
      ? payload.session_id
      : "";
  } catch {
    return "";
  }
}