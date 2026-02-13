import type {
	IAuthenticateGeneric,
	Icon,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class PortainerApi implements ICredentialType {
	name = 'portainerApi';

	displayName = 'Portainer API';

	icon: Icon = 'file:../icons/portainer.svg';

	documentationUrl = 'https://app.swaggerhub.com/apiproxy/registry/portainer/portainer-ce/2.33.5';

	properties: INodeProperties[] = [
		{
			displayName: 'Server URL',
			name: 'url',
			placeholder: 'http://portainer.local',
			type: 'string',
			default: 'http://portainer.local',
			required: true,
		},
		{
			displayName: 'Access Token',
			name: 'accessToken',
			type: 'string',
			typeOptions: { password: true },
			default: '',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				'X-API-Key': '={{$credentials?.accessToken}}',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: '={{$credentials.url}}/api',
			url: '/system/info',
			method: 'GET',
		},
	};
}
