const test = require('node:test');
const assert = require('node:assert/strict');

const { routeGovernedResponse } = require(
    '../dist/nodes/TitanSupport/GovernedReviewRouting.js',
);

function canonical({
    determination = 'classified',
    sufficiency = 'sufficient',
    disposition = 'approved',
    constraints = [],
    intervention = 'none',
} = {}) {
    return {
        intelligence: {
            determination,
            evidence: { sufficiency },
        },
        telemetry: {
            execution: {
                status: 'completed',
            },
        },
        governance: {
            disposition,
            constraints,
            policy: { intervention },
        },
    };
}

const cases = [
    ['fully approved and sufficient', {}, 'eligible'],
    ['partially classified', {
        determination: 'partially_classified',
    }, 'review'],
    ['partially sufficient', {
        sufficiency: 'partially_sufficient',
    }, 'review'],
    ['manual review required', {
        disposition: 'manual_review_required',
    }, 'review'],
    ['unclassified', {
        determination: 'unclassified',
    }, 'hold'],
    ['insufficient evidence', {
        sufficiency: 'insufficient',
    }, 'hold'],
    ['blocked', {
        disposition: 'blocked',
    }, 'hold'],
    ['indeterminate', {
        disposition: 'indeterminate',
    }, 'hold'],
    ['approved with constraints', {
        disposition: 'approved_with_constraints',
    }, 'hold'],
    ['explicit restriction', {
        constraints: ['manual_confirmation_required'],
    }, 'hold'],
    ['policy intervention', {
        intervention: 'restricted_publication',
    }, 'hold'],
    ['high-risk combination remains held', {
        disposition: 'approved',
        determination: 'unclassified',
        sufficiency: 'insufficient',
    }, 'hold'],
];

for (const [name, overrides, expected] of cases) {
    test(name, () => {
        assert.equal(
            routeGovernedResponse(canonical(overrides)),
            expected,
        );
    });
}
