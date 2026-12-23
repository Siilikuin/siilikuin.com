/*
 * Text locked behind a small amount of work.
 *
 * The page holds the text encrypted. The password is not secret, but getting
 * the key from it takes ITERATIONS rounds of PBKDF2, which nothing can skip:
 * about half a second for a visitor who presses the button, and the same again
 * for every page a scraper opens. The build does the work once in lock(), and
 * the browser does it in unlock().
 */
export const ITERATIONS = 3_000_000;
const PASSWORD = "siilikuin";
const IV_BYTES = 12;
const SALT_BYTES = 16;

export interface Puzzle {
  salt: string;
  iv: string;
  data: string;
}

const encode = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes));
const decode = (text: string) => Uint8Array.from(atob(text), (char) => char.charCodeAt(0));

async function workOutKey(salt: Uint8Array<ArrayBuffer>, iterations: number, usage: "encrypt" | "decrypt") {
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(PASSWORD), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations },
    base,
    { name: "AES-GCM", length: 256 },
    false,
    [usage],
  );
}

export async function lock(text: string, iterations = ITERATIONS): Promise<Puzzle> {
  const salt = crypto.getRandomValues(new Uint8Array(SALT_BYTES));
  const iv = crypto.getRandomValues(new Uint8Array(IV_BYTES));
  const key = await workOutKey(salt, iterations, "encrypt");
  const data = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(text));
  return { salt: encode(salt), iv: encode(iv), data: encode(new Uint8Array(data)) };
}

export async function unlock({ salt, iv, data }: Puzzle, iterations = ITERATIONS): Promise<string> {
  const key = await workOutKey(decode(salt), iterations, "decrypt");
  const text = await crypto.subtle.decrypt({ name: "AES-GCM", iv: decode(iv) }, key, decode(data));
  return new TextDecoder("utf-8", { ignoreBOM: true }).decode(text); // which, despite its name, keeps a leading U+FEFF
}
