export interface CreateUrlRequest {
  originalUrl: string;
  customAlias?: string;
  expiresAt?: string;
}

export interface CreateUrlResponse {
  success: boolean;
  message: string;

  data: {
    _id: string;
    originalUrl: string;
    shortCode: string;
    clickCount: number;
    lastAccessed: string | null;
    expiresAt: string | null;
    createdAt: string;
    updatedAt: string;
  };
}


export interface GetAllUrlResponse {
  success: boolean;
  message: string;
  data: {
    _id: string;
    originalUrl: string;
    shortCode: string;
    clickCount: number;
    lastAccessed: string | null;
    expiresAt: string | null;
    createdAt: string;
    updatedAt: string;
  }[];
}

export interface UpdateUrlRequest {
  originalUrl?: string;
  expiresAt?: string;
}

export interface UpdateUrlResponse {
  success: boolean;
  message: string;
  data: {
    _id: string;
    originalUrl: string;
    shortCode: string;
    clickCount: number;
    lastAccessed: string | null;
    expiresAt: string | null;
    createdAt: string;
    updatedAt: string;
  };
}

export interface DeleteUrlResponse {
  success: boolean;
  message: string;
}

export interface GetUrlStatsResponse {
  success: boolean;
  data: {
    originalUrl: string;
    shortCode: string;
    clickCount: number;
    leastAccessed: string | null;
  };
}