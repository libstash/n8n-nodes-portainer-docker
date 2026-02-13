/* eslint-disable */
import fs from 'fs';
import { IExecuteSingleFunctions, IHttpRequestOptions } from 'n8n-workflow';

const LOG_FILE_PATH = '/home/node/custom/n8n-nodes-portainer-docker/log.txt';
export function log(value: unknown) {
	// const content = value as string;
	const content = JSON.stringify(value, null, 2);

	try {
		const { size } = fs.statSync(LOG_FILE_PATH);
		if (size > 0) return;

		fs.appendFileSync(LOG_FILE_PATH, content, {
			encoding: 'utf8',
			flag: 'a',
		});
	} catch (error: any) {
		if (error?.code === 'ENOENT') {
			// File does not exist: create it
			fs.writeFileSync(LOG_FILE_PATH, content, { encoding: 'utf8' });
			return;
		}

		// Last-resort fallback
		console.error('Failed to write log file:', error);
	}
}

export async function logPreSend(
	this: IExecuteSingleFunctions,
	requestOptions: IHttpRequestOptions,
): Promise<IHttpRequestOptions> {
	log(requestOptions.body);
	return requestOptions;
}
