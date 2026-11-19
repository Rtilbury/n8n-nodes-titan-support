const test = require('node:test');
const assert = require('node:assert/strict');

const { TitanShareable } = require(
    '../dist/nodes/TitanShareable/TitanShareable.node.js'
);
const fixture = require('./fixtures/customer-audit-authorized-pair.json');

function execution(items) {
    return {
        getInputData: () => items.map(json => ({ json })),
        getNode: () => ({
            name: 'Titan Shareable',
            type: 'titanShareable',
        }),
    };
}

test('Shareable rejects malformed Canonical', async () => {
    await assert.rejects(
        new TitanShareable().execute.call(execution([{}])),
        /valid Titan Canonical/,
    );
});

test('Shareable rejects Customer Audit and paired envelopes', async () => {
    const node = new TitanShareable();
    await assert.rejects(
        node.execute.call(execution([fixture.customer_audit])),
    );
    await assert.rejects(
        node.execute.call(execution([fixture])),
    );
});

test('Shareable emits branded status only, without private content', async () => {
    const result = await new TitanShareable().execute.call(
        execution([fixture.canonical]),
    );
    assert.equal(result.length, 1);
    assert.equal(result[0].length, 1);

    const shared = result[0][0].json;
    assert.equal(shared.attribution_url, 'https://titan-api.com');
    assert.match(shared.share_html, /href="https:\/\/titan-api\.com"/);
    assert.match(shared.share_markdown, /Analysis by Titan/);
    assert.match(shared.share_text, /Governance:/);

    const rendered = JSON.stringify(shared);
    assert.ok(!rendered.includes(fixture.canonical.identity.request_id));
    assert.ok(!rendered.includes(fixture.canonical.identity.response_id));
    assert.ok(!rendered.includes('customer_audit'));
    assert.deepEqual(result[0][0].pairedItem, { item: 0 });
});
