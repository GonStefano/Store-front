export interface DeveloperResponse {
    id: number;
    name: string;
    country: string;
    website: string;
    gameTitles: string[];
}

export interface DeveloperRequest {
    name: string;
    country: string;
    website: string;
}