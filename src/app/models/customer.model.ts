export interface CustomerResponse{
    name: string;
    email: string;
    phoneNumber: string;
}

export interface CustomerRequest{
    id: number;
    name: string;
    email: string;
    phoneNumber: string;
    registrationDate: string;
}
