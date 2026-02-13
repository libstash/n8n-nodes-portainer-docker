import {
	type IDataObject,
	type IExecuteFunctions,
	type ILoadOptionsFunctions,
	type JsonObject,
	type IHttpRequestMethods,
	type IHttpRequestOptions,
	NodeApiError,
} from 'n8n-workflow';

export async function portainerApiRequest(
	this: IExecuteFunctions | ILoadOptionsFunctions,
	method: IHttpRequestMethods,
	url: string | undefined = undefined,

	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	body: any = {},
	qs: IDataObject = {},
	option: IDataObject = {},
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
): Promise<any> {
	const credentials = await this.getCredentials('portainerApi');

	const options: IHttpRequestOptions = {
		headers: {
			'X-API-Key': credentials.accessToken,
		},
		method,
		qs,
		body,
		url: `${credentials.url}${url}`,
		json: true,
	};

	if (Object.keys(body as IDataObject).length === 0) {
		delete options.body;
	}

	if (Object.keys(option).length !== 0) {
		Object.assign(options, option);
	}

	try {
		return await this.helpers.httpRequest(options);
	} catch (error) {
		throw new NodeApiError(this.getNode(), error as JsonObject);
	}
}
