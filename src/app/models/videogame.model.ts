export interface VideogameResponse{
    id: number;
    title: string;
    platform: string;
    category: string;
    price: number;
    stock: number;
    releaseDate: string;
    developerName?: string;
}

export interface VideogameRequest{
    title: string;
    platform: string;
    category: string;
    price: number;
    stock: number;
    releaseDate: string;
    developerId: number;
}