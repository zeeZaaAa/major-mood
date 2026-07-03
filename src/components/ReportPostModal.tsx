import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

const reportFormSchema = z.object({
  reason: z
    .string({ message: 'Please provide a reason for reporting.' })
    .trim()
    .min(10, { message: 'Please describe the issue in at least 10 characters.' })
    .max(150, { message: 'Keep it concise! Maximum 150 characters.' })
});

type ReportFormValues = z.infer<typeof reportFormSchema>;

interface ReportPostModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => Promise<void> | void;
  title?: string;
}

const ReportPostModal: React.FC<ReportPostModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title = 'Report this post',
}) => {
  
  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting, isValid }
  } = useForm<ReportFormValues>({
    resolver: zodResolver(reportFormSchema),
    mode: 'onChange',
    defaultValues: { reason: '' }
  });

  const reasonValue = watch('reason', '');
  const characterCount = reasonValue?.length || 0;
  const isCloseToLimit = 150 - characterCount <= 20;

  useEffect(() => {
    if (isOpen) {
      reset({ reason: '' });
    }
  }, [isOpen, reset]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleFormSubmit = async (data: ReportFormValues) => {
    try {
      await onConfirm(data.reason);
      reset();
      onClose();
    } catch (error) {
      console.error('Error submitting moderation report:', error);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 font-sans">
      
      <div
        className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm transition-opacity"
        onClick={isSubmitting ? undefined : onClose}
      />

      <div className="bg-white w-full max-w-md rounded-3xl border border-orange-100 shadow-2xl relative z-10 flex flex-col overflow-hidden max-h-[90vh] transition-all transform animate-in fade-in-50 zoom-in-95 duration-200">
        
        <div className="px-6 pt-6 pb-4 border-b border-gray-50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 flex items-center justify-center rounded-xl bg-orange-50 border border-orange-100 text-orange-500">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h2 className="text-xl font-medium text-gray-900 tracking-tight">{title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="w-8 h-8 flex items-center justify-center rounded-xl bg-gray-50 hover:bg-orange-50 text-gray-400 hover:text-orange-500 transition-colors disabled:opacity-50"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="p-6 flex flex-col space-y-4">
          
          <div className="space-y-2">
            <div className="flex justify-between items-baseline">
              <label htmlFor="reason" className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Why are you reporting this?
              </label>
              <span className={`text-[11px] font-mono transition-colors ${isCloseToLimit ? 'text-orange-600 font-semibold' : 'text-gray-400'}`}>
                {characterCount}/150
              </span>
            </div>
            
            <textarea
              id="reason"
              placeholder="Help the admins understand what's wrong with this post (e.g., hate speech, harassment, spam)..."
              rows={4}
              {...register('reason')}
              disabled={isSubmitting}
              className={`w-full bg-white border rounded-2xl p-4 text-sm focus:outline-none transition-colors resize-none leading-relaxed disabled:bg-gray-50 disabled:text-gray-400 ${
                errors.reason 
                  ? 'border-red-300 focus:border-red-500' 
                  : 'border-gray-200 hover:border-gray-300 focus:border-orange-500'
              }`}
            />
            
            {errors.reason && (
              <p className="text-xs text-red-500 font-medium mt-1 animate-in fade-in slide-in-from-top-1 duration-150">
                {errors.reason.message}
              </p>
            )}
          </div>

          <p className="text-xs text-gray-400 leading-normal">
            Your report will be reviewed anonymously by campus administrators. False reports may impact your account standing.
          </p>

          <div className="pt-2 flex flex-col-reverse sm:flex-row items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl text-sm font-medium text-gray-500 hover:bg-gray-50 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !isValid}
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl text-sm font-medium bg-orange-500 hover:bg-orange-600 text-white transition-all shadow-sm shadow-orange-500/10 active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Submitting...
                </>
              ) : (
                'Submit Report'
              )}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};

export default ReportPostModal;