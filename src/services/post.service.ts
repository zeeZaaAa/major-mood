import { api } from "../api/axios";
import type { Post } from "../models/post.model";

export interface FetchPostsParams {
    faculty?: string;
    mood?: string | null;
    year?: string;
    month?: string;
    day?: string;
    onlyUser?: boolean;
    before?: string | null;
    since?: string | null;
    limit?: number;
}

export interface FetchPostsResponse {
    posts: Post[];
    meta: {
        hasMore: boolean;
        nextCursor: string | null;
        limit: number;
    };
}

export interface ReportPostResponse {
    success: boolean;
    message: string;
    reportsCount: number;
}

export interface FetchReportedPostsParams {
    page: number;
    limit: number;
}

export interface ReporterDetails {
    _id: string;
    reportedAt: string;
    reason: string;
    user: {
        _id: string;
        name: string;
        email: string;
    };
}

export interface PostOwnerDetails {
    _id: string;
    name: string;
    email: string;
    faculty_name: string;
}

export interface FetchReportedPostsResponse {
    posts: (Post & { 
        reportersCount: number; 
        reporters: ReporterDetails[]; 
        postOwner: PostOwnerDetails;
    })[];
    totalPages: number;
    currentPage: number;
    totalItems: number;
}

export interface AdminBanPostResponse {
    success: boolean;
    message: string;
}

export const postApi = {
    getFeed: async (params: FetchPostsParams): Promise<FetchPostsResponse> => {
        const response = await api.get('/post/feed', { params });
        return response.data;
    },

    create: async (postData: { moodType: string; caption?: string; faculty_name: string; curriculum_name: string }): Promise<Post> => {
        const response = await api.post('/post/create', postData);
        return response.data.post || response.data;
    },

    update: async (postId: string, updateData: { moodType?: string; caption?: string }): Promise<Post> => {
        const response = await api.patch(`/post/${postId}`, updateData);
        return response.data.post;
    },

    toggleReaction: async (postId: string): Promise<{ reactionsCount: number; isLiked: boolean }> => {
        const response = await api.post(`/post/${postId}/react`);
        return {
            reactionsCount: response.data.reactionsCount,
            isLiked: response.data.isLiked
        };
    },

    delete: async (postId: string): Promise<void> => {
        await api.delete(`/post/${postId}`);
    },

    report: async (postId: string, reason: string): Promise<ReportPostResponse> => {
        const response = await api.post(`/post/${postId}/report`, { reason });
        return response.data;
    },

    getReportedPosts: async (params: FetchReportedPostsParams): Promise<FetchReportedPostsResponse> => {
        const response = await api.get('/post/reported-posts', { params });
        return response.data;
    },

    banPost: async (postId: string): Promise<AdminBanPostResponse> => {
        const response = await api.patch(`/post/${postId}/ban`);
        return response.data;
    }
};