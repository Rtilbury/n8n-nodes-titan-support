import { isCanonicalResponse } from './CanonicalValidator';
import { isCustomerAuditResponse } from './CustomerAuditValidator';

type RecordValue = Record<string, unknown>;

function isRecord(value: unknown): value is RecordValue {
    return (
        typeof value === 'object' &&
        value !== null &&
        !Array.isArray(value)
    );
}

export interface ValidatedAuditPair {
    canonical: RecordValue;
    customer_audit: RecordValue;
}

/**
 * Verify the paired API response before either object enters
 * the n8n workflow.
 *
 * This is contract validation, not independent publication
 * or diagnostic authority.
 */
export function isAuthorizedAuditPair(
    value: unknown,
): value is ValidatedAuditPair {
    if (!isRecord(value)) {
        return false;
    }

    if (
        Object.keys(value).length !== 2 ||
        !Object.prototype.hasOwnProperty.call(value, 'canonical') ||
        !Object.prototype.hasOwnProperty.call(value, 'customer_audit')
    ) {
        return false;
    }

    const canonical = value.canonical;
    const audit = value.customer_audit;

    if (
        !isCanonicalResponse(canonical) ||
        !isCustomerAuditResponse(audit)
    ) {
        return false;
    }

    if (!isRecord(canonical) || !isRecord(audit)) {
        return false;
    }

    const identity = canonical.identity;
    const source = audit.source;
    const record = audit.record;

    if (
        !isRecord(identity) ||
        !isRecord(source) ||
        !isRecord(record)
    ) {
        return false;
    }

    if (
        typeof identity.response_id !== 'string' ||
        identity.response_id.length === 0 ||
        source.response_id !== identity.response_id
    ) {
        return false;
    }

    if (
        record.publication_clearance !==
        'same_execution_authorized'
    ) {
        return false;
    }

    // Restricted correlation identifiers must not enter
    // customer-facing n8n Audit outputs.
    if (
        'request_id' in source ||
        'audit_reference' in source
    ) {
        return false;
    }

    return true;
}
