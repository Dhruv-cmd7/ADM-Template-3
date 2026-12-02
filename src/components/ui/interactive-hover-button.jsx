import React from 'react';
import { ArrowRight } from 'lucide-react';
import { cn } from '../../lib/utils';
import { ButtonWaveLoader } from './RippleWaveLoader';

const InteractiveHoverButton = React.forwardRef(
  (
    {
      text = 'Button',
      children,
      className,
      isLoading = false,
      loadingText = 'SIGNING IN...',
      variant = 'light',
      ...props
    },
    ref
  ) => {
    const content = children || text;

    return (
      <button
        ref={ref}
        disabled={isLoading || props.disabled}
        className={cn(
          'group relative w-full cursor-pointer overflow-hidden rounded-lg border py-3.5 px-4 text-center font-mono font-bold text-xs sm:text-sm tracking-widest uppercase transition-all duration-300 select-none disabled:opacity-60 disabled:pointer-events-none active:scale-95 shadow-md',
          variant === 'light'
            ? 'border-zinc-300 bg-[#E4E4E7] text-zinc-950'
            : 'border-zinc-700/80 bg-[#18191E] text-white',
          className
        )}
        {...props}
      >
        {isLoading ? (
          <div className="flex items-center justify-center gap-3">
            <ButtonWaveLoader color={variant === 'light' ? '#18191E' : '#ffffff'} />
            <span>{loadingText}</span>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-center gap-2.5">
              <div
                className={cn(
                  'h-2 w-2 rounded-full transition-transform duration-500 ease-out group-hover:scale-[100]',
                  variant === 'light' ? 'bg-zinc-950' : 'bg-white'
                )}
              />
              <span className="inline-block transition-all duration-300 group-hover:translate-x-12 group-hover:opacity-0">
                {content}
              </span>
            </div>
            <div
              className={cn(
                'absolute inset-0 z-10 flex h-full w-full translate-x-12 items-center justify-center gap-2 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100',
                variant === 'light' ? 'text-white' : 'text-zinc-950'
              )}
            >
              <span>{content}</span>
              <ArrowRight className="w-4 h-4 shrink-0 stroke-[2.5]" />
            </div>
          </>
        )}
      </button>
    );
  }
);

InteractiveHoverButton.displayName = 'InteractiveHoverButton';

export { InteractiveHoverButton };
export default InteractiveHoverButton;
