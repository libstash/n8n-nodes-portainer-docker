import type { INodeType, INodeTypeDescription } from 'n8n-workflow';
import { NodeConnectionTypes } from 'n8n-workflow';

import { N8NPropertiesBuilder, N8NPropertiesBuilderConfig } from '@devlikeapro/n8n-openapi-node';
import * as doc from './openapi.json';
import { MutatingOperationsCollector } from '../MutatingOperationsCollector';
import { OperationMutatorPipeline } from '../OperationMutators';
import { getEndpoints } from '../getEndpoints';
import { JsonBodyFieldMutator } from './JsonBodyFieldMutator';

class PortainerOperationsCollector extends MutatingOperationsCollector {
	protected static override mutators = new OperationMutatorPipeline([new JsonBodyFieldMutator()]);
}

const config: N8NPropertiesBuilderConfig = { OperationsCollector: PortainerOperationsCollector };
const parser = new N8NPropertiesBuilder(doc, config);
const properties = parser.build();

export class Portainer implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Portainer',
		name: 'portainer',
		icon: 'file:../../icons/portainer.svg',
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description: 'Interact with Portainer via Portainer API',
		defaults: {
			name: 'Portainer',
		},
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [
			{
				name: 'portainerApi',
				required: true,
			},
		],
		requestDefaults: {
			headers: {
				Accept: 'application/json',
				'Content-Type': 'application/json',
			},
			baseURL: '={{$credentials.url}}/api',
		},
		properties: properties,
		usableAsTool: true,
	};
	methods = {
		loadOptions: {
			getEndpoints,
		},
	};
}
