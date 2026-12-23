/** A base64 text can start at any of three places within a longer one. */
const BASE64_OFFSETS = [0, 1, 2];
const BASE64_BITS = 6;
const BYTE_BITS = 8;

// Unlike fromCodePoint, this takes any number. Characters beyond ASCII make no difference here.
const character = (code: number) => String.fromCharCode(code);

function unescapeOnce(text: string): string {
  return text
    .replace(/&#x([0-9a-f]+);?/gi, (_, hex: string) => character(parseInt(hex, 16)))
    .replace(/&#([0-9]+);?/g, (_, digits: string) => character(parseInt(digits, 10)))
    .replace(/&amp;/gi, "&")
    .replace(/&[a-z]+;/gi, "") // only punctuation and spaces have names that matter here
    .replace(/(?:%|\\x|\\u00|\\u\{)([2-7][0-9a-f])\}?/gi, (_, hex: string) => character(parseInt(hex, 16)));
}

/** Something can be escaped twice, as in &amp;#64; so this goes on until nothing changes. */
function unescapeAll(text: string): string {
  const once = unescapeOnce(text);
  return once === text ? text : unescapeAll(once);
}

const lettersAndDigits = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, "");
const backwards = (text: string) => text.split("").reverse().join("");

/** The part of the value's base64 that is the same whatever stands around it. */
function base64Forms(value: string): string[] {
  return BASE64_OFFSETS.map((offset) => {
    const bytes = Buffer.concat([Buffer.alloc(offset), Buffer.from(value)]);
    const first = Math.ceil((offset * BYTE_BITS) / BASE64_BITS);
    const last = Math.floor((bytes.length * BYTE_BITS) / BASE64_BITS);
    return bytes.toString("base64").slice(first, last);
  });
}

/**
 * Whether a bot could read the value in the text, also when it is disguised: as HTML
 * entities, %40, \u0040 or base64, in capitals, backwards, or split up by tags,
 * spaces or punctuation.
 */
export function isReadable(value: string, text: string): boolean {
  const wanted = lettersAndDigits(value.replace(/https?:\/\//, ""));
  const plain = unescapeAll(text);
  // With the tags, for addresses in attributes, and without, for text split by them.
  const forms = [plain, plain.replace(/<[^>]*>/g, "")].map(lettersAndDigits);
  return (
    forms.some((form) => form.includes(wanted) || form.includes(backwards(wanted))) ||
    base64Forms(value).some((form) => text.includes(form))
  );
}
