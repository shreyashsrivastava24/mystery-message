import { Message } from "@/model/User";
// success aur messages to honge hi honge baki optional ,typesafety mil jayegi and suggestions v
export interface ApiResponse{
    success: boolean;
    message: string;
    isAcceptingMessages?: boolean 
    messages? :Array<Message>
}