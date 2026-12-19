import { ChevronLeft, ChevronRight, Grid2x2, ImageOff } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState, type KeyboardEvent } from "react";
import { cn } from "../../../lib/cn";
import { ease } from "../../../lib/motion";
import { Modal } from "../../ui/Modal";

interface GalleryProps {
  images?: string[];
  alt?: string;
}

/** Tiles open from slightly inset to full size, one after another. */
const tileReveal = (index: number) => ({
  initial: { opacity: 0, clipPath: "inset(6% 6% 6% 6% round 24px)" },
  animate: { opacity: 1, clipPath: "inset(0% 0% 0% 0% round 0px)" },
  transition: { delay: 0.08 + index * 0.07, duration: 0.7, ease: ease.out },
});

function Tile({
  src,
  alt,
  index,
  onOpen,
  className,
  eager = false,
}: {
  src: string;
  alt: string;
  index: number;
  onOpen: (index: number) => void;
  className?: string;
  eager?: boolean;
}) {
  return (
    <motion.button
      type="button"
      {...tileReveal(index)}
      onClick={() => onOpen(index)}
      aria-label={`Open photo ${index + 1}`}
      className={cn("group relative overflow-hidden bg-sand", className)}
    >
      <img
        src={src}
        alt={index === 0 ? alt : ""}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        className="size-full object-cover transition-[transform,filter] duration-700 ease-out-soft group-hover:scale-[1.04] group-hover:brightness-95"
      />
    </motion.button>
  );
}

/** One large photo and up to four smaller ones; every photo opens the lightbox. */
export function Gallery({ images = [], alt = "Photo of the stay" }: GalleryProps) {
  const [openAt, setOpenAt] = useState<number | null>(null);

  if (!images.length) {
    return (
      <div className="grid aspect-[16/7] place-items-center rounded-hero bg-sand text-text" role="img" aria-label="No photos yet">
        <span className="grid justify-items-center gap-2 text-sm">
          <ImageOff className="size-8" aria-hidden="true" />
          No photos yet
        </span>
      </div>
    );
  }

  const tiles = images.length >= 5 ? images.slice(1, 5) : images.length >= 3 ? images.slice(1, 3) : images.slice(1, 2);
  const layout =
    images.length >= 5
      ? "md:grid-cols-4 md:grid-rows-2"
      : images.length >= 3
        ? "md:grid-cols-3 md:grid-rows-2"
        : images.length === 2
          ? "md:grid-cols-2"
          : "";

  return (
    <>
      <div className="relative">
        <div className={cn("grid aspect-[4/3] gap-2 overflow-hidden rounded-hero sm:aspect-[16/8]", layout)}>
          <Tile
            src={images[0]}
            alt={alt}
            index={0}
            onOpen={setOpenAt}
            eager
            className={cn(images.length >= 3 && "md:col-span-2 md:row-span-2")}
          />
          {tiles.map((src, offset) => (
            <Tile key={`${src}-${offset}`} src={src} alt={alt} index={offset + 1} onOpen={setOpenAt} className="max-md:hidden" />
          ))}
        </div>

        {images.length > 1 && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            onClick={() => setOpenAt(0)}
            className="absolute right-4 bottom-4 inline-flex h-9 items-center gap-2 rounded-pill bg-surface/95 px-3.5 text-[13px] font-semibold text-ink shadow-card backdrop-blur transition-transform duration-200 hover:-translate-y-px active:scale-95"
          >
            <Grid2x2 className="size-3.5" aria-hidden="true" />
            Show all {images.length} photos
          </motion.button>
        )}
      </div>

      <Modal isOpen={openAt !== null} onClose={() => setOpenAt(null)} size="large" label="Photos">
        {openAt !== null && <Lightbox images={images} alt={alt} startAt={openAt} />}
      </Modal>
    </>
  );
}

function Lightbox({ images, alt, startAt }: { images: string[]; alt: string; startAt: number }) {
  const [[index, direction], setState] = useState<[number, number]>([startAt, 0]);
  const go = (delta: number) =>
    setState(([current]) => [(current + delta + images.length) % images.length, delta]);
  const jump = (target: number) => setState(([current]) => [target, target > current ? 1 : -1]);

  const handleKey = (event: KeyboardEvent) => {
    if (event.key === "ArrowRight") go(1);
    if (event.key === "ArrowLeft") go(-1);
  };

  return (
    <div className="grid gap-3 bg-ink p-3 sm:p-4" onKeyDown={handleKey}>
      <div className="relative grid h-[min(70vh,640px)] place-items-center overflow-hidden rounded-card">
        <AnimatePresence initial={false} custom={direction} mode="popLayout">
          <motion.img
            key={index}
            src={images[index]}
            alt={`${alt}, photo ${index + 1} of ${images.length}`}
            custom={direction}
            variants={{
              enter: (dir: number) => ({ x: dir * 80, opacity: 0 }),
              center: { x: 0, opacity: 1 },
              exit: (dir: number) => ({ x: dir * -80, opacity: 0 }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.35, ease: ease.out }}
            drag={images.length > 1 ? "x" : false}
            dragConstraints={{ left: 0, right: 0 }}
            onDragEnd={(_, info) => {
              if (info.offset.x < -60) go(1);
              else if (info.offset.x > 60) go(-1);
            }}
            className="size-full cursor-grab object-contain active:cursor-grabbing"
          />
        </AnimatePresence>

        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous photo"
              className="absolute top-1/2 left-3 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink shadow-float transition-transform hover:scale-105 active:scale-95"
            >
              <ChevronLeft className="size-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next photo"
              className="absolute top-1/2 right-3 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink shadow-float transition-transform hover:scale-105 active:scale-95"
            >
              <ChevronRight className="size-5" aria-hidden="true" />
            </button>
            <span className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-pill bg-ink/70 px-3 py-1 text-xs text-white" aria-live="polite">
              {index + 1} / {images.length}
            </span>
          </>
        )}
      </div>

      {images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1" aria-label="All photos">
          {images.map((src, thumbIndex) => (
            <button
              key={`${src}-${thumbIndex}`}
              type="button"
              onClick={() => jump(thumbIndex)}
              aria-label={`Show photo ${thumbIndex + 1}`}
              aria-current={thumbIndex === index || undefined}
              className={cn(
                "h-14 w-20 shrink-0 overflow-hidden rounded-input ring-2 transition-[opacity,box-shadow] duration-200",
                thumbIndex === index ? "opacity-100 ring-white" : "opacity-50 ring-transparent hover:opacity-80",
              )}
            >
              <img src={src} alt="" loading="lazy" className="size-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
