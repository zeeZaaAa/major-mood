import React from 'react';

const LoginPage: React.FC = () => {
    const handleGoogleLogin = () => {
        window.location.href = 'http://localhost:8080/api/auth/google-login';
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-orange-50/60 to-white flex items-center justify-center p-6 md:p-12 font-sans">
            <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
                
                <div className="lg:col-span-7 text-center lg:text-left space-y-6 lg:max-w-2xl">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-orange-500 text-white font-semibold text-2xl tracking-tight shadow-lg shadow-orange-500/10">
                        Mo
                    </div>
                    <div className="space-y-4">
                        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-medium text-gray-900 tracking-tight leading-none">
                            Mood of <br className="hidden lg:block"/> the Major
                        </h1>
                        <p className="text-base sm:text-lg text-gray-500 leading-relaxed max-w-md mx-auto lg:mx-0">
                            A safe, community-driven space for university students to share their emotional state within their faculty. Check the collective vibe and know you aren't alone.
                        </p>
                    </div>
                </div>

                <div className="lg:col-span-5 flex justify-center lg:justify-end w-full">
                    <div className="w-full max-w-md bg-white rounded-3xl shadow-xl shadow-orange-900/5 border border-orange-100 p-8 sm:p-10 space-y-8 text-center">
                        
                        <div className="space-y-2">
                            <h2 className="text-2xl font-medium text-gray-900 tracking-tight">
                                Access Campus Vibe
                            </h2>
                            <p className="text-sm text-gray-400">
                                Authenticate to join your department
                            </p>
                        </div>

                        <div>
                            <button
                                onClick={handleGoogleLogin}
                                className="w-full flex items-center justify-center gap-3 bg-white hover:bg-orange-50/40 text-gray-700 font-medium py-4 px-6 border border-gray-200 rounded-2xl shadow-sm transition-all duration-200 active:scale-[0.99] hover:border-orange-300 focus:outline-none"
                            >
                                <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24">
                                    <path
                                        fill="#EA4335"
                                        d="M24 12.25c0-.82-.07-1.61-.21-2.38H12v4.51h6.72c-.29 1.53-1.15 2.82-2.45 3.68v3.06h3.95c2.31-2.13 3.64-5.27 3.64-8.87z"
                                    />
                                    <path
                                        fill="#4285F4"
                                        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.95-3.06c-1.1.74-2.51 1.17-3.98 1.17-3.07 0-5.67-2.08-6.6-4.88H1.43v3.16C3.41 21.43 7.42 24 12 24z"
                                    />
                                    <path
                                        fill="#FBBC05"
                                        d="M5.4 14.32c-.24-.72-.38-1.49-.38-2.32s.14-1.6.38-2.32V6.52H1.43C.52 8.34 0 10.39 0 12s.52 3.66 1.43 5.48l3.97-3.16z"
                                    />
                                    <path
                                        fill="#34A853"
                                        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.42 0 3.41 2.57 1.43 6.52l3.97 3.16c.93-2.8 3.53-4.93 6.6-4.93z"
                                    />
                                </svg>
                                <span className="tracking-wide">Sign in with Student Email</span>
                            </button>
                        </div>

                        <div className="pt-4 border-t border-gray-100">
                            <p className="text-xs text-gray-400 leading-relaxed max-w-xs mx-auto">
                                Authentication only checks your active enrollment. Your profile always remains completely anonymous.
                            </p>
                        </div>

                    </div>
                </div>

            </div>
        </div>
    );
};

export default LoginPage;