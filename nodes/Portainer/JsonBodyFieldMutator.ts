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

		if (requestBody.content?.['application/json']) {
			output.fields.push({
				displayName: 'Body',
				name: 'Body',
				type: 'json',
				default: defaultValue,
				description: `Request body: <a href="https://app.swaggerhub.com/apis/portainer/portainer-ce/${doc.info.version}#/custom_templates/${operation.operationId}">[documentation]</a>`,
				// description: `Request body: <a href="https://docs.docker.com/reference/api/engine/version/v1.47/#tag/${operationIdPrefix}/operation/${operation.operationId}">[documentation]</a>`,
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
