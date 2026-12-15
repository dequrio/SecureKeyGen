const letters = 'abcdefghjkmnpqrstuvwxyz';
const digits = '23456789';
export const formats = [[3,6],[3,5],[4,5],[4,6],[2,8],[3,8]];
export const separators = ['-', '_', '.', '!', ''];

function pick(n) {
  // Reject the incomplete final interval to avoid modulo bias.
  const byte = new Uint8Array(1);
  do { crypto.getRandomValues(byte); } while (byte[0] >= 256 - 256 % n);
  return byte[0] % n;
}

export function generate(format=0, sep=0) {
  const [groups,size] = formats[format];
  const count = groups*size;
  const upper = pick(count);
  let number;
  do { number = pick(count); }
  while (Math.floor(number/size) === Math.floor(upper/size));

  const pool = [...letters];
  let password = '';
  let bits = Math.log2(count * (count-size) * digits.length);
  for (let i=0; i<count; i++) {
    if (i && i%size===0) password += separators[sep];
    if (i===number) {
      password += digits[pick(digits.length)];
    } else {
      bits += Math.log2(pool.length);
      const letter = pool.splice(pick(pool.length),1)[0];
      password += i===upper ? letter.toUpperCase() : letter;
    }
  }
  return {password, bits:Math.floor(bits)};
}
