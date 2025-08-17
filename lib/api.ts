import { 
  LoginRequest, 
  LoginResponse, 
  RegisterRequest, 
  Channel, 
  ChannelWithVideos,
  CreateChannelRequest,
  UpdateChannelRequest,
  CreateVideoRequest
} from '@/types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

class ApiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
    this.name = 'ApiError';
  }
}

const apiRequest = async <T>(
  endpoint: string,
  options: RequestInit = {},
  includeClientId = true
): Promise<T> => {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (includeClientId) {
    const clientId = localStorage.getItem('clientId');
    if (clientId) {
      headers['clientId'] = clientId;
    }
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    throw new ApiError(`HTTP error! status: ${response.status}`, response.status);
  }

  // Some endpoints return no content
  if (response.status === 204 || response.headers.get('content-length') === '0') {
    return {} as T;
  }

  try {
    return await response.json();
  } catch {
    return {} as T;
  }
};

export const authApi = {
  login: (data: LoginRequest): Promise<LoginResponse> =>
    apiRequest<LoginResponse>('/api/clients/login', {
      method: 'POST',
      body: JSON.stringify(data),
    }, false),

  register: (data: RegisterRequest): Promise<void> =>
    apiRequest<void>('/api/clients/register', {
      method: 'POST',
      body: JSON.stringify(data),
    }, false),
};

export const channelsApi = {
  list: (): Promise<Channel[]> =>
    apiRequest<Channel[]>('/api/channels'),

  create: (data: CreateChannelRequest): Promise<void> =>
    apiRequest<void>('/api/channels', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  get: (channelUuid: string): Promise<ChannelWithVideos> =>
    apiRequest<ChannelWithVideos>(`/api/channels/${channelUuid}/channel`),

  update: (channelUuid: string, data: UpdateChannelRequest): Promise<void> =>
    apiRequest<void>(`/api/channels/${channelUuid}/channel`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  delete: (channelUuid: string): Promise<void> =>
    apiRequest<void>(`/api/channels/${channelUuid}/channel`, {
      method: 'DELETE',
    }),
};

export const videosApi = {
  create: (channelUuid: string, data: CreateVideoRequest): Promise<void> =>
    apiRequest<void>(`/api/videos/${channelUuid}/channel`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  delete: (channelUuid: string, videoUuid: string): Promise<void> =>
    apiRequest<void>(`/api/videos/${channelUuid}/channel/${videoUuid}/video`, {
      method: 'DELETE',
    }),
};

export const reportsApi = {
  download: async (): Promise<void> => {
    const clientId = localStorage.getItem('clientId');
    if (!clientId) {
      throw new ApiError('No client ID found', 401);
    }

    const response = await fetch(`${API_BASE_URL}/api/reports`, {
      method: 'GET',
      headers: {
        clientId: clientId,
      },
    });

    if (!response.ok) {
      throw new ApiError(`HTTP error! status: ${response.status}`, response.status);
    }

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'reports.zip';
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  },
};