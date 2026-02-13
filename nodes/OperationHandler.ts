import type { OpenAPIV3 } from 'openapi-types';
import type { OperationsCollector } from '@devlikeapro/n8n-openapi-node';

export type ParsedOperationOutput = ReturnType<OperationsCollector['parseOperation']>;

export interface OperationsMutator {
	/** Mutate output fields/routing/etc for this operation */
	apply(output: ParsedOperationOutput, operation: OpenAPIV3.OperationObject): void;
}

export interface OperationHandler extends OperationsMutator {
	/** OpenAPI operationId this handler applies to */
	readonly operationId: string;
}

export abstract class BaseOperationHandler implements OperationHandler {
	abstract readonly operationId: string;
	abstract apply(output: ParsedOperationOutput, operation: OpenAPIV3.OperationObject): void;
}
