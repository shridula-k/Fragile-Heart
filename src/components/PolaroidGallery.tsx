import { useEffect, useRef, useState } from 'react';
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  Trash2,
  X,
} from 'lucide-react';

export interface PolaroidItem {
  id: number;
  imageDataUrl: string | null;
  caption: string;
  rotation: number;
  tapeColor: string;
  burstX: string;
  burstY: string;
}

export const DEFAULT_POLAROIDS: PolaroidItem[] = [
  {
    id: 0,
    imageDataUrl: null,
    caption: 'exhibit a: my feelings',
    rotation: -4.2,
    tapeColor: '#F7CFD4',
    burstX: '-24px',
    burstY: '-14px',
  },
  {
    id: 1,
    imageDataUrl: null,
    caption: 'before the betrayal',
    rotation: 3.1,
    tapeColor: '#FCE3B2',
    burstX: '8px',
    burstY: '-20px',
  },
  {
    id: 2,
    imageDataUrl: null,
    caption: 'core memory #1',
    rotation: -2.6,
    tapeColor: '#D4EAE0',
    burstX: '22px',
    burstY: '-10px',
  },
  {
    id: 3,
    imageDataUrl: null,
    caption: 'still cute though',
    rotation: 3.8,
    tapeColor: '#E5D8F5',
    burstX: '-18px',
    burstY: '14px',
  },
  {
    id: 4,
    imageDataUrl: null,
    caption: 'saved the best fries',
    rotation: -3.2,
    tapeColor: '#FCE3B2',
    burstX: '4px',
    burstY: '18px',
  },
  {
    id: 5,
    imageDataUrl: null,
    caption: 'do not tap again',
    rotation: 2.5,
    tapeColor: '#F7CFD4',
    burstX: '20px',
    burstY: '12px',
  },
];

interface PolaroidGalleryProps {
  polaroids: PolaroidItem[];
  onUploadPhoto: (id: number, dataUrl: string) => void;
  onDeletePhoto: (id: number) => void;
  onUpdateCaption: (id: number, caption: string) => void;
  onOpenPolaroid: () => void;
  onClosePolaroid?: () => void;
  isHiddenBehind?: boolean;
  crackLevel?: number;
  entranceKey?: number;
}

