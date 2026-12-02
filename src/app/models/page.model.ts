export interface PageMetada{
    size: number;
    number: number;
    totalElements: number;
    totalPages: number;
}

export interface PageResponse<T> {
    content: T[];
    page: PageMetada;
}

export interface PageQuery {
    page?: number;
    size?: number;
    sort?: string;
}