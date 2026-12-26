/* Web Push for the scheduled job: message encryption (RFC 8291, RFC 8188) and sender signature (RFC 8292).
   Uses only what ships with Node. */
"use strict";
const { createECDH, hkdfSync, createCipheriv, randomBytes, webcrypto } = require("crypto");
const b64 = (b) => Buffer.from(b).toString("base64url"), un = (s) => Buffer.from(String(s), "base64url");
const hkdf = (salt, key, info, n) => Buffer.from(hkdfSync("sha256", key, salt, info, n));

/* body of one push message; test values can be passed in */
function encrypt(text, keys, { salt = randomBytes(16), priv } = {}) {
  const me = createECDH("prime256v1"); priv ? me.setPrivateKey(priv) : me.generateKeys();
  const theirs = un(keys.p256dh), mine = me.getPublicKey();
  const ikm = hkdf(un(keys.auth), me.computeSecret(theirs), Buffer.concat([Buffer.from("WebPush: info\0"), theirs, mine]), 32);
  const key = hkdf(salt, ikm, Buffer.from("Content-Encoding: aes128gcm\0"), 16), nonce = hkdf(salt, ikm, Buffer.from("Content-Encoding: nonce\0"), 12);
  const c = createCipheriv("aes-128-gcm", key, nonce), size = Buffer.alloc(4); size.writeUInt32BE(4096);
  return Buffer.concat([salt, size, Buffer.from([mine.length]), mine, c.update(Buffer.concat([Buffer.from(text), Buffer.from([2])])), c.final(), c.getAuthTag()]);
}
/* proves to the push service who is sending */
async function sign(endpoint, contact, vapid, now = Date.now()) {
  const p = un(vapid.pub), key = await webcrypto.subtle.importKey("jwk", { kty: "EC", crv: "P-256", x: b64(p.subarray(1, 33)), y: b64(p.subarray(33, 65)), d: vapid.d }, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const t = b64(JSON.stringify({ typ: "JWT", alg: "ES256" })) + "." + b64(JSON.stringify({ aud: new URL(endpoint).origin, exp: Math.floor(now / 1000) + 12 * 3600, sub: contact }));
  return `vapid t=${t}.${b64(await webcrypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, Buffer.from(t)))}, k=${vapid.pub}`;
}
/* returns the push service's status code: 201 sent, 404 or 410 the phone no longer accepts alerts */
async function push(cfg, note) {
  if (!/^https:\/\//.test(cfg.sub.endpoint)) throw new Error("Bad alert code");
  const body = encrypt(JSON.stringify({ web_push: 8030, notification: note }), cfg.sub.keys);
  const r = await fetch(cfg.sub.endpoint, { method: "POST", body, headers: { TTL: "43200", Urgency: "high", "Content-Encoding": "aes128gcm", "Content-Type": "application/octet-stream", Authorization: await sign(cfg.sub.endpoint, cfg.url, cfg.key) } });
  await r.arrayBuffer().catch(() => {});
  return r.status;
}
module.exports = { encrypt, sign, push };
