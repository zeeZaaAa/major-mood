export interface Post {
    _id: string;
    user: string;
    moodType: string;
    caption: string;
    faculty_name: string;
    curriculum_name: string;
    reactionsCount: number;
    createdAt: string;
    isLiked: boolean;
}