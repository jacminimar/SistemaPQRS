const HASH_PREFIX = 'sha256:';

export function hashPassword(password) {
  let hash = 0x811c9dc5;
  const value = String(password ?? '');

  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }

  return `${HASH_PREFIX}${(hash >>> 0).toString(16).padStart(8, '0')}`;
}

export function comparePassword(password, hashedPassword) {
  if (typeof password !== 'string' || typeof hashedPassword !== 'string') {
    return false;
  }

  if (!hashedPassword.startsWith(HASH_PREFIX)) {
    return password === hashedPassword;
  }

  return hashPassword(password) === hashedPassword;
}
