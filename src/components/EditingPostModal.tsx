import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

const MOOD_OPTIONS = [
  { label: '😞 Stressed', value: 'stressed' },
  { label: '😎 Vibing', value: 'vibing' },
  { label: '😰 Anxious', value: 'anxious' },
  { label: '🔥 Motivated', value: 'motivated' },
  { label: '🥱 Exhausted', value: 'exhausted' },
  { label: '✨ Happy', value: 'happy' }
];

const postFormSchema = z.object({
  moodType: z.string({ message: 'Please select your current emotional state' }),
  caption: z.string()
    .max(280, { message: 'Keep it short and sweet! Maximum 280 characters.' })
    .trim()
    .optional()
});

type PostFormValues = z.infer<typeof postFormSchema>;

interface EditingPostModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitSuccess: (data: PostFormValues) => void;
  submitContent?: string;
  header?: string;
  userContext: {
    faculty_name: string;
  };
  caption?: string;
  moodType?: string;
}

const EditingPostModal: React.FC<EditingPostModalProps> = ({
  isOpen,
  onClose,
  onSubmitSuccess,
  userContext,
  submitContent = 'Post Anonymously',
  header = 'Share Your Vibe',
  caption='',
  moodType='',
}) => {

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<PostFormValues>({
    resolver: zodResolver(postFormSchema),
    defaultValues: { caption, moodType }
  });

  const captionValue = watch('caption', '');
  const characterCount = captionValue?.length || 0;

  useEffect(() => {
    if (isOpen) {
      reset({ caption, moodType });
    }
  }, [caption, moodType, isOpen, reset]);
  
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleFormSubmit = async (data: PostFormValues) => {
    try {
      await onSubmitSuccess(data);
      reset();
      onClose();
    } catch (error) {
      console.error('Error submitting mood post:', error);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 font-sans">

      <div
        className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div className="bg-white w-full max-w-lg rounded-3xl border border-orange-100 shadow-2xl relative z-10 flex flex-col overflow-hidden max-h-[90vh] transition-all transform animate-in fade-in-50 zoom-in-95 duration-200">

        <div className="px-6 pt-6 pb-4 border-b border-gray-50 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-medium text-gray-900 tracking-tight">{header}</h2>
            <p className="text-xs text-gray-400 mt-0.5">Your name stays hidden. Your campus context tags automatically.</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-xl bg-gray-50 hover:bg-orange-50 text-gray-400 hover:text-orange-500 transition-colors"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="flex-1 overflow-y-auto p-6 space-y-5">

          <div className="bg-orange-50/40 rounded-xl border border-orange-100/50 p-3.5 flex items-center justify-between text-xs">
            <span className="font-medium text-gray-400 uppercase tracking-wider">Posting To:</span>
            <span className="font-semibold text-orange-700 bg-white border border-orange-100/60 px-2.5 py-1 rounded-lg shadow-2xs">
              • {userContext.faculty_name}
            </span>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">How are you feeling right now?</label>
            <div className="grid grid-cols-2 gap-2">
              {MOOD_OPTIONS.map((option) => (
                <label
                  key={option.value}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl border text-sm font-medium cursor-pointer transition-all select-none ${watch('moodType') === option.value
                      ? 'border-orange-500 bg-orange-50/50 text-orange-700'
                      : 'border-gray-100 bg-white hover:bg-gray-50 text-gray-600'
                    }`}
                >
                  <input
                    type="radio"
                    value={option.value}
                    {...register('moodType')}
                    className="sr-only"
                  />
                  {option.label}
                </label>
              ))}
            </div>
            {errors.moodType && <p className="text-xs text-red-500 font-medium mt-1">{errors.moodType.message}</p>}
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-baseline">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">What's on your mind?</label>
              <span className={`text-[11px] font-mono ${characterCount > 260 ? 'text-red-500 font-semibold' : 'text-gray-400'}`}>
                {characterCount}/280
              </span>
            </div>
            <textarea
              placeholder="Share your thoughts or current academic struggles anonymously..."
              rows={4}
              {...register('caption')}
              className="w-full bg-white border border-gray-200 hover:border-gray-300 focus:border-orange-500 rounded-2xl p-4 text-sm focus:outline-none transition-colors resize-none leading-relaxed"
            />
            {errors.caption && <p className="text-xs text-red-500 font-medium mt-1">{errors.caption.message}</p>}
          </div>

          <div className="pt-4 border-t border-gray-50 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-5 py-2.5 rounded-xl text-sm font-medium text-gray-500 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 rounded-xl text-sm font-medium bg-orange-500 hover:bg-orange-600 text-white transition-all shadow-sm shadow-orange-500/10 active:scale-[0.98] disabled:opacity-50"
            >
              {isSubmitting ? 'Posting...' : submitContent}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};

export default EditingPostModal;