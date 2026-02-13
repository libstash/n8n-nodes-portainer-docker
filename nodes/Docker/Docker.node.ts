import type { INodeProperties, INodeType, INodeTypeDescription } from 'n8n-workflow';
import { N8NPropertiesBuilder, N8NPropertiesBuilderConfig } from '@devlikeapro/n8n-openapi-node';
import * as doc from './openapi.json';

import { JsonBodyFieldMutator } from './JsonBodyFieldMutator';
import { ImageBuild } from './ImageBuild';
import { getEndpoints } from '../getEndpoints';
import { MutatingOperationsCollector } from '../MutatingOperationsCollector';
import { OperationHandlerRegistry, OperationMutatorPipeline } from '../OperationMutators';

class DockerOperationsCollector extends MutatingOperationsCollector {
	protected static override mutators = new OperationMutatorPipeline([
		new JsonBodyFieldMutator(),
		new OperationHandlerRegistry([new ImageBuild()]),
	]);
}

const config: N8NPropertiesBuilderConfig = { OperationsCollector: DockerOperationsCollector };
const parser = new N8NPropertiesBuilder(doc, config);
const properties = parser.build();

const portainerEndpoint: INodeProperties = {
	displayName: 'EndpointID Name or ID',
	name: 'endpointId',
	type: 'options',
	default: '',
	description:
		'The endpointId which will use to access. Choose from the list, or specify an ID using an <a href="https://docs.n8n.io/code/expressions/">expression</a>.',
	typeOptions: {
		loadOptionsMethod: 'getEndpoints',
	},
	required: true,
};

export class Docker implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Docker',
		name: 'docker',
		icon: 'file:../../icons/docker.svg',
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description: 'Interact with Docker via Portainer API',
		defaults: {
			name: 'Docker',
		},
		inputs: ['main'],
		outputs: ['main'],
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
			baseURL: "={{$credentials.url}}/api/endpoints/{{$parameter['endpointId']}}/docker",
		},
		properties: [portainerEndpoint, ...properties],
		usableAsTool: true,
	};
	methods = {
		loadOptions: {
			getEndpoints,
		},
	};
}
