'use strict';

// CONSTRUCTED MECHANICAL FIXTURE ONLY.
// Not genuine incident evidence, semantic proof or production truth.

function mechanicalCanonical(overrides = {}) {
    const response = {
        identity: {
            response_id: 'mechanical-response',
            request_id: 'mechanical-request',
            generated_at: '2026-11-16T12:00:00Z',
            engine_version: 'mechanical-test',
            schema_version: '1.0.0',
        },
        intelligence: {
            determination: 'classified',
            classification: {
                category: 'runtime_error',
            },
            confidence: {
                level: 'high',
                basis: 'mechanical_test_basis',
            },
            facts: {
                canonical: {},
                platform: {},
            },
            evidence: {
                supporting: [{
                    type: 'test_marker',
                    value: 'constructed_mechanical_fixture',
                    source: 'submitted_evidence',
                }],
                conflicting: [],
                missing: [],
                sufficiency: 'sufficient',
            },
            operational_signal: {
                severity: 'indeterminate',
                urgency: 'indeterminate',
            },
            impact: {
                scope: 'indeterminate',
                affected_targets: [],
            },
            explanation: {
                summary: 'Constructed mechanical test response.',
                justification: 'Used only to verify schema and routing mechanics.',
            },
        },
        recovery: {
            recommendation: 'manual_review',
            rationale: 'Mechanical test only; no recovery action is authorised.',
            automation: 'not_supported',
            limitations: [],
        },
        governance: {
            disposition: 'approved',
            constraints: [],
            policy: {
                policy_id: 'mechanical_test',
                policy_version: '1.0.0',
                intervention: 'none',
            },
        },
        telemetry: {
            execution: {
                status: 'completed',
                duration_ms: 0,
            },
            indicators: [],
            audit_reference: null,
        },
    };

    if (overrides.determination !== undefined)
        response.intelligence.determination = overrides.determination;

    if (overrides.sufficiency !== undefined)
        response.intelligence.evidence.sufficiency = overrides.sufficiency;

    if (overrides.disposition !== undefined)
        response.governance.disposition = overrides.disposition;

    if (overrides.constraints !== undefined)
        response.governance.constraints = overrides.constraints;

    if (overrides.intervention !== undefined)
        response.governance.policy.intervention = overrides.intervention;

    if (overrides.executionStatus !== undefined)
        response.telemetry.execution.status = overrides.executionStatus;

    return response;
}

module.exports = { mechanicalCanonical };
