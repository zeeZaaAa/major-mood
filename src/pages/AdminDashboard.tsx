import React, { useState, useEffect } from 'react';
import PostCard from '../components/PostCard';
import { postApi, type FetchReportedPostsResponse } from '../services/post.service';
import { userApi } from '../services/user.service';
import AdminLayout from '../components/AdminLayout';
import type { UserModel } from '../models/user.model';

const AdminDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'reports' | 'banned'>('reports');
  
  const [reportedPosts, setReportedPosts] = useState<FetchReportedPostsResponse['posts']>([]);
  const [bannedUsers, setBannedUsers] = useState<UserModel[]>([]);
  
  const [loading, setLoading] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [debouncedSearch, setDebouncedSearch] = useState<string>('');
  
  const [expandedPosts, setExpandedPosts] = useState<Record<string, boolean>>({});
  const [reportPages, setReportPages] = useState<Record<string, number>>({});

  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const itemsPerPage = 10;

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 350);

    return () => clearTimeout(handler);
  }, [searchQuery]);

  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, debouncedSearch]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        if (activeTab === 'reports') {
          const data = await postApi.getReportedPosts({ 
            page: currentPage, 
            limit: itemsPerPage 
          });
          console.log(data.posts);
          setReportedPosts(data.posts || []);
          setTotalPages(data.totalPages || 1);
        } else {
          const data = await userApi.getBannedUsers({ 
            page: currentPage, 
            limit: itemsPerPage, 
            search: debouncedSearch 
          });
          setBannedUsers(data.users || []);
          setTotalPages(data.totalPages || 1);
        }
      } catch (err) {
        console.error("Failed to collect management view matrices:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [activeTab, currentPage, debouncedSearch]);

  const handleBanPost = async (postId: string) => {
    if (!window.confirm("Are you sure you want to ban and remove this post?")) return;
    try {
      await postApi.banPost(postId);
      setReportedPosts(prev => prev.filter(p => p._id !== postId));
    } catch (err) {
      alert("Action failed to execute ban on post element.");
    }
  };

  const handleBanUser = async (userId: string, postId: string) => {
    if (!window.confirm("Ban this user account entirely from posting?")) return;
    try {
      await userApi.banUser(userId);
      await postApi.banPost(postId);
      setReportedPosts(prev => prev.filter(p => p.user !== userId));
    } catch (err) {
      alert("Action failed to update profile restriction state.");
    }
  };

  const handleUnbanUser = async (userId: string) => {
    try {
      await userApi.unbanUser(userId);
      setBannedUsers(prev => prev.filter(u => u._id !== userId));
    } catch (err) {
      alert("Action failed to release account lock.");
    }
  };

  return (
    <AdminLayout activeTab={activeTab} setActiveTab={setActiveTab}>
      {activeTab === 'reports' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-2xl border border-blue-100/60 shadow-xs flex flex-col sm:flex-row gap-2 sm:items-center justify-between">
            <h1 className="text-base font-semibold text-gray-900">Pending Review Queue</h1>
            <span className="text-xs font-mono bg-blue-50 text-blue-600 px-2.5 py-1 rounded-md font-semibold self-start sm:self-auto">Page {currentPage} of {totalPages}</span>
          </div>

          {loading ? (
            <div className="text-center py-12 bg-white rounded-2xl border border-blue-50"><div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" /></div>
          ) : reportedPosts.length === 0 ? (
            <div className="bg-white border border-dashed rounded-2xl p-12 text-center text-gray-400 text-sm">Clear sky! No reported content found.</div>
          ) : (
            <div className="space-y-4">
              {reportedPosts.map((post) => (
                <div key={post._id} className="relative group bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-xs hover:shadow-md transition-all">
                  
                  <div className="bg-gray-50/80 px-4 sm:px-6 py-4 border-b border-gray-100 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Post Owner:</span>
                        <span className="text-sm font-semibold text-gray-900 truncate">{post.postOwner?.name || "Unknown Identity"}</span>
                        <span className="text-xs font-mono text-gray-400 break-all">({post.postOwner?.email || "No Email Provided"})</span>
                      </div>
                      <p className="text-xs text-gray-500">
                        Origin Faculty: <span className="font-medium text-gray-700">{post.postOwner?.faculty_name || post.faculty_name}</span>
                      </p>
                    </div>

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full lg:w-auto shrink-0">
                      <button 
                        onClick={() => handleBanPost(post._id)}
                        className="px-3 py-2 sm:py-1.5 bg-white border border-red-200 hover:bg-red-50 text-red-600 text-xs font-medium rounded-lg transition-colors text-center"
                      >
                        Ban Post
                      </button>
                      <button 
                        onClick={() => handleBanUser(post.user, post._id)}
                        className="px-3 py-2 sm:py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-medium rounded-lg transition-colors text-center"
                      >
                        Ban User Profile
                      </button>
                    </div>
                  </div>

                  <div className="p-2 pointer-events-none bg-white/50 border-b border-gray-50 overflow-hidden">
                    <PostCard post={post} onAddReaction={()=>{}} onUpdatePost={()=>{}} onDeletePost={()=>{}} onReportPost={()=>{}} />
                  </div>

                  <div className="bg-red-50/20 p-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                        <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider">
                          Active Incident Flaggers log
                        </h3>
                      </div>
                      <div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto">
                        <span className="text-xs font-bold px-2 py-0.5 bg-red-50 text-red-600 border border-red-100 rounded-full">
                          {post.reportersCount} {post.reportersCount === 1 ? 'Report' : 'Reports'}
                        </span>
                        <button
                          onClick={() => setExpandedPosts(prev => ({ ...prev, [post._id]: !prev[post._id] }))}
                          className="text-xs font-semibold text-blue-600 hover:text-blue-800 transition-colors focus:outline-none"
                        >
                          {expandedPosts[post._id] ? 'Hide Reports ▲' : 'View All Reports ▼'}
                        </button>
                      </div>
                    </div>

                    {expandedPosts[post._id] && (
                      <div className="mt-4 space-y-2">
                        {(() => {
                          const itemsPerReportPage = 5;
                          const currentReportPage = reportPages[post._id] || 1;
                          const totalReportPages = Math.ceil((post.reporters?.length || 0) / itemsPerReportPage);
                          
                          const paginatedReporters = (post.reporters || []).slice(
                            (currentReportPage - 1) * itemsPerReportPage,
                            currentReportPage * itemsPerReportPage
                          );

                          return (
                            <>
                              <div className="space-y-2">
                                {paginatedReporters.map((reporter) => (
                                  <div key={reporter._id} className="bg-white border border-red-100/50 p-2.5 rounded-xl shadow-2xs text-xs">
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-gray-400 font-medium mb-1">
                                      <div className="min-w-0 flex flex-wrap items-center">
                                        <span className="text-gray-800 font-bold truncate">{reporter.user?.name || "Anonymous Member"}</span>
                                        <span className="mx-1 text-gray-200">|</span>
                                        <span className="font-mono text-[10px] text-gray-400 break-all">{reporter.user?.email || "Email hidden"}</span>
                                      </div>
                                      <span className="text-[10px] text-gray-400 shrink-0">
                                        {reporter.reportedAt ? new Date(reporter.reportedAt).toLocaleDateString() : 'N/A'}
                                      </span>
                                    </div>
                                    <p className="text-gray-600 italic bg-gray-50/50 p-2 rounded-lg border border-gray-100 mt-1 break-words">
                                      &ldquo;{reporter.reason}&rdquo;
                                    </p>
                                  </div>
                                ))}
                              </div>

                              {totalReportPages > 1 && (
                                <div className="flex flex-col sm:flex-row items-center justify-between pt-2 border-t border-gray-100 mt-2 text-xs text-gray-500 gap-2">
                                  <span>Showing page {currentReportPage} of {totalReportPages}</span>
                                  <div className="flex items-center gap-1 w-full sm:w-auto justify-end">
                                    <button
                                      disabled={currentReportPage === 1}
                                      onClick={() => setReportPages(prev => ({ ...prev, [post._id]: currentReportPage - 1 }))}
                                      className="flex-1 sm:flex-none text-center px-3 py-1 border border-gray-200 bg-white hover:bg-gray-50 rounded-md disabled:opacity-40 font-medium transition-colors"
                                    >
                                      Prev
                                    </button>
                                    <button
                                      disabled={currentReportPage === totalReportPages}
                                      onClick={() => setReportPages(prev => ({ ...prev, [post._id]: currentReportPage + 1 }))}
                                      className="flex-1 sm:flex-none text-center px-3 py-1 border border-gray-200 bg-white hover:bg-gray-50 rounded-md disabled:opacity-40 font-medium transition-colors"
                                    >
                                      Next
                                    </button>
                                  </div>
                                </div>
                              )}
                            </>
                          );
                        })()}
                      </div>
                    )}
                  </div>

                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'banned' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-2xl border border-blue-100/60 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="w-full md:max-w-xs relative">
              <input
                type="text"
                placeholder="Search banned profile names..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 focus:border-blue-500 rounded-xl px-4 py-2 text-sm focus:outline-none transition-colors"
              />
            </div>
            <span className="text-xs font-mono bg-blue-50 text-blue-600 px-2.5 py-1 rounded-md font-semibold shrink-0 self-start md:self-auto">Total Pages: {totalPages}</span>
          </div>

          {loading ? (
            <div className="text-center py-12 bg-white rounded-2xl border border-blue-50"><div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" /></div>
          ) : bannedUsers.length === 0 ? (
            <div className="bg-white border border-dashed rounded-2xl p-12 text-center text-gray-400 text-sm">No banned users matching search filters found.</div>
          ) : (
            <div className="bg-white border border-gray-100 md:rounded-2xl overflow-hidden shadow-xs">
              <table className="w-full border-collapse text-left text-sm text-gray-500 block md:table">
                <thead className="bg-gray-50 text-xs font-semibold uppercase text-gray-400 tracking-wider hidden md:table-header-group">
                  <tr>
                    <th className="px-6 py-4">User Name</th>
                    <th className="px-6 py-4">Faculty</th>
                    <th className="px-6 py-4 text-right">Action Interface</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 border-t border-gray-100 font-medium text-gray-700 block md:table-row-group">
                  {bannedUsers.map((banned) => (
                    <tr key={banned._id} className="hover:bg-gray-50/50 transition-colors block md:table-row p-4 md:p-0 border-b border-gray-100 md:border-b-0">
                      <td className="px-0 md:px-6 py-1 md:py-4 flex flex-col block md:table-cell">
                        <span className="text-gray-400 text-[10px] uppercase font-bold tracking-wider md:hidden mb-0.5">User Name</span>
                        <span className="text-gray-900 font-medium break-all">{banned.name}</span>
                        <span className="text-xs text-gray-400 font-mono break-all">{banned.email}</span>
                      </td>
                      <td className="px-0 md:px-6 py-1 md:py-4 block md:table-cell mt-2 md:mt-0">
                        <span className="text-gray-400 text-[10px] uppercase font-bold tracking-wider md:hidden block mb-0.5">Faculty</span>
                        <span className="text-gray-700">{banned.faculty_name}</span>
                      </td>
                      <td className="px-0 md:px-6 py-3 md:py-4 text-left md:text-right block md:table-cell mt-2 md:mt-0">
                        <button
                          onClick={() => handleUnbanUser(banned._id)}
                          className="w-full md:w-auto px-3 py-2 md:py-1.5 border border-blue-200 hover:bg-blue-50 text-blue-600 text-xs font-medium rounded-lg transition-colors text-center block md:inline-block"
                        >
                          Revoke Ban (Unban)
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {totalPages > 1 && (
        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4 mt-4">
          <button
            disabled={currentPage === 1 || loading}
            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
            className="w-full sm:w-auto text-center px-4 py-2 border border-gray-200 hover:bg-gray-50 rounded-xl text-xs font-semibold text-gray-600 transition-colors disabled:opacity-40 disabled:pointer-events-none"
          >
            &larr; Previous
          </button>
          
          <div className="flex items-center gap-1.5 max-w-full overflow-x-auto py-1 px-2 no-scrollbar">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNumber) => (
              <button
                key={pageNumber}
                onClick={() => setCurrentPage(pageNumber)}
                className={`w-8 h-8 rounded-lg text-xs font-semibold transition-colors shrink-0 ${
                  currentPage === pageNumber
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                }`}
              >
                {pageNumber}
              </button>
            ))}
          </div>

          <button
            disabled={currentPage === totalPages || loading}
            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
            className="w-full sm:w-auto text-center px-4 py-2 border border-gray-200 hover:bg-gray-50 rounded-xl text-xs font-semibold text-gray-600 transition-colors disabled:opacity-40 disabled:pointer-events-none"
          >
            Next &rarr;
          </button>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminDashboard;