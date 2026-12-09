export interface SaleResponse {
    id: number;
    saleDate: string;
    customerName: string;
    videogameTitles: string[];
    total: number;
}

export interface SaleRequest {
    customerId: number;
    videogamesId: number[];
}