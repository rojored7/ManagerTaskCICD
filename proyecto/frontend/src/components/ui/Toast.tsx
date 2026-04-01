import { Toaster as Sonner, toast as sonnerToast } from 'sonner';

export function Toaster() {
  return (
    <Sonner
      position="top-right"
      expand={false}
      richColors
      closeButton
      duration={5000}
      className="!font-sans"
      toastOptions={{
        classNames: {
          toast: 'font-sans',
          title: 'text-sm font-medium',
          description: 'text-sm',
          actionButton: 'bg-primary-600 text-white',
          cancelButton: 'bg-gray-200 text-gray-900',
        },
      }}
    />
  );
}

// Export toast methods with consistent styling
// eslint-disable-next-line react-refresh/only-export-components
export const toast = {
  success: (message: string, description?: string) => 
    sonnerToast.success(message, { description }),
    
  error: (message: string, description?: string) => 
    sonnerToast.error(message, { description }),
    
  info: (message: string, description?: string) => 
    sonnerToast.info(message, { description }),
    
  warning: (message: string, description?: string) => 
    sonnerToast.warning(message, { description }),
    
  promise: <T,>(
    promise: Promise<T>,
    messages: {
      loading: string;
      success: string | ((data: T) => string);
      error: string | ((error: Error) => string);
    }
  ) => sonnerToast.promise(promise, messages),
};
