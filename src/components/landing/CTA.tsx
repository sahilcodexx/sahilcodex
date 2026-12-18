import Link from 'next/link';
import Image from 'next/image';
import RepeatSeparator from '../ui/repeat-separator';
import SectionHeading from '../common/SectionHeading';
import { LiftedButton } from '@/components/ui/lifted-button';

const CTA = () => {
  return (
    <>
      <RepeatSeparator />
      <SectionHeading heading="Scrolled To Far" classname="mb-3" />
      <div className="my-12 w-full flex-col px-6 py-10 sm:flex sm:items-center sm:justify-between sm:px-12">
        <p className="mb-4 text-center text-base opacity-70 sm:mb-3 md:text-xl">
          If you've read this far, you might be interested in what I do.
        </p>
        <div className="mt-4 flex w-full justify-center sm:mt-0 sm:w-auto sm:justify-end">
          <LiftedButton asChild>
            <Link href="/contact">
              <span className="relative z-10 flex items-center">
                <span className="size-5 shrink-0 overflow-hidden rounded-full bg-neutral-100 shadow-[0_1px_3px_rgb(0_0_0/0.25)] dark:bg-neutral-300">
                  <Image
                    alt="Sahil's avatar"
                    width={20}
                    height={20}
                    className="h-full w-full object-cover"
                    src="/avatar.avif"
                    style={{ color: 'transparent' }}
                  />
                </span>
                <span className="w-0 overflow-hidden transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:w-11 group-focus-visible:w-11 motion-reduce:transition-none">
                  <span className="flex w-11 items-center gap-1 pl-2 opacity-0 transition-opacity duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="size-3 shrink-0 opacity-60"
                      aria-hidden="true"
                    >
                      <path d="M5 12h14" />
                      <path d="M12 5v14" />
                    </svg>
                    <span className="flex size-5 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/10 text-[8px] font-medium shadow-[inset_0_1px_1px_rgb(255_255_255/0.1)] dark:border-black/10 dark:bg-black/5 dark:shadow-[inset_0_1px_1px_rgb(0_0_0/0.06)]">
                      You
                    </span>
                  </span>
                </span>
                <span className="relative ml-2 block text-sm font-bold whitespace-nowrap">
                  Book A Free Call
                </span>
              </span>
            </Link>
          </LiftedButton>
        </div>
      </div>
    </>
  );
};

export default CTA;
