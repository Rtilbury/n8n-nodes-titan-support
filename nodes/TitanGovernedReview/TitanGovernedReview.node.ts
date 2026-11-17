import {
    IExecuteFunctions,
    INodeExecutionData,
    INodeType,
    INodeTypeDescription,

} from 'n8n-workflow';

import { isCanonicalResponse } from '../TitanSupport/CanonicalValidator';

import {
    GovernedRoutingInput,
    routeGovernedResponse,
} from '../TitanSupport/GovernedReviewRouting';

// Governed Review is a deterministic workflow checkpoint, not an AI-agent tool.
// eslint-disable-next-line @n8n/community-nodes/node-usable-as-tool
export class TitanGovernedReview implements INodeType {
    description: INodeTypeDescription = {
        displayName: 'Titan Governed Review',
        name: 'titanGovernedReview',
        icon: 'file:titan.svg',
        group: ['transform'],
        version: 1,
        description:
            'Route validated Titan Canonical responses through governed workflow branches',
        defaults: {
            name: 'Titan Governed Review',
        },
        inputs: ['main'],
        outputs: ['main', 'main', 'main', 'main'],
        outputNames: ['Technical Failure', 'Review', 'Hold', 'Eligible'],
        properties: [],
    };

    async execute(
        this: IExecuteFunctions,
    ): Promise<INodeExecutionData[][]> {
        const items = this.getInputData();

        const outputs: INodeExecutionData[][] = [
            [],
            [],
            [],
            [],
        ];

        for (let i = 0; i < items.length; i++) {
            const canonical = items[i].json;

            if (!isCanonicalResponse(canonical)) {
                outputs[0].push({
                    json: {
                        error: 'INVALID_CANONICAL_RESPONSE',
                        message: 'Governed Review requires a valid Titan Canonical v1.0.0 response.',
                    },
                    pairedItem: {
                        item: i,
                    },
                });
                continue;
            }

            const route = routeGovernedResponse(
                canonical as unknown as GovernedRoutingInput,
            );

            const outputIndex =
                route === 'eligible' ? 3 :
                route === 'review' ? 1 : 2;

            outputs[outputIndex].push({
                json: canonical,
                pairedItem: {
                    item: i,
                },
            });
        }

        return outputs;
    }
}
