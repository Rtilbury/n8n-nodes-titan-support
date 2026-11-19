import {
    IDataObject,
    IExecuteFunctions,
    INodeExecutionData,
    INodeType,
    INodeTypeDescription,
    NodeOperationError,
} from 'n8n-workflow';

import { isCanonicalResponse } from '../TitanSupport/CanonicalValidator';

const TITAN_URL = 'https://titan-api.com';

const escapeHtml = (value: string): string =>
    value.replace(/[&<>"']/g, (character) => {
        const entities: Record<string, string> = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;',
        };
        return entities[character];
    });

// Deterministic formatter only; it cannot grant publication authority.
// eslint-disable-next-line @n8n/community-nodes/node-usable-as-tool
export class TitanShareable implements INodeType {
    description: INodeTypeDescription = {
        displayName: 'Titan Shareable',
        name: 'titanShareable',
        icon: 'file:titan.svg',
        group: ['transform'],
        version: 1,
        description:
            'Prepare a branded, conservative summary from governed Canonical',
        defaults: {
            name: 'Titan Shareable',
        },
        inputs: ['main'],
        outputs: ['main'],
        properties: [],
    };

    async execute(
        this: IExecuteFunctions,
    ): Promise<INodeExecutionData[][]> {
        const items = this.getInputData();

        // Reject the whole batch before producing any share representation.
        for (let i = 0; i < items.length; i++) {
            if (!isCanonicalResponse(items[i].json)) {
                throw new NodeOperationError(
                    this.getNode(),
                    'Shareable requires an unmodified valid Titan Canonical v1.0.0 response.',
                    { itemIndex: i },
                );
            }
        }

        const output: INodeExecutionData[] = [];

        for (let i = 0; i < items.length; i++) {
            const canonical = items[i].json as IDataObject;
            const intelligence = canonical.intelligence as IDataObject;
            const governance = canonical.governance as IDataObject;

            // Schema-controlled values only. Never copy evidence,
            // identifiers, private Audit or free-text diagnostic content.
            const determination = intelligence.determination as string;
            const disposition = governance.disposition as string;

            const text = [
                'Titan Governed Analysis',
                `Determination: ${determination}`,
                `Governance: ${disposition}`,
                'This is a governed status summary, not a full diagnostic report.',
                `Analysis by Titan - ${TITAN_URL}`,
            ].join('\\n');

            const markdown = [
                '**Titan Governed Analysis**',
                `Determination: ${determination}`,
                `Governance: ${disposition}`,
                'This is a governed status summary, not a full diagnostic report.',
                `[Analysis by Titan](${TITAN_URL})`,
            ].join('\\n\\n');

            const html = [
                '<div>',
                '<strong>Titan Governed Analysis</strong>',
                `<p>Determination: ${escapeHtml(determination)}</p>`,
                `<p>Governance: ${escapeHtml(disposition)}</p>`,
                '<p>This is a governed status summary, not a full diagnostic report.</p>',
                `<p><a href="${TITAN_URL}">Analysis by Titan</a></p>`,
                '</div>',
            ].join('');

            output.push({
                json: {
                    share_text: text,
                    share_markdown: markdown,
                    share_html: html,
                    attribution_url: TITAN_URL,
                },
                pairedItem: { item: i },
            });
        }

        return [output];
    }
}
