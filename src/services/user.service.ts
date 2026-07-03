import { api } from "../api/axios";
import type { UserModel } from "../models/user.model";

export interface FetchBannedUsersParams {
    page: number;
    limit: number;
    search?: string;
}

export interface FetchBannedUsersResponse {
    users: UserModel[];
    totalPages: number;
    currentPage: number;
}

export interface AdminUserActionResponse {
    message: string;
}

export const userApi = {
    getBannedUsers: async (params: FetchBannedUsersParams): Promise<FetchBannedUsersResponse> => {
        const response = await api.get('/user/banned-users', { params });
        return response.data;
    },

    banUser: async (userId: string): Promise<AdminUserActionResponse> => {
        const response = await api.post(`/user/${userId}/ban`);
        return response.data;
    },

    unbanUser: async (userId: string): Promise<AdminUserActionResponse> => {
        const response = await api.post(`/user/${userId}/unban`);
        return response.data;
    }
};