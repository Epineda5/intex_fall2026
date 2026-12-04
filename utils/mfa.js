// Support multi-factor authentication utilities.
const crypto = require('crypto');

// Helper: get key.
function getKey() {
    const key = process.env.MFA_ENCRYPTION_KEY;

    if (!key || !/^[a-fA-F0-9]{64}$/.test(key)) {
        throw new Error('Invalid MFA encryption key.');
    }

    return Buffer.from(key, 'hex');
}

// Helper: encrypt secret.
function encryptSecret(secret) {
    const iv = crypto.randomBytes(12);

    const cipher = crypto.createCipheriv(
        'aes-256-gcm',
        getKey(),
        iv
    );

    const encrypted = Buffer.concat([
        cipher.update(secret, 'utf8'),
        cipher.final()
    ]);

    const tag = cipher.getAuthTag();

    return [
        iv.toString('hex'),
        tag.toString('hex'),
        encrypted.toString('hex')
    ].join(':');
}

// Helper: decrypt secret.
function decryptSecret(value) {
    const [iv, tag, encrypted] = value
        .split(':')
        .map(part => Buffer.from(part, 'hex'));

    const decipher = crypto.createDecipheriv(
        'aes-256-gcm',
        getKey(),
        iv
    );

    decipher.setAuthTag(tag);

    return Buffer.concat([
        decipher.update(encrypted),
        decipher.final()
    ]).toString('utf8');
}

module.exports = {
    encryptSecret,
    decryptSecret
};