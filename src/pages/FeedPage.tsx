import React, { useState, useEffect, useCallback, useRef } from 'react';
import EditingPostModal from '../components/EditingPostModal';
import DateFilterModal from '../components/DateFilterModal';
import { useAuth } from '../contexs/auth.contex';
import { faculties } from '../constants/facilities.constant';
import PostCard from '../components/PostCard';
import { postApi } from '../services/post.service';
import type { Post } from '../models/post.model';
import ConfirmDeleteModal from '../components/ConfirmDeleteModal';
import ReportPostModal from '../components/ReportPostModal';

const FACULTIES = ['All Faculties', ...Object.keys(faculties)];
const MOODS = ['Stressed', 'Vibing', 'Anxious', 'Motivated', 'Exhausted', 'Happy'];
const MAX_POSTS_BUFFER = 100;

const FeedPage: React.FC = () => {
    const { user, isAuthenticated, loading: authLoading, logout } = useAuth();

    const [posts, setPosts] = useState<Post[]>([]);
    const [feedLoading, setFeedLoading] = useState<boolean>(false);
    const [hasMore, setHasMore] = useState<boolean>(true);

    const newestPostTimestampRef = useRef<string | null>(null);
    const oldestPostTimestampRef = useRef<string | null>(null);

    if (posts.length > 0) {
        newestPostTimestampRef.current = posts[0].createdAt;
        oldestPostTimestampRef.current = posts[posts.length - 1].createdAt;
    }

    const [selectedFaculty, setSelectedFaculty] = useState('All Faculties');
    const [selectedMood, setSelectedMood] = useState<string | null>(null);
    const [showOnlyMyPosts, setShowOnlyMyPosts] = useState<boolean>(false);
    const [dateFilters, setDateFilters] = useState({ year: '', month: '', day: '' });

    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDateModalOpen, setIsDateModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [isReportModalOpen, setIsReportModalOpen] = useState(false);

    const [currentPostCaption, setCurrentPostCaption] = useState<string>('');
    const [curentPostMood, setCurentPostMood] = useState<string>('');
    const [curentPostId, setCurentPostId] = useState<string>('');

    const observerTargetRef = useRef<HTMLDivElement | null>(null);

    const fetchFeed = useCallback(async (isInitialLoad: boolean = false) => {
        if (!isAuthenticated || !user || feedLoading) return;
        if (!isInitialLoad && !hasMore) return;

        try {
            setFeedLoading(true);

            const data = await postApi.getFeed({
                faculty: selectedFaculty,
                mood: selectedMood?.toLocaleLowerCase(),
                year: dateFilters.year,
                month: dateFilters.month,
                day: dateFilters.day,
                onlyUser: showOnlyMyPosts,
                since: isInitialLoad ? null : newestPostTimestampRef.current,
                before: isInitialLoad ? null : oldestPostTimestampRef.current,
                limit: 10
            });
            console.log(data)
            setPosts((prev) => {
                const merged = isInitialLoad ? data.posts : [...prev, ...data.posts];

                const uniquePosts = merged.filter(
                    (post, index, self) => self.findIndex((p) => p._id === post._id) === index
                );

                if (uniquePosts.length > MAX_POSTS_BUFFER) {
                    return uniquePosts.slice(uniquePosts.length - MAX_POSTS_BUFFER);
                }
                return uniquePosts;
            });

            setHasMore(data.meta.hasMore);
        } catch (error) {
            console.error(error);
        } finally {
            setFeedLoading(false);
        }
    }, [isAuthenticated, user, selectedFaculty, selectedMood, dateFilters, showOnlyMyPosts, hasMore, feedLoading]);

    useEffect(() => {
        setHasMore(true);
        fetchFeed(true);
    }, [selectedFaculty, selectedMood, dateFilters, showOnlyMyPosts]);

    useEffect(() => {
        const target = observerTargetRef.current;
        if (!target) return;

        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0].isIntersecting && hasMore && !feedLoading) {
                    fetchFeed(false);
                }
            },
            { threshold: 0.1, rootMargin: '200px' }
        );

        observer.observe(target);
        return () => observer.disconnect();
    }, [fetchFeed, hasMore, feedLoading]);

    if (authLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50/60 to-white">
                <div className="w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    if (!isAuthenticated || !user) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-white p-6 text-center">
                <div className="space-y-4">
                    <p className="text-gray-500">Please authenticate to join your campus department feed.</p>
                    <a href="/login" className="inline-block bg-orange-500 text-white px-5 py-2.5 rounded-xl text-sm font-medium">
                        Go to Login
                    </a>
                </div>
            </div>
        );
    }

    const handleCreatePost = async (newPostData: { moodType: string; caption?: string }) => {
        try {
            const freshPost = await postApi.create({
                moodType: newPostData.moodType,
                caption: newPostData.caption,
                faculty_name: user.faculty_name,
                curriculum_name: user.curriculum_name
            });

            setPosts((prev) => [freshPost, ...prev]);
        } catch (err) {
            console.error("Could not broadcast your mood parameters:", err);
        }
    };

    const handleAddReaction = async (postId: string) => {
        try {
            const { reactionsCount, isLiked } = await postApi.toggleReaction(postId);

            setPosts((prevPosts) =>
                prevPosts.map((post) => {
                    if (post._id === postId) {
                        return {
                            ...post,
                            reactionsCount,
                            isLiked
                        };
                    }
                    return post;
                })
            );
        } catch (err) {
            console.error("Unable to capture reaction payload:", err);
        }
    };

    const getDateBadgeLabel = () => {
        const { year, month, day } = dateFilters;
        if (day && month && year) return `${day}/${month}/${year}`;
        if (month && year) return `${month}/${year}`;
        if (year) return year;
        return 'Filter by Date';
    };

    const handleUpdatePost = async (newPostData: { moodType: string; caption?: string }) => {
        try {
            const data = await postApi.update(curentPostId, newPostData);
            setPosts(prev => prev.map(p => p._id === curentPostId ? { ...p, caption: data.caption, moodType: data.moodType } : p));
        } catch (err) {
            alert("Could not update post: Access Denied or Server Error.");
        } finally {
            setCurentPostId('');
            setCurrentPostCaption('');
            setCurentPostMood('');
        }
    };

    const handleDeletePost = async () => {
        try {
            await postApi.delete(curentPostId);
            setPosts(prev => prev.filter(p => p._id !== curentPostId));
        } catch (err) {
            alert("Could not delete post: Access Denied or Server Error.");
        } finally {
            setCurentPostId('');
        }
    };

    const handelEditClose = () => {
        setIsEditModalOpen(false);
        setCurentPostId('');
        setCurrentPostCaption('');
        setCurentPostMood('');
    }

    const openEditPost = (postId: string, caption: string, moodType: string) => {
        setCurrentPostCaption(caption);
        setCurentPostId(postId);
        setCurentPostMood(moodType);
        setIsEditModalOpen(true);
    }

    const openDeletePost = (postId: string) => {
        setCurentPostId(postId);
        setIsDeleteModalOpen(true);
    }

    const openReportPost = (postId: string) => {
        setCurentPostId(postId);
        setIsReportModalOpen(true)
    }

    const handleClearDate = () => {
        setDateFilters({ year: '', month: '', day: '' });
        setIsDateModalOpen(false);
    }

    const handleDeleteClose = () => {
        setCurentPostId('');
        setIsDeleteModalOpen(false);
    }

    const handleReportClose = () => {
        setCurentPostId('');
        setIsReportModalOpen(false);
    }

    const handleReport = async (reason: string) => {
        try {
            await postApi.report(curentPostId, reason);
            setPosts(prev => prev.filter(p => p._id !== curentPostId));
        } catch (err) {
            alert("Could not report post: Access Denied or Server Error.");
        } finally {
            setCurentPostId('');
        }
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-orange-50/40 to-white text-gray-800 font-sans antialiased">
            <nav className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-orange-100/80">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-orange-500 text-white font-semibold text-sm shadow-md shadow-orange-500/20">Mo</div>
                        <span className="text-lg font-medium tracking-tight text-gray-900">
                            Mood<span className="text-orange-500">Of</span>TheMajor
                        </span>
                    </div>
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => setIsCreateModalOpen(true)}
                            className="flex items-center justify-center w-9 h-9 bg-orange-500 hover:bg-orange-600 text-white rounded-xl transition-all duration-200 shadow-sm hover:shadow-md active:scale-[0.98]"
                            title="Share Your Mood"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>
                        </button>

                        <div className="w-9 h-9 rounded-full bg-orange-100 border border-orange-200 flex items-center justify-center text-orange-700 text-xs font-semibold" title={`Hello! ${user.name.split(' ')[0]}`}>
                            {user.name.substring(0, 2).toUpperCase()}
                        </div>
                    </div>
                </div>
            </nav>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

                    <aside className="hidden lg:flex lg:col-span-3 sticky top-24 h-[calc(100vh-10rem)] flex-col space-y-4">
                        <div className="bg-white rounded-2xl border border-orange-100/80 p-6 shadow-sm flex flex-col flex-1 min-h-0">
                            <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4 shrink-0">Filter by Faculty</h2>
                            <div className="space-y-1 overflow-y-auto pr-1 flex-1 no-scrollbar">
                                {FACULTIES.map((faculty) => (
                                    <button
                                        key={faculty}
                                        onClick={() => setSelectedFaculty(faculty)}
                                        className={`w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${selectedFaculty === faculty ? 'bg-orange-500 text-white shadow-sm shadow-orange-500/10' : 'text-gray-600 hover:bg-orange-50/60 hover:text-orange-600'}`}
                                    >
                                        {faculty}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <button onClick={logout} className="w-full flex items-center justify-between px-5 py-3.5 rounded-2xl text-xs font-semibold uppercase tracking-wider text-gray-400 hover:text-red-500 bg-white hover:bg-red-50/40 border border-orange-100/60 hover:border-red-100 transition-all duration-150 active:scale-[0.98] shrink-0">
                            <span>Log out session</span>
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75" /></svg>
                        </button>
                    </aside>

                    <main className="col-span-1 lg:col-span-9 space-y-6">

                        <div className="flex lg:hidden items-center justify-between bg-white px-4 py-3 rounded-xl border border-orange-100/60 shadow-2xs">
                            <span className="text-xs text-gray-400">Hello! <span className="font-medium text-gray-600">{user.name.split(' ')[0]}</span></span>
                            <button onClick={logout} className="text-xs font-semibold uppercase tracking-wider text-red-500 bg-red-50 px-2.5 py-1.5 rounded-lg border border-red-100/40">Log Out</button>
                        </div>

                        <div className="lg:hidden -mx-4 px-4 overflow-x-auto no-scrollbar flex gap-2 pb-2">
                            {FACULTIES.map((faculty) => (
                                <button
                                    key={faculty}
                                    onClick={() => setSelectedFaculty(faculty)}
                                    className={`whitespace-nowrap px-4 py-2 rounded-xl text-xs font-medium transition-all flex-shrink-0 ${selectedFaculty === faculty ? 'bg-orange-500 text-white' : 'bg-white border border-orange-100 text-gray-600'}`}
                                >
                                    {faculty}
                                </button>
                            ))}
                        </div>

                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-orange-100/60 shadow-sm">
                            <div className="flex items-center gap-1.5 overflow-x-auto py-1 no-scrollbar w-full sm:w-auto">
                                <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider mr-2 hidden sm:inline">Moods:</span>
                                {MOODS.map((mood) => (
                                    <button
                                        key={mood}
                                        onClick={() => setSelectedMood(selectedMood === mood ? null : mood)}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${selectedMood === mood ? 'bg-orange-100 text-orange-700 border border-orange-200' : 'bg-gray-50 text-gray-500 hover:bg-gray-100'}`}
                                    >
                                        {mood}
                                    </button>
                                ))}

                                <div className="h-4 w-[1px] bg-gray-200 mx-1 shrink-0" />

                                <button
                                    onClick={() => setIsDateModalOpen(true)}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 shrink-0 ${dateFilters.year ? 'bg-orange-500 text-white' : 'bg-orange-50 text-orange-600 hover:bg-orange-100/80'}`}
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-3.5 h-3.5"><path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" /></svg>
                                    <span>{getDateBadgeLabel()}</span>
                                </button>

                                <button
                                    onClick={() => setShowOnlyMyPosts(!showOnlyMyPosts)}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 shrink-0 ${showOnlyMyPosts ? 'bg-orange-500 text-white shadow-sm' : 'bg-orange-50 text-orange-600 hover:bg-orange-100/80'}`}
                                    title={showOnlyMyPosts ? "Showing my posts" : "Show only my posts"}
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-3.5 h-3.5"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" /></svg>
                                </button>
                            </div>
                        </div>

                        <div className="space-y-4">
                            {posts.map((post) => (
                                <PostCard
                                    key={post._id}
                                    post={post}
                                    onAddReaction={() => handleAddReaction(post._id)}
                                    onUpdatePost={openEditPost}
                                    onDeletePost={openDeletePost}
                                    onReportPost={openReportPost}
                                />
                            ))}

                            <div ref={observerTargetRef} className="w-full flex items-center justify-center p-6 min-h-[50px]">
                                {feedLoading && (
                                    <div className="flex flex-col items-center justify-center">
                                        <div className="w-6 h-6 border-2 border-orange-500 border-t-transparent rounded-full animate-spin mb-2"></div>
                                        <p className="text-xs text-gray-400">Loading campus timeline...</p>
                                    </div>
                                )}
                                {!hasMore && posts.length > 0 && (
                                    <p className="text-xs text-gray-400 text-center py-4">You've reached the end of the timeline.</p>
                                )}
                                {posts.length === 0 && !feedLoading && (
                                    <div className="w-full bg-white rounded-2xl border border-dashed border-orange-200 p-12 text-center">
                                        <p className="text-gray-400 text-sm">No moods shared matching this selection yet.</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </main>
                </div>
            </div>


            <EditingPostModal
                isOpen={isEditModalOpen}
                onClose={handelEditClose}
                onSubmitSuccess={handleUpdatePost}
                userContext={{ faculty_name: user.faculty_name || 'General Studies' }}
                submitContent='Update Post'
                header='Update Your Vibe'
                caption={currentPostCaption}
                moodType={curentPostMood}
            />

            <EditingPostModal
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
                onSubmitSuccess={handleCreatePost}
                userContext={{ faculty_name: user.faculty_name || 'General Studies' }} />

            <DateFilterModal
                isOpen={isDateModalOpen}
                onClose={() => setIsDateModalOpen(false)}
                currentFilters={dateFilters}
                onApply={(filters) => setDateFilters(filters)}
                onclear={handleClearDate}
            />

            <ConfirmDeleteModal
                isOpen={isDeleteModalOpen}
                onClose={handleDeleteClose}
                onConfirm={handleDeletePost}
            />

            <ReportPostModal
                isOpen={isReportModalOpen}
                onClose={handleReportClose}
                onConfirm={handleReport}
            />
        </div>
    );
};

export default FeedPage;