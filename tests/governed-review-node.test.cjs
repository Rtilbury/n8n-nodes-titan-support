'use strict';

// CONSTRUCTED MECHANICAL TESTS ONLY.
// These do not establish production semantic correctness.

const test = require('node:test');
const assert = require('node:assert/strict');

const { TitanGovernedReview } = require(
    '../dist/nodes/TitanGovernedReview/TitanGovernedReview.node.js'
);

const { mechanicalCanonical } = require(
    './canonical-mechanical-fixture.cjs'
);

async function executeWith(responses) {
    const node = new TitanGovernedReview();

    const items = responses.map((json) => ({ json }));

    const context = {
        getInputData: () => items,
        getNode: () => ({
            name: 'Titan Governed Review',
            type: 'n8n-nodes-titan-support.titanGovernedReview',
            typeVersion: 1,
            position: [0, 0],
            parameters: {},
        }),
    };

    return node.execute.call(context);
}

test('mixed items reach their own output pins', async () => {
    const eligible = mechanicalCanonical();

    const review = mechanicalCanonical({
        determination: 'partially_classified',
    });

    const hold = mechanicalCanonical({
        disposition: 'blocked',
    });

    const outputs = await executeWith([
        eligible, review, hold,
    ]);

    assert.equal(outputs.length, 4);

    assert.deepEqual(
        outputs.map((items) => items.length),
        [0, 1, 1, 1],
    );

    assert.deepEqual(outputs[1][0].pairedItem, { item: 1 });
    assert.deepEqual(outputs[2][0].pairedItem, { item: 2 });
    assert.deepEqual(outputs[3][0].pairedItem, { item: 0 });

    assert.deepEqual(outputs[1][0].json, review);
    assert.deepEqual(outputs[2][0].json, hold);
    assert.deepEqual(outputs[3][0].json, eligible);
});

test('invalid Canonical is isolated from governed outputs', async () => {
    const invalid = mechanicalCanonical();

    delete invalid.governance.policy;

    const outputs = await executeWith([invalid]);

    assert.equal(outputs.length, 4);
    assert.deepEqual(
        outputs.map((items) => items.length),
        [1, 0, 0, 0],
    );

    assert.deepEqual(outputs[0][0].pairedItem, { item: 0 });
    assert.deepEqual(outputs[0][0].json, {
        error: 'INVALID_CANONICAL_RESPONSE',
        message: 'Governed Review requires a valid Titan Canonical v1.0.0 response.',
    });
});

test('failed-safe processing must not be Eligible', async () => {
    const failedSafe = mechanicalCanonical({
        executionStatus: 'failed_safe',
    });

    const outputs = await executeWith([failedSafe]);

    assert.equal(outputs[3].length, 0);
    assert.equal(outputs[2].length, 1);
});

test('degraded processing must not be Eligible', async () => {
    const degraded = mechanicalCanonical({
        executionStatus: 'completed_with_degradation',
    });

    const outputs = await executeWith([degraded]);

    assert.equal(outputs[3].length, 0);
    assert.equal(outputs[1].length, 0);
    assert.equal(outputs[2].length, 1);
    assert.deepEqual(outputs[2][0].pairedItem, { item: 0 });
    assert.deepEqual(outputs[2][0].json, degraded);
});
test('four-output contract isolates Eligible from output zero', async () => {
    const eligible = mechanicalCanonical();

    const review = mechanicalCanonical({
        determination: 'partially_classified',
    });

    const hold = mechanicalCanonical({
        disposition: 'blocked',
    });

    const outputs = await executeWith([
        eligible, review, hold,
    ]);

    assert.equal(outputs.length, 4);

    assert.deepEqual(
        outputs.map((items) => items.length),
        [0, 1, 1, 1],
    );

    assert.deepEqual(outputs[1][0].pairedItem, { item: 1 });
    assert.deepEqual(outputs[2][0].pairedItem, { item: 2 });
    assert.deepEqual(outputs[3][0].pairedItem, { item: 0 });

    assert.deepEqual(outputs[1][0].json, review);
    assert.deepEqual(outputs[2][0].json, hold);
    assert.deepEqual(outputs[3][0].json, eligible);
});
test('invalid Canonical is isolated in mixed batch', async () => {
    const eligible = mechanicalCanonical();

    const review = mechanicalCanonical({
        determination: 'partially_classified',
    });

    const hold = mechanicalCanonical({
        disposition: 'blocked',
    });

    const invalid = mechanicalCanonical();
    delete invalid.governance.policy;

    const outputs = await executeWith([
        eligible, review, hold, invalid,
    ]);

    assert.equal(outputs.length, 4);
    assert.deepEqual(
        outputs.map((items) => items.length),
        [1, 1, 1, 1],
    );

    assert.deepEqual(outputs[0][0].pairedItem, { item: 3 });
    assert.deepEqual(outputs[1][0].pairedItem, { item: 1 });
    assert.deepEqual(outputs[2][0].pairedItem, { item: 2 });
    assert.deepEqual(outputs[3][0].pairedItem, { item: 0 });

    assert.equal(
        Object.hasOwn(outputs[0][0].json, 'governance'),
        false,
    );
});
test('unexpected internal exception must propagate', async () => {
    const valid = mechanicalCanonical();

    const node = new TitanGovernedReview();

    const context = {
        getInputData: () => {
            throw new Error('MECHANICAL_INTERNAL_EXCEPTION');
        },
    };

    await assert.rejects(
        node.execute.call(context),
        /MECHANICAL_INTERNAL_EXCEPTION/,
    );
});
test('unexpected routing exception must propagate', async () => {
    const routing = require(
        '../dist/nodes/TitanSupport/GovernedReviewRouting.js'
    );

    const original = routing.routeGovernedResponse;

    try {
        routing.routeGovernedResponse = () => {
            throw new Error('MECHANICAL_ROUTING_EXCEPTION');
        };

        await assert.rejects(
            executeWith([mechanicalCanonical()]),
            /MECHANICAL_ROUTING_EXCEPTION/,
        );
    } finally {
        routing.routeGovernedResponse = original;
    }
});