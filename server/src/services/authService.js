import crypto from "crypto";

const SCRYPT_KEY_LENGTH = 64;

function scryptAsync(password, salt) {
  return new Promise((resolve, reject) => {
    crypto.scrypt(password, salt, SCRYPT_KEY_LENGTH, (error, derivedKey) => {
      if (error) {
        reject(error);
        return;
      }

      resolve(derivedKey.toString("hex"));
    });
  });
}

export async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = await scryptAsync(password, salt);

  return { salt, hash };
}

export async function verifyPassword(password, salt, expectedHash) {
  const candidateHash = await scryptAsync(password, salt);
  return crypto.timingSafeEqual(
    Buffer.from(candidateHash, "hex"),
    Buffer.from(expectedHash, "hex")
  );
}

export function createSessionToken() {
  return crypto.randomBytes(32).toString("hex");
}
