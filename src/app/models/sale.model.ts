export interface SaleResponse {
    id: number;
    saleDate: string;
    customerName: string;
    items: SaleItemResponse[];
    total: number;
}

export interface SaleRequest {
    idCustomer: number;
    items: SaleItemRequest[];
}

export interface SaleItemResponse{
    videogameId: number;
    videogameTitle: string;
    quantity: number;
    unitPrice: number;
    subtotal: number;
}

export interface SaleItemRequest{
    videogameId: number;
    quantity: number;
}