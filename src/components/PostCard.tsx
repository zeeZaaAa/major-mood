import React, { useState, useEffect, useRef } from 'react';
import type { Post } from '../models/post.model';
import { formatDate } from '../utils/format-date';
import { useAuth } from '../contexs/auth.contex';
import heartOutline from '../assets/heart.svg';
import heartFilled from '../assets/red-heart.svg';

interface PostCardProps {
    post: Post;
    onAddReaction: (postId: string) => void;
    onReportPost?: (postId: string) => void;
    onUpdatePost?: (postId: string, caption: string, moodType: string) => void;
    onDeletePost?: (postId: string) => void;
}

const PostCard: React.FC<PostCardProps> = ({
    post,
    onAddReaction,
    onReportPost,
    onUpdatePost,
    onDeletePost,
}) => {
    const { user } = useAuth();
    const [liked, setLiked] = useState<boolean>(post.isLiked ?? false);
    const [isMenuOpen, setIsMenuOpen] = useState<boolean>(false);

    const menuRef = useRef<HTMLDivElement | null>(null);

    const isOwner = user && post.user && (user?._id === post.user.toString() || user?._id === post.user.toString());

    function handleAddReaction(postId: string) {
        setLiked(!liked);
        onAddReaction(postId);
    }

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setIsMenuOpen(false);
            }
        }
        if (isMenuOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [isMenuOpen]);

    return (
        <article className="bg-white rounded-2xl border border-orange-100/80 p-6 shadow-sm hover:shadow-md transition-all duration-200 relative">

            <div className="flex items-center justify-between gap-4 mb-4 pr-6">
                <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="px-2.5 py-1 rounded-lg bg-orange-50 text-orange-600 text-xs font-semibold uppercase tracking-wider capitalize">
                        {post.moodType}
                    </span>
                    <span className="text-xs text-gray-400 font-medium">
                        {post.faculty_name} • <span className="text-gray-300">{post.curriculum_name}</span>
                    </span>
                </div>
                <time className="text-xs text-gray-400 shrink-0">{formatDate(post.createdAt)}</time>
            </div>

            <div className="absolute top-5 right-5" ref={menuRef}>
                <button
                    onClick={() => setIsMenuOpen(!isMenuOpen)}
                    className="p-1.5 text-gray-400 hover:text-orange-500 rounded-xl transition-all duration-150 active:scale-95"
                    aria-label="Toggle post options"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.75a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5ZM12 12.75a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5ZM12 18.75a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5Z" />
                    </svg>
                </button>

                {isMenuOpen && (
                    <div className="absolute right-0 mt-1.5 w-44 bg-white rounded-xl border border-orange-100/80 shadow-lg py-1.5 z-10 animate-in fade-in slide-in-from-top-2 duration-100">

                        {!isOwner && (
                            <button
                                onClick={() => { onReportPost?.(post._id); setIsMenuOpen(false); }}
                                className="w-full text-left px-3.5 py-2 text-xs font-medium text-gray-600 hover:bg-orange-50/50 hover:text-orange-600 flex items-center gap-2 transition-colors"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5"><path strokeLinecap="round" strokeLinejoin="round" d="M3 3v1.5M3 21v-6m0 0l2.77-.693a9 9 0 0 1 6.208.682l.108.054a9 9 0 0 0 6.086.71l3.114-.732a4.859 4.859 0 0 0 3.418-4.485V6.308c0-2.387-1.864-4.52-4.282-4.287l-4.541.44a9 9 0 0 1-5.701-.583L10.23 1.142a9 9 0 0 0-5.83-.622L3 1.152V3" /></svg>
                                <span>Report to admin</span>
                            </button>
                        )}

                        {isOwner && (
                            <>
                                <button
                                    onClick={() => { onUpdatePost?.(post._id, post.caption, post.moodType); setIsMenuOpen(false); }}
                                    className="w-full text-left px-3.5 py-2 text-xs font-medium text-gray-600 hover:bg-orange-50/50 flex items-center gap-2 transition-colors"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5"><path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L6.832 19.82a4.5 4.5 0 0 1-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 0 1 1.13-1.897L16.863 4.487Zm0 0L19.5 7.125" /></svg>
                                    <span>Update post</span>
                                </button>

                                <button
                                    onClick={() => { onDeletePost?.(post._id); setIsMenuOpen(false); }}
                                    className="w-full text-left px-3.5 py-2 text-xs font-medium text-red-500 hover:text-red-600 flex items-center gap-2 transition-colors"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5"><path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.34 9m-4.78 0L9 9m4.77-3.52 1.11 4.17m3.8-4.17-.42 1.57M4.5 18.06V6.3a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v11.76a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2Zm3-13.56h9.5" /></svg>
                                    <span>Delete the post</span>
                                </button>
                            </>
                        )}
                    </div>
                )}
            </div>

            <p className="text-gray-700 text-base leading-relaxed break-words mb-5 whitespace-pre-wrap">
                {post.caption}
            </p>

            <div className="pt-4 border-t border-gray-50 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => handleAddReaction(post._id)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm transition-all active:scale-95 hover:bg-gray-50"
                    >
                        <img
                            src={liked ? heartFilled : heartOutline}
                            alt={liked ? "red heart icon" : "heart outline icon"}
                            className="w-5 h-5 transition-transform duration-200"
                        />
                        <span className={`text-xs font-medium ${liked ? 'text-red-600' : 'text-gray-500'}`}>
                            {post.reactionsCount}
                        </span>
                    </button>
                </div>

                <span className="text-[11px] font-medium tracking-wide text-gray-300 uppercase">
                    Anonymous Student
                </span>
            </div>
        </article>
    );
};

export default PostCard;