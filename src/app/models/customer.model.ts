export interface CustomerResponse{
    id: number;
    name: string;
    email: string;
    phoneNumber: string;
    registrationDate: string;
}

export interface CustomerRequest{
    name: string;
    email: string;
    phoneNumber: string;
}