/** Resize & compress uploaded images so localStorage holds all 6 photos reliably. */
function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read file.'));
    reader.onload = () => {
      const result = reader.result;
      if (typeof result !== 'string') {
        reject(new Error('Invalid image data.'));
        return;
      }
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported image format.'));
      img.onload = () => {
        const maxSide = 860;
        let { width, height } = img;
        if (width > maxSide || height > maxSide) {
          if (width >= height) {
            height = Math.round((height * maxSide) / width);
            width = maxSide;
          } else {
            width = Math.round((width * maxSide) / height);
            height = maxSide;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}

// Peeking positions behind the heart before it shatters (tighter when intact, fanning wider as it cracks)
const BEHIND_HEART_SLOTS = [
  { x: -72, y: -38, rot: -16 },
  { x: 68, y: -44, rot: 14 },
  { x: -94, y: 18, rot: -9 },
  { x: 96, y: 12, rot: 11 },
  { x: -46, y: 42, rot: -6 },
  { x: 52, y: 38, rot: 8 },
];

export function PolaroidGallery({
  polaroids,
  onUploadPhoto,
  onDeletePhoto,
  onUpdateCaption,
  onOpenPolaroid,
  onClosePolaroid,
  isHiddenBehind = false,
  crackLevel = 0,
  entranceKey = 0,
}: PolaroidGalleryProps) {
  const [zoomedId, setZoomedId] = useState<number | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const pendingUploadIdRef = useRef<number | null>(null);

  const zoomedIndex = zoomedId === null ? -1 : polaroids.findIndex((p) => p.id === zoomedId);
  const zoomedItem = zoomedIndex >= 0 ? polaroids[zoomedIndex] : null;

  useEffect(() => {
    if (zoomedId === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setZoomedId(null);
        onClosePolaroid?.();
      } else if (e.key === 'ArrowRight') {
        const next = (zoomedIndex + 1) % polaroids.length;
        setZoomedId(polaroids[next].id);
      } else if (e.key === 'ArrowLeft') {
        const prev = (zoomedIndex - 1 + polaroids.length) % polaroids.length;
        setZoomedId(polaroids[prev].id);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [zoomedId, zoomedIndex, polaroids, onClosePolaroid]);

  const triggerFilePicker = (id: number, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setUploadError(null);
    pendingUploadIdRef.current = id;
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
      fileInputRef.current.click();
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const targetId = pendingUploadIdRef.current;
    if (!file || targetId === null) return;

    if (!file.type.startsWith('image/')) {
      setUploadError('Please pick a photo file (JPG, PNG, or WebP).');
      return;
    }

    try {
      const dataUrl = await compressImageFile(file);
      onUploadPhoto(targetId, dataUrl);
      setUploadError(null);
    } catch {
      setUploadError('Could not load that photo. Try another one.');
    }
  };

  const handleOpen = (id: number) => {
    setUploadError(null);
    onOpenPolaroid();
    setZoomedId(id);
  };

  const handleClose = () => {
    setZoomedId(null);
    setUploadError(null);
    onClosePolaroid?.();
  };

  if (isHiddenBehind) {
    // Truly hidden right behind the giant 3/4-screen heart until shatter!
    return (
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none flex items-center justify-center z-0 overflow-hidden"
      >
        {polaroids.map((item, idx) => {
          const slot = BEHIND_HEART_SLOTS[idx % BEHIND_HEART_SLOTS.length];
          const revealHint = crackLevel >= 4 ? 0.25 : 0;
          return (
            <div
              key={item.id}
              style={{
                transform: `translate(${slot.x * 0.28}px, ${slot.y * 0.22}px) rotate(${slot.rot * 0.6}deg) scale(0.42)`,
                opacity: revealHint,
                transition: 'transform 300ms cubic-bezier(0.16, 1, 0.3, 1), opacity 260ms ease',
              }}
              className="absolute w-[142px] sm:w-[172px] bg-[#FFFFFF] p-2 pb-4 rounded-[4px] border border-[#D2E0DA] shadow-[0_10px_22px_rgba(27,90,67,0.12)]"
            >
              <div
                className="absolute -top-2 left-1/2 -translate-x-1/2 w-10 h-3 rounded-[2px] opacity-80"
                style={{ backgroundColor: item.tapeColor }}
              />
              <div className="aspect-square w-full overflow-hidden rounded-[2px] bg-[#F0F5F3] border border-[#E3ECE8] flex items-center justify-center">
                {item.imageDataUrl ? (
                  <img
                    src={item.imageDataUrl}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Camera className="w-5 h-5 text-[#BA94A0] opacity-65" />
                )}
              </div>
              <p className="mt-1.5 text-center font-display italic text-[11px] text-[#7D5E69] truncate">
                {item.caption || 'memory'}
              </p>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Shared hidden file input for instant uploads into any Polaroid */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="sr-only"
        aria-label="Upload photo for polaroid frame"
      />

      {uploadError && (
        <p className="mb-3 text-[13px] font-medium text-[#9E1B1B]" role="alert">
          {uploadError}
        </p>
      )}

      {/* 6 scattered interactive Polaroid frames */}
      <div
        key={entranceKey}
        className="grid grid-cols-2 sm:grid-cols-3 gap-5 sm:gap-7 max-w-[780px] mx-auto px-2 pt-3 pb-4"
      >
        {polaroids.map((item, idx) => (
          <div
            key={item.id}
            style={
              {
                '--rot': `${item.rotation}deg`,
                '--tx': item.burstX,
                '--ty': item.burstY,
                animationDelay: `${idx * 75}ms`,
              } as React.CSSProperties
            }
            className="relative group hover:z-30 animate-polaroid-zoom-out"
          >
            {/* Cute pastel tape piece stuck on top */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-2.5 left-1/2 -translate-x-1/2 w-14 h-4 rounded-[2px] opacity-85 z-10 shadow-xs"
              style={{
                backgroundColor: item.tapeColor,
                transform: `rotate(${idx % 2 === 0 ? -3 : 4}deg)`,
              }}
            />

            {/* Polaroid card body */}
            <div
              role="button"
              tabIndex={0}
              onClick={() => handleOpen(item.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleOpen(item.id);
                }
              }}
              aria-label={`Open polaroid frame ${idx + 1}: ${item.caption}`}
              className="relative w-full bg-[#FFFFFF] p-2.5 sm:p-3 pb-3 sm:pb-3.5 rounded-[4px] border border-[#D2E0DA] shadow-[0_14px_28px_rgba(88,32,46,0.13)] transition-transform duration-200 ease-out cursor-pointer hover:scale-[1.07] hover:rotate-0 hover:z-20 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#C92A2A]/35"
            >
              {/* Photo square window */}
              <div className="relative aspect-square w-full overflow-hidden rounded-[2px] bg-[#F0F5F3] border border-[#E3ECE8] flex items-center justify-center">
                {item.imageDataUrl ? (
                  <>
                    <img
                      src={item.imageDataUrl}
                      alt={item.caption || `Polaroid memory ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                    {/* Quick hover delete/replace overlay */}
                    <div className="absolute top-1.5 right-1.5 flex items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-150">
                      <button
                        type="button"
                        onClick={(e) => triggerFilePicker(item.id, e)}
                        title="Replace photo"
                        aria-label={`Replace photo in frame ${idx + 1}`}
                        className="w-7 h-7 rounded-md bg-[#172B24]/75 hover:bg-[#172B24] text-white flex items-center justify-center cursor-pointer transition-colors"
                      >
                        <ImagePlus className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeletePhoto(item.id);
                        }}
                        title="Delete photo"
                        aria-label={`Delete photo from frame ${idx + 1}`}
                        className="w-7 h-7 rounded-md bg-[#9E1B1B]/85 hover:bg-[#9E1B1B] text-white flex items-center justify-center cursor-pointer transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="flex flex-col items-center justify-center gap-1.5 text-[#8E6A76] px-2 text-center">
                    <Camera className="w-6 h-6 opacity-75" />
                    <span className="text-[11.5px] font-medium leading-tight">
                      Tap to add photo
                    </span>
                  </div>
                )}
              </div>

              {/* Handwritten-feel bottom chin */}
              <div className="pt-2.5 sm:pt-3 text-center">
                <p className="font-display italic text-[13px] sm:text-[14px] text-[#3A222B] truncate leading-tight">
                  {item.caption || 'untitled memory'}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Zoomed-in interactive Polaroid lightbox modal */}
      {zoomedItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#172B24]/55 backdrop-blur-[3px] animate-backdrop-fade"
          onClick={handleClose}
          role="dialog"
          aria-modal="true"
          aria-label={`Polaroid frame ${zoomedIndex + 1}`}
        >
          {/* Prev button (desktop flanking) */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              const prev = (zoomedIndex - 1 + polaroids.length) % polaroids.length;
              setZoomedId(polaroids[prev].id);
            }}
            aria-label="Previous polaroid"
            className="hidden sm:flex items-center justify-center w-11 h-11 rounded-full bg-[#FFFFFF]/90 hover:bg-[#FFFFFF] text-[#172B24] shadow-md mr-5 cursor-pointer transition-transform hover:scale-105"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {/* Zoomed Polaroid card */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[390px] bg-[#FFFFFF] p-4 sm:p-5 pb-5 rounded-[6px] border border-[#D2E0DA] shadow-[0_28px_60px_rgba(32,12,18,0.34)] animate-modal-zoom-in"
          >
            {/* Close button */}
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close polaroid viewer"
              className="absolute -top-3.5 -right-3.5 w-9 h-9 rounded-full bg-[#172B24] hover:bg-[#C92A2A] text-[#FFFFFF] flex items-center justify-center shadow-md cursor-pointer transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Cute tape piece */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-3 left-1/2 -translate-x-1/2 w-20 h-5 rounded-[2px] opacity-90 shadow-xs"
              style={{ backgroundColor: zoomedItem.tapeColor }}
            />

            {/* Zoomed Photo Window (clickable to upload/change!) */}
            <button
              type="button"
              onClick={() => triggerFilePicker(zoomedItem.id)}
              className="group relative aspect-square w-full overflow-hidden rounded-[3px] bg-[#F0F5F3] border border-[#E3ECE8] flex items-center justify-center cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-[#C92A2A]/35"
              aria-label={zoomedItem.imageDataUrl ? 'Change polaroid photo' : 'Upload polaroid photo'}
            >
              {zoomedItem.imageDataUrl ? (
                <>
                  <img
                    src={zoomedItem.imageDataUrl}
                    alt={zoomedItem.caption || 'Uploaded polaroid'}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-[#172B24]/0 group-hover:bg-[#172B24]/35 transition-colors flex items-center justify-center">
                    <span className="opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#FFFFFF] text-[#172B24] text-[13px] font-semibold shadow">
                      <ImagePlus className="w-4 h-4 text-[#C92A2A]" />
                      Replace photo
                    </span>
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center justify-center gap-2.5 text-[#7A5965] px-6 text-center">
                  <div className="w-14 h-14 rounded-full bg-[#F3DDD9] flex items-center justify-center">
                    <ImagePlus className="w-7 h-7 text-[#C92A2A]" />
                  </div>
                  <p className="text-[15px] font-semibold text-[#172B24]">
                    Add your own photo
                  </p>
                  <p className="text-[12.5px] text-[#4E665D]">
                    Tap here to upload. It stays saved right in this frame.
                  </p>
                </div>
              )}
            </button>

            {/* Editable caption in the Polaroid chin */}
            <div className="mt-4">
              <input
                type="text"
                value={zoomedItem.caption}
                onChange={(e) => onUpdateCaption(zoomedItem.id, e.target.value)}
                maxLength={42}
                placeholder="Write a cute caption..."
                aria-label="Polaroid caption"
                className="w-full text-center font-display italic text-[17px] text-[#172B24] bg-transparent border-b border-transparent focus:border-[#C92A2A]/45 focus:outline-none py-1 placeholder:text-[#A4848F]"
              />
            </div>

            {uploadError && (
              <p className="mt-2 text-[12px] font-medium text-[#9E1B1B]" role="alert">
                {uploadError}
              </p>
            )}

            {/* Clear action buttons */}
            <div className="mt-4 flex items-center justify-center gap-2.5 flex-wrap">
              <button
                type="button"
                onClick={() => triggerFilePicker(zoomedItem.id)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-[13px] font-semibold text-[#FFFFFF] bg-[#C92A2A] hover:bg-[#9E1B1B] transition-colors cursor-pointer whitespace-nowrap"
              >
                <ImagePlus className="w-4 h-4" />
                <span>{zoomedItem.imageDataUrl ? 'Change photo' : 'Upload photo'}</span>
              </button>

              {zoomedItem.imageDataUrl && (
                <button
                  type="button"
                  onClick={() => onDeletePhoto(zoomedItem.id)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-[13px] font-medium text-[#9E1B1B] bg-[#F8EAEA] hover:bg-[#F1D4D4] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Delete photo</span>
                </button>
              )}
            </div>

            {/* Mobile prev/next navigation */}
            <div className="mt-4 pt-3 border-t border-[#E3ECE8] flex items-center justify-between text-[12px] text-[#4E665D]">
              <button
                type="button"
                onClick={() => {
                  const prev = (zoomedIndex - 1 + polaroids.length) % polaroids.length;
                  setZoomedId(polaroids[prev].id);
                }}
                className="inline-flex items-center gap-1 hover:text-[#172B24] cursor-pointer sm:invisible"
              >
                <ChevronLeft className="w-4 h-4" /> Prev
              </button>
              <span className="tabular-nums">
                Frame {zoomedIndex + 1} of {polaroids.length}
              </span>
              <button
                type="button"
                onClick={() => {
                  const next = (zoomedIndex + 1) % polaroids.length;
                  setZoomedId(polaroids[next].id);
                }}
                className="inline-flex items-center gap-1 hover:text-[#172B24] cursor-pointer sm:invisible"
              >
                Next <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Next button (desktop flanking) */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              const next = (zoomedIndex + 1) % polaroids.length;
              setZoomedId(polaroids[next].id);
            }}
            aria-label="Next polaroid"
            className="hidden sm:flex items-center justify-center w-11 h-11 rounded-full bg-[#FFFFFF]/90 hover:bg-[#FFFFFF] text-[#172B24] shadow-md ml-5 cursor-pointer transition-transform hover:scale-105"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  );
}
