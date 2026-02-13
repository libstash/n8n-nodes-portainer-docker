import type { OpenAPIV3 } from 'openapi-types';
import { OperationHandler, OperationsMutator, ParsedOperationOutput } from './OperationHandler';

export { ParsedOperationOutput };

export class OperationMutatorPipeline implements OperationsMutator {
	constructor(private readonly mutators: OperationsMutator[]) {}

	apply(output: ParsedOperationOutput, operation: OpenAPIV3.OperationObject): void {
		for (const mutator of this.mutators) {
			mutator.apply(output, operation);
		}
	}
}

export class OperationHandlerRegistry extends OperationMutatorPipeline {
	private readonly mutatorsByOperationId = new Map<string, OperationHandler>();

	constructor(mutators: OperationHandler[]) {
		// We still pass mutators to the base class, but override apply
		super(mutators);
		for (const mutator of mutators) {
			this.mutatorsByOperationId.set(mutator.operationId, mutator);
		}
	}

	override apply(output: ParsedOperationOutput, operation: OpenAPIV3.OperationObject): void {
		const operationId = operation.operationId;
		if (!operationId) return;
		const mutator = this.mutatorsByOperationId.get(operationId);
		mutator?.apply(output, operation);
	}
}
