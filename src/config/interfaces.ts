import {AxiosRequestConfig} from 'axios';

export interface HttpClient {
    get<T>(url: string, config?: AxiosRequestConfig): Promise<T>;
}

export interface Logger {
    error(message: string, context?: Record<string, unknown>): void;
    warn(message: string, context?: Record<string, unknown>): void;
    info(message: string, context?: Record<string, unknown>): void;
    debug(message: string, context?: Record<string, unknown>): void;
    fatal(message: string, context?: Record<string, unknown>): void;
}

// Paths are relative to the app's storage folder. upload() returns the image's public URL.
export interface ImageStorage {
    upload(image: Buffer, path: string): Promise<string>;
    delete(path: string): Promise<void>;
}

export interface ImageProcessor {
    toAvatar(image: Buffer): Promise<Buffer>;
}
