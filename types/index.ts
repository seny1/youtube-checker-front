export interface Client {
  clientId: string;
}

export interface Channel {
  uuid: string;
  title: string;
  link: string;
  thematic: string;
}

export interface Video {
  uuid: string;
  title: string;
  link: string;
}

export interface ChannelWithVideos extends Channel {
  videos: Video[];
}

export interface LoginRequest {
  login: string;
  password: string;
}

export interface LoginResponse {
  clientId: string;
}

export interface RegisterRequest {
  name: string;
  surname: string;
  nickname: string;
  login: string;
  password: string;
}

export interface CreateChannelRequest {
  title: string;
  link: string;
  thematic: string;
}

export interface UpdateChannelRequest {
  title?: string;
  link?: string;
  thematic?: string;
}

export interface CreateVideoRequest {
  title: string;
  link: string;
}