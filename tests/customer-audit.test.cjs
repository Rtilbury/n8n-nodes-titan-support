const test = require('node:test');
const assert = require('node:assert/strict');

const { isAuthorizedAuditPair } = require(
    '../dist/nodes/TitanSupport/PairedAuditValidator.js'
);

const { TitanCustomerAudit } = require(
    '../dist/nodes/TitanCustomerAudit/TitanCustomerAudit.node.js'
);

test('malformed or unauthorised pairs are rejected', () => {
    const invalid = [
        null,
        {},
        [],
        { canonical: {}, customer_audit: {} },
        {
            canonical: { identity: { response_id: 'a' } },
            customer_audit: {
                source: { response_id: 'b' },
                record: {
                    publication_clearance: 'same_execution_authorized',
                },
            },
        },
    ];

    for (const candidate of invalid) {
        assert.equal(isAuthorizedAuditPair(candidate), false);
    }
});

test('Customer Audit exposes separate Canonical and Audit outputs', () => {
    const node = new TitanCustomerAudit();

    assert.deepEqual(
        node.description.outputNames,
        ['Canonical', 'Customer Audit']
    );
    assert.equal(node.description.outputs.length, 2);
});

test('invalid mixed batch fails without producing outputs', async () => {
    const node = new TitanCustomerAudit();

    const execution = {
        getInputData: () => [
            { json: { canonical: {}, customer_audit: {} } },
            { json: { unexpected: 'invalid' } },
        ],
        getNode: () => ({
            name: 'Titan Customer Audit',
            type: 'titanCustomerAudit',
        }),
    };

    await assert.rejects(
        node.execute.call(execution),
        /valid, same-execution authorised Canonical and Audit pair/
    );
});
