import {
    IDataObject,
    IExecuteFunctions,
    INodeExecutionData,
    INodeType,
    INodeTypeDescription,
    NodeOperationError,
} from 'n8n-workflow';

import {
    isAuthorizedAuditPair,
    ValidatedAuditPair,
} from '../TitanSupport/PairedAuditValidator';

// A deterministic validation and routing checkpoint, not an AI-agent tool.
// eslint-disable-next-line @n8n/community-nodes/node-usable-as-tool
export class TitanCustomerAudit implements INodeType {
    description: INodeTypeDescription = {
        displayName: 'Titan Customer Audit',
        name: 'titanCustomerAudit',
        icon: 'file:titan.svg',
        group: ['transform'],
        version: 1,
        description:
            'Validate and separate Titan Canonical and governed Customer Audit',
        defaults: {
            name: 'Titan Customer Audit',
        },
        inputs: ['main'],
        outputs: ['main', 'main'],
        outputNames: ['Canonical', 'Customer Audit'],
        properties: [],
    };

    async execute(
        this: IExecuteFunctions,
    ): Promise<INodeExecutionData[][]> {
        const items = this.getInputData();

        // Validate the entire batch first. An invalid pair must not
        // release any earlier item into downstream workflow branches.
        for (let i = 0; i < items.length; i++) {
            if (!isAuthorizedAuditPair(items[i].json)) {
                throw new NodeOperationError(
                    this.getNode(),
                    'Titan Customer Audit requires a valid, same-execution authorised Canonical and Audit pair.',
                    { itemIndex: i },
                );
            }
        }

        const outputs: INodeExecutionData[][] = [[], []];

        for (let i = 0; i < items.length; i++) {
            const pair = items[i].json as unknown as ValidatedAuditPair;

            outputs[0].push({
                json: pair.canonical as IDataObject,
                pairedItem: { item: i },
            });

            outputs[1].push({
                json: pair.customer_audit as IDataObject,
                pairedItem: { item: i },
            });
        }

        return outputs;
    }
}
