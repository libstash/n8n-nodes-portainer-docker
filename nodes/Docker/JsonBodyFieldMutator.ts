import type { OpenAPIV3 } from 'openapi-types';
import type { ParsedOperationOutput, OperationsMutator } from '../OperationHandler';
import * as doc from './openapi.json';

export class JsonBodyFieldMutator implements OperationsMutator {
	apply(output: ParsedOperationOutput, operation: OpenAPIV3.OperationObject): void {
		if (!operation.requestBody) {
			return;
		}

		// remove all fields that are required in the body
		output.fields = output.fields.filter((field) => field.routing?.send?.type !== 'body');

		// instead allow for complete body json to be set
		const requestBody = operation.requestBody as OpenAPIV3.RequestBodyObject;

		// const schema = requestBody.content?.['application/json']?.schema as OpenAPIV3.SchemaObject;
		// const defaultValue = schema?.example ? JSON.stringify(schema.example, null, 2) : '{}';
		const defaultValue = '{}';

		const operationIdPrefix = operation.operationId
			? operation.operationId.replace(/([A-Z][a-z]*)[A-Za-z0-9]*/, '$1')
			: '';

		if (requestBody.content?.['application/json']) {
			output.fields.push({
				displayName: 'Body',
				name: 'Body',
				type: 'json',
				default: defaultValue,
				description: `Request body: <a href="https://docs.docker.com/reference/api/engine/version/v${doc.info.version}/#tag/${operationIdPrefix}/operation/${operation.operationId}">[documentation]</a>`,
				routing: {
					request: {
						body: '={{ JSON.parse($value) }}',
					},
					send: {
						preSend: [],
					},
				},
			});
		}
	}
}
