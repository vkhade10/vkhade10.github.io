// QR Model 2, byte mode, error correction L. Versions 1–5 use one RS block.
function qrMatrix(value) {
  const bytes = new TextEncoder().encode(value);
  const capacities = [19, 34, 55, 80, 108];
  const index = capacities.findIndex(n => bytes.length + 2 <= n);
  if (index < 0) throw Error('The item URL is too long for this label. Use a shorter site address.');
  const dataLength = capacities[index], eccLength = [7, 10, 15, 20, 26][index];
  const bits = [];
  function append(n, length) {
    for (let i = length - 1; i >= 0; i--) bits.push((n >>> i) & 1);
  }
  append(4, 4); append(bytes.length, 8);
  bytes.forEach(b => append(b, 8)); append(0, 4);
  for (let i = 0; bits.length < dataLength * 8; i++) append(i % 2 ? 17 : 236, 8);
  function multiply(a, b) {
    let out = 0;
    while (b) {
      if (b & 1) out ^= a;
      a <<= 1;
      if (a & 256) a ^= 285;
      b >>>= 1;
    }
    return out;
  }
  let polynomial = [1], root = 1;
  for (let i = 0; i < eccLength; i++) {
    const next = Array(polynomial.length + 1).fill(0);
    polynomial.forEach((p, j) => { next[j] ^= p; next[j + 1] ^= multiply(p, root); });
    polynomial = next; root = multiply(root, 2);
  }
  const remainder = Array(eccLength).fill(0);
  for (let i = 0; i < dataLength; i++) {
    const b = bits.slice(i * 8, i * 8 + 8).reduce((n, x) => n * 2 + x, 0);
    const leading = b ^ remainder.shift(); remainder.push(0);
    remainder.forEach((_, j) => { remainder[j] ^= multiply(leading, polynomial[j + 1]); });
  }
  remainder.forEach(b => append(b, 8));
  const size = 21 + index * 4;
  const m = Array.from({length:size}, () => Array(size).fill(null));
  function set(x,y,v) { if (x >= 0 && x < size && y >= 0 && y < size) m[y][x] = Number(v); }
  for (let i = 0; i < size; i++) { set(i,6,i%2===0); set(6,i,i%2===0); }
  for (const [x,y] of [[3,3],[size-4,3],[3,size-4]]) {
    for (let j=-4;j<=4;j++) for (let k=-4;k<=4;k++) {
      const d = Math.max(Math.abs(j), Math.abs(k)); set(x+j,y+k,d!==2 && d!==4);
    }
  }
  if (index) for (let j=-2;j<=2;j++) for (let k=-2;k<=2;k++)
    set(size-7+j,size-7+k, Math.max(Math.abs(j),Math.abs(k))!==1);
  // Mask 0 and level L use format word 0x77c4 in both copies.
  const format = i => (0x77c4 >>> i) & 1;
  for (let i=0;i<6;i++) set(8,i,format(i));
  set(8,7,format(6)); set(8,8,format(7)); set(7,8,format(8));
  for (let i=9;i<15;i++) set(14-i,8,format(i));
  for (let i=0;i<8;i++) set(size-1-i,8,format(i));
  for (let i=8;i<15;i++) set(8,size-15+i,format(i));
  set(8,size-8,1);
  let offset=0, up=true;
  for (let right=size-1;right>0;right-=2) {
    if (right===6) right--;
    for (let j=0;j<size;j++) {
      const y=up ? size-1-j : j;
      for (const x of [right,right-1]) if (m[y][x]===null)
        set(x,y,(bits[offset++] || 0) ^ Number((x+y)%2===0));
    }
    up=!up;
  }
  return m;
}
