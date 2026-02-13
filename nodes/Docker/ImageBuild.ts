import {
	IDataObject,
	IExecuteSingleFunctions,
	IHttpRequestOptions,
	INodeExecutionData,
} from 'n8n-workflow';
// import { OpenAPIV3 } from 'openapi-types';
import tar from 'tar-stream';
import { Readable } from 'stream';
import { type ParsedOperationOutput } from '../OperationMutators';
import { BaseOperationHandler } from '../OperationHandler';
// import { log } from '../helpers';

export class ImageBuild extends BaseOperationHandler {
	readonly operationId = 'ImageBuild';

	apply(output: ParsedOperationOutput): void {
		// apply(output: ParsedOperationOutput, operation: OpenAPIV3.OperationObject): void {

		output.fields = output.fields.filter(
			(field) =>
				!field.displayName.includes(
					"There's no body available for request, kindly use HTTP Request node to send body",
				),
		);

		output.fields = output.fields.map((field) => {
			if (field.routing?.send?.type === 'query') {
				field.routing.send.value = `={{ String($value) === '${field.default}' ? undefined : $value }}`;
			}
			return field;
		});

		// log(output.fields);

		output.fields.push({
			displayName: 'Dockerfile',
			name: 'Dockerfile',
			type: 'string',
			typeOptions: {
				rows: 6,
			},
			default: 'FROM nginx:alpine',
			description: 'Dockerfile content',
			routing: {
				send: {
					type: 'body',
					property: 'Dockerimage',
					value: '={{ $value }}',
					preSend: [imageBuild],
				},
				output: {
					postReceive: [parseOutput],
				},
			},
		});
	}
}

interface RequestBody {
	Dockerimage: string;
}

async function imageBuild(
	this: IExecuteSingleFunctions,
	requestOptions: IHttpRequestOptions,
): Promise<IHttpRequestOptions> {
	const dockerimage = (requestOptions?.body as RequestBody)?.Dockerimage;
	if (!dockerimage) {
		throw new Error('Dockerfile content is missing');
	}

	const pack = tar.pack();
	pack.entry({ name: 'Dockerfile' }, dockerimage);
	pack.finalize();

	const chunks: Buffer[] = [];
	for await (const chunk of Readable.from(pack)) {
		chunks.push(chunk);
	}

	requestOptions.body = Buffer.concat(chunks);

	return requestOptions;
}

async function parseOutput(
	this: IExecuteSingleFunctions,
	items: INodeExecutionData[],
	// response: IN8nHttpFullResponse,
): Promise<INodeExecutionData[]> {
	return items.map((item) => {
		if (!item?.json) {
			return item;
		}

		item.json = (item.json as unknown as string)
			.split('\r\n')
			.filter(Boolean)
			.map((output) => {
				try {
					return JSON.parse(output);
				} catch {
					return output;
				}
			}) as unknown as IDataObject;

		return item;
	});
}
