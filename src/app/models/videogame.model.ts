export interface Videogame{
    id: number;
    title: string;
    platform: string;
    category: string;
    price: number;
    stock: number;
    releaseDate: string;
    developerName?: string;
}