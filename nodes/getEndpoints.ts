import { type ILoadOptionsFunctions, INodePropertyOptions } from 'n8n-workflow';
import { portainerApiRequest } from './portainerApiRequest';

export async function getEndpoints(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
	const returnData: INodePropertyOptions[] = [];

	const endpoints = (await portainerApiRequest.call(this, 'GET', '/api/endpoints')) as Array<{
		Name: string;
		Id: number;
	}>;
	for (const user of endpoints) {
		returnData.push({
			name: user.Name,
			value: user.Id,
		});
	}

	returnData.sort((a, b) => {
		if (a.name < b.name) {
			return -1;
		}
		if (a.name > b.name) {
			return 1;
		}
		return 0;
	});

	return returnData;
}
