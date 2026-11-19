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


const fixture = require('./fixtures/customer-audit-authorized-pair.json');

const clone = value => JSON.parse(JSON.stringify(value));

test('valid Core-generated Audit pair passes permanent acceptance', () => {
    assert.equal(isAuthorizedAuditPair(fixture), true);
});

test('altered identity or publication clearance is rejected', () => {
    const mismatch = clone(fixture);
    mismatch.customer_audit.source.response_id = 'different-response';
    assert.equal(isAuthorizedAuditPair(mismatch), false);

    const unauthorised = clone(fixture);
    unauthorised.customer_audit.record.publication_clearance = 'not_verified';
    assert.equal(isAuthorizedAuditPair(unauthorised), false);

    const restricted = clone(fixture);
    restricted.customer_audit.source.request_id = 'restricted-id';
    assert.equal(isAuthorizedAuditPair(restricted), false);
});

test('valid pair reaches separate unchanged workflow outputs', async () => {
    const node = new TitanCustomerAudit();

    const execution = {
        getInputData: () => [{ json: clone(fixture) }],
        getNode: () => ({
            name: 'Titan Customer Audit',
            type: 'titanCustomerAudit',
        }),
    };

    const outputs = await node.execute.call(execution);

    assert.equal(outputs.length, 2);
    assert.equal(outputs[0].length, 1);
    assert.equal(outputs[1].length, 1);

    assert.deepEqual(outputs[0][0].json, fixture.canonical);
    assert.deepEqual(outputs[1][0].json, fixture.customer_audit);

    assert.deepEqual(outputs[0][0].pairedItem, { item: 0 });
    assert.deepEqual(outputs[1][0].pairedItem, { item: 0 });
});
