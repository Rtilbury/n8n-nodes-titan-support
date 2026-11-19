declare const require: (id: string) => unknown;

type CustomerAuditValidationFunction = (value: unknown) => boolean;

const loadedAuditValidator: unknown = require('./customer-audit-standalone.cjs');

if (typeof loadedAuditValidator !== 'function') {
    throw new Error(
        'Titan Customer Audit standalone validator is unavailable or invalid.',
    );
}

const validateCustomerAudit =
    loadedAuditValidator as CustomerAuditValidationFunction;

export function isCustomerAuditResponse(value: unknown): boolean {
    return validateCustomerAudit(value);
}
