import { INodeProperties } from 'n8n-workflow';
import { OpenAPIV3 } from 'openapi-types';
import { OperationsCollector, OperationContext } from '@devlikeapro/n8n-openapi-node';
import { OperationMutatorPipeline } from './OperationMutators';

export class MutatingOperationsCollector extends OperationsCollector {
	protected static mutators: OperationMutatorPipeline = new OperationMutatorPipeline([]);

	protected getMutators(): OperationMutatorPipeline {
		return (this.constructor as typeof MutatingOperationsCollector).mutators;
	}

	protected parseOperation(
		operation: OpenAPIV3.OperationObject,
		context: OperationContext,
	): {
		option: {
			name: string;
			value: string;
			action: string;
			description: string;
			routing: { request: { method: string; url: string } };
		};
		fields: INodeProperties[];
	} {
		const output = super.parseOperation(operation, context);

		const environmentIdIndex = output.fields.findIndex((field) => field.name === 'environmentId');

		if (environmentIdIndex !== -1) {
			output.fields[environmentIdIndex] = {
				...output.fields[environmentIdIndex],
				type: 'options',
				default: '',
				typeOptions: {
					loadOptionsMethod: 'getEndpoints',
				},
			};
		}

		this.getMutators().apply(output, operation);

		// log(MutatingOperationsCollector.registry);

		return output;
	}
}
