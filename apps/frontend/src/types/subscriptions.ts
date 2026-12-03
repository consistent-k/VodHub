export interface SourceSubscription {
    id: string;
    name: string;
    url: string;
    intervalHours: number;
    lastAttempt?: number;
    lastSuccess?: number;
    error?: string;
}
