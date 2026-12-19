import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ImagePlus, Images, Upload, X } from "lucide-react";
import { useState, type ChangeEvent, type DragEvent } from "react";
import { deleteUnitPhoto } from "../../../api/units";
import { cn } from "../../../lib/cn";
import { getApiErrorMessage } from "../../../lib/getApiErrorMessage";
import { unitKeys } from "../../../queries/unitKeys";
import { Alert } from "../../ui/Alert";
import { Button } from "../../ui/Button";
import { Modal } from "../../ui/Modal";
import { toast } from "../../ui/toastStore";
import { useUnitPhotoUpload, type UploadedUnitPhoto } from "./useUnitPhotoUpload";

export type { UploadedUnitPhoto } from "./useUnitPhotoUpload";

interface UnitPhotoUploadProps {
  unitId: string;
  photos: UploadedUnitPhoto[];
  onPhotoUploaded: (photo: UploadedUnitPhoto) => void;
  onPhotoDeleted: (photoId: string) => void;
}

/** Photos for one place: a drop zone, previews with progress, and the uploaded set. */
export function UnitPhotoUpload({ unitId, photos, onPhotoUploaded, onPhotoDeleted }: UnitPhotoUploadProps) {
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const {
    selectedPhotos,
    validationErrors,
    uploadErrors,
    progressByPhoto,
    isUploading,
    appendFiles,
    removeSelected,
    uploadSelected,
  } = useUnitPhotoUpload({ unitId, onPhotoUploaded });

  const deletePhotoMutation = useMutation({
    mutationKey: [...unitKeys.mutations(), "photo-delete", unitId],
    mutationFn: deleteUnitPhoto,
    onSuccess: async (_result, photoId) => {
      onPhotoDeleted(photoId);
      toast.success("Photo deleted.");
      await queryClient.invalidateQueries({ queryKey: unitKeys.all });
    },
  });

  const busy = isUploading || deletePhotoMutation.isPending;

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    if (!busy) appendFiles(event.dataTransfer.files);
  };

  const handleSelection = (event: ChangeEvent<HTMLInputElement>) => {
    appendFiles(event.currentTarget.files);
    event.currentTarget.value = "";
  };

  return (
    <>
      <Button size="sm" variant="outline" icon={<Images />} aria-expanded={isOpen} onClick={() => setIsOpen(true)}>
        Photos{photos.length ? ` (${photos.length})` : ""}
      </Button>

      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} size="large" title="Photos" label="Manage place photos">
        <div className="grid gap-6 p-6">
          <p className="text-sm text-text">
            Clear, bright photos help guests picture the stay. The first one is used on the listing card.
          </p>

          <div
            onDragOver={(event) => {
              event.preventDefault();
              if (!busy) setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={cn(
              "grid place-items-center gap-3 rounded-hero border-2 border-dashed px-6 py-10 text-center transition-[border-color,background-color] duration-200",
              isDragging ? "border-primary bg-primary-soft/50" : "border-border-strong bg-sand/40",
              busy && "opacity-60",
            )}
          >
            <span className="grid size-12 place-items-center rounded-full bg-surface text-primary shadow-card">
              <ImagePlus className="size-5" aria-hidden="true" />
            </span>
            <div>
              <p className="font-semibold text-ink">{isDragging ? "Drop to add" : "Drag photos here"}</p>
              <p className="mt-1 text-xs text-text">JPEG, PNG or WebP, up to 5 MB each</p>
            </div>
            <input
              id={`unit-photo-input-${unitId}`}
              className="sr-only"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              disabled={busy}
              onChange={handleSelection}
            />
            <label
              htmlFor={`unit-photo-input-${unitId}`}
              className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-pill border border-border-strong bg-surface px-4 text-[13px] font-semibold text-ink transition-colors hover:border-text/50 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-primary"
            >
              Choose files
            </label>
          </div>

          {validationErrors.length > 0 && (
            <Alert>
              <ul className="grid gap-1">
                {validationErrors.map((message) => (
                  <li key={message}>{message}</li>
                ))}
              </ul>
            </Alert>
          )}

          {selectedPhotos.length > 0 && (
            <section aria-label="Photos to upload" className="grid gap-4">
              <h3 className="text-sm font-semibold text-ink">Ready to upload</h3>
              <ul className="grid gap-3 sm:grid-cols-3">
                {selectedPhotos.map((selected, index) => (
                  <li key={selected.id} className="grid gap-2 overflow-hidden rounded-card border border-border bg-surface">
                    <div className="relative aspect-[4/3] bg-sand">
                      <img src={selected.previewUrl} alt={`Selected photo ${index + 1}`} className="size-full object-cover" />
                      {!isUploading && (
                        <button
                          type="button"
                          aria-label={`Remove ${selected.file.name}`}
                          onClick={() => removeSelected(selected.id)}
                          className="absolute top-2 right-2 grid size-7 place-items-center rounded-full bg-white/90 text-ink shadow-card hover:bg-white"
                        >
                          <X className="size-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                    <div className="grid gap-1.5 px-3 pb-3">
                      <p className="truncate text-xs text-text" title={selected.file.name}>
                        {selected.file.name}
                      </p>
                      {progressByPhoto[selected.id] !== undefined && (
                        <div className="grid gap-1">
                          <div className="h-1.5 overflow-hidden rounded-pill bg-sand-muted">
                            <div
                              className="h-full rounded-pill bg-olive transition-[width] duration-300"
                              style={{ width: `${progressByPhoto[selected.id]}%` }}
                            />
                          </div>
                          <span className="text-[11px] text-muted">{progressByPhoto[selected.id]}%</span>
                        </div>
                      )}
                      {uploadErrors[selected.id] && (
                        <p role="alert" className="text-xs text-danger">
                          {uploadErrors[selected.id]}
                        </p>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
              <div className="flex justify-end">
                <Button
                  variant="primary"
                  icon={<Upload />}
                  disabled={isUploading || !selectedPhotos.length}
                  loading={isUploading}
                  onClick={() => void uploadSelected()}
                >
                  Upload {selectedPhotos.length} {selectedPhotos.length === 1 ? "photo" : "photos"}
                </Button>
              </div>
            </section>
          )}

          {deletePhotoMutation.isError && <Alert>{getApiErrorMessage(deletePhotoMutation.error)}</Alert>}

          {photos.length > 0 && (
            <section aria-label="Uploaded photos" className="grid gap-4">
              <h3 className="text-sm font-semibold text-ink">On this listing</h3>
              <ul className="grid gap-3 sm:grid-cols-3">
                {photos.map(({ photo, fileName }, index) => (
                  <li key={photo.id} className="grid gap-2 overflow-hidden rounded-card border border-border bg-surface">
                    <div className="relative aspect-[4/3] bg-sand">
                      <img src={photo.url} alt={`Listing photo ${index + 1}`} className="size-full object-cover" />
                      {index === 0 && (
                        <span className="absolute top-2 left-2 rounded-pill bg-ink/80 px-2 py-0.5 text-[11px] font-semibold text-white">
                          Cover
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-2 px-3 pb-3">
                      <p className="min-w-0 truncate text-xs text-text" title={fileName}>
                        {fileName}
                      </p>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-danger hover:bg-danger-soft"
                        disabled={busy}
                        aria-label={`Delete photo ${index + 1}`}
                        onClick={() => {
                          if (window.confirm("Delete this photo? This cannot be undone.")) {
                            deletePhotoMutation.mutate(photo.id);
                          }
                        }}
                      >
                        Delete
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </Modal>
    </>
  );
}
