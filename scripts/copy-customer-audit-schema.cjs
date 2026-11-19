const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const filename =
    'titan-customer-governed-audit-record.v1.draft.schema.json';

const source = path.resolve('schemas', filename);
const directory = path.resolve('dist', 'schemas');
const destination = path.join(directory, filename);

if (!fs.existsSync(source)) {
    throw new Error('Customer Audit source schema missing');
}

fs.mkdirSync(directory, { recursive: true });
fs.copyFileSync(source, destination);

const hash = (file) =>
    crypto.createHash('sha256')
        .update(fs.readFileSync(file))
        .digest('hex');

if (hash(source) !== hash(destination)) {
    throw new Error('Customer Audit schema packaging mismatch');
}

console.log('Customer Audit schema copied and byte-verified.');
