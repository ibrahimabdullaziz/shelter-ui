import { useQuery } from "@tanstack/react-query";
import { House, Pencil, Plus, Trash2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { listCategories, listCities, listCurrencies } from "../api/catalog";
import { listMyUnits } from "../api/units";
import { HostUnitForm } from "../components/features/units/HostUnitForm";
import { UnitPhotoUpload, type UploadedUnitPhoto } from "../components/features/units/UnitPhotoUpload";
import { Alert } from "../components/ui/Alert";
import { Button } from "../components/ui/Button";
import { EmptyState } from "../components/ui/EmptyState";
import { Modal } from "../components/ui/Modal";
import { QueryErrorState } from "../components/ui/QueryErrorState";
import { Skeleton } from "../components/ui/Skeleton";
import { StatusBadge } from "../components/ui/StatusBadge";
import { Switch } from "../components/ui/Switch";
import { toast } from "../components/ui/toastStore";
import { useCatalog } from "../hooks/useCatalog";
import { useHostUnitMutations } from "../hooks/useHostUnitMutations";
import { formatPrice } from "../lib/format";
import { getApiErrorMessage } from "../lib/getApiErrorMessage";
import { ease } from "../lib/motion";
import { catalogKeys } from "../queries/catalogKeys";
import { unitKeys } from "../queries/unitKeys";
import type { CreateUnitPayload, Unit } from "../types/api";

export default function HostUnitsPage() {
  const [isCreating, setIsCreating] = useState(false);
  const [editingUnit, setEditingUnit] = useState<Unit | null>(null);
  const [uploadedPhotosByUnit, setUploadedPhotosByUnit] = useState<Record<string, UploadedUnitPhoto[]>>({});
  const unitsQuery = useQuery({ queryKey: unitKeys.mine(), queryFn: listMyUnits, staleTime: 30_000 });
  const citiesQuery = useQuery({ queryKey: catalogKeys.cities(), queryFn: listCities, staleTime: 5 * 60_000 });
  const categoriesQuery = useQuery({
    queryKey: catalogKeys.categories(),
    queryFn: listCategories,
    staleTime: 5 * 60_000,
  });
  const currenciesQuery = useQuery({
    queryKey: catalogKeys.currencies(),
    queryFn: listCurrencies,
    staleTime: 5 * 60_000,
  });
  const { locationLabel, currencyCode } = useCatalog();
  const units = unitsQuery.data ?? [];
  const cities = citiesQuery.data ?? [];
  const categories = categoriesQuery.data ?? [];
  const currencies = currenciesQuery.data ?? [];
  const unitMutations = useHostUnitMutations();
  const catalogsLoading = citiesQuery.isLoading || categoriesQuery.isLoading || currenciesQuery.isLoading;
  const catalogsHaveError = citiesQuery.isError || categoriesQuery.isError || currenciesQuery.isError;
  const catalogsReady =
    !catalogsLoading && !catalogsHaveError && cities.length > 0 && categories.length > 0 && currencies.length > 0;
  const editorOpen = isCreating || editingUnit !== null;
  const isMutating =
    unitMutations.create.isPending ||
    unitMutations.update.isPending ||
    unitMutations.setActive.isPending ||
    unitMutations.remove.isPending;
  const operationError = [unitMutations.setActive.error, unitMutations.remove.error].find(Boolean);

  const closeEditor = () => {
    setIsCreating(false);
    setEditingUnit(null);
    unitMutations.create.reset();
    unitMutations.update.reset();
  };
  const retryCatalogs = () =>
    void Promise.all([citiesQuery.refetch(), categoriesQuery.refetch(), currenciesQuery.refetch()]);

  const handleSubmit = (payload: CreateUnitPayload) => {
    if (editingUnit) {
      unitMutations.update.mutate(
        { id: editingUnit.id, payload },
        {
          onSuccess: () => {
            toast.success("Listing updated.");
            closeEditor();
          },
        },
      );
    } else {
      unitMutations.create.mutate(payload, {
        onSuccess: () => {
          toast.success("Listing created. Add photos to help it stand out.");
          closeEditor();
        },
      });
    }
  };

  return (
    <section aria-labelledby="host-units-title" className="grid gap-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="host-units-title" className="text-2xl text-ink">
            My units
          </h2>
          <p className="mt-1 text-sm text-text">Turn a place on or off, edit its details, or add photos.</p>
        </div>
        <Button variant="primary" icon={<Plus />} onClick={() => setIsCreating(true)}>
          Add a place
        </Button>
      </div>

      <Modal
        isOpen={editorOpen}
        onClose={closeEditor}
        size="large"
        title={editingUnit ? "Edit place" : "Add a place"}
        label={editingUnit ? "Edit place" : "Add a place"}
      >
        <div className="p-6">
          <HostUnitForm
            key={editingUnit?.id ?? "new-unit"}
            unit={editingUnit ?? undefined}
            cities={cities}
            categories={categories}
            currencies={currencies}
            catalogsLoading={catalogsLoading}
            catalogsReady={catalogsReady}
            catalogsHaveError={catalogsHaveError}
            isPending={unitMutations.create.isPending || unitMutations.update.isPending}
            error={unitMutations.create.error ?? unitMutations.update.error}
            onRetryCatalogs={retryCatalogs}
            onSubmit={handleSubmit}
            onCancel={closeEditor}
          />
        </div>
      </Modal>

      {operationError != null && <Alert>{getApiErrorMessage(operationError)}</Alert>}
      {catalogsHaveError && !editorOpen && (
        <QueryErrorState error={citiesQuery.error ?? categoriesQuery.error ?? currenciesQuery.error} onRetry={retryCatalogs} />
      )}

      {unitsQuery.isLoading ? (
        <div className="grid gap-5 sm:grid-cols-2" role="status" aria-label="Loading your places">
          <Skeleton className="h-72 rounded-hero" />
          <Skeleton className="h-72 rounded-hero" />
        </div>
      ) : unitsQuery.isError ? (
        <QueryErrorState error={unitsQuery.error} onRetry={() => void unitsQuery.refetch()} />
      ) : units.length === 0 ? (
        <EmptyState
          icon={<House className="size-6" />}
          title="No places listed yet"
          description="Create a listing to start welcoming guests."
          action={
            <Button variant="primary" onClick={() => setIsCreating(true)}>
              Add your first place
            </Button>
          }
        />
      ) : (
        <motion.div layout className="grid gap-6 sm:grid-cols-2">
          <AnimatePresence mode="popLayout" initial={false}>
            {units.map((unit) => {
              const photo = unit.photos?.[0]?.url;
              return (
                <motion.article
                  key={unit.id}
                  layout="position"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0, transition: { duration: 0.3, ease: ease.out } }}
                  exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.2 } }}
                  className="grid overflow-hidden rounded-hero border border-border bg-surface shadow-card"
                >
                  <div className="relative aspect-[16/10] bg-sand">
                    {photo ? (
                      <img src={photo} alt="" loading="lazy" className="size-full object-cover" />
                    ) : (
                      <div aria-hidden="true" className="grid size-full place-items-center text-primary">
                        <House className="size-8" />
                      </div>
                    )}
                    <div className="absolute top-3 left-3">
                      <StatusBadge tone={unit.isActive ? "positive" : "neutral"}>
                        {unit.isActive ? "Listed" : "Hidden"}
                      </StatusBadge>
                    </div>
                  </div>

                  <div className="grid gap-3 p-5">
                    <div>
                      <h3 className="text-xl leading-snug text-ink">{unit.title}</h3>
                      <p className="mt-1 text-[13px] text-text">
                        {[locationLabel(unit.cityId), `Up to ${unit.maxGuests} guests`].filter(Boolean).join(" · ")}
                      </p>
                      <p className="mt-2 text-sm font-semibold text-ink">
                        {formatPrice(unit.pricePerNight, currencyCode(unit.currencyId))}
                        <span className="font-normal text-text"> / night</span>
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-3 rounded-card bg-sand/60 px-3.5 py-2.5">
                      <span className="text-[13px] font-medium text-ink">
                        {unit.isActive ? "Visible to guests" : "Hidden from guests"}
                      </span>
                      <Switch
                        label={`Show ${unit.title} to guests`}
                        checked={Boolean(unit.isActive)}
                        disabled={isMutating}
                        onChange={(next) =>
                          unitMutations.setActive.mutate(
                            { id: unit.id, isActive: next },
                            {
                              onSuccess: () => toast.success(next ? "Listing is live." : "Listing is hidden."),
                            },
                          )
                        }
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Button size="sm" variant="outline" icon={<Pencil />} disabled={isMutating} onClick={() => setEditingUnit(unit)}>
                        Edit
                      </Button>
                      <UnitPhotoUpload
                        unitId={unit.id}
                        photos={uploadedPhotosByUnit[unit.id] ?? []}
                        onPhotoUploaded={(uploaded) =>
                          setUploadedPhotosByUnit((current) => ({
                            ...current,
                            [unit.id]: [...(current[unit.id] ?? []), uploaded],
                          }))
                        }
                        onPhotoDeleted={(photoId) =>
                          setUploadedPhotosByUnit((current) => ({
                            ...current,
                            [unit.id]: (current[unit.id] ?? []).filter(({ photo }) => photo.id !== photoId),
                          }))
                        }
                      />
                      <Button
                        size="sm"
                        variant="ghost"
                        icon={<Trash2 />}
                        className="ml-auto text-danger hover:bg-danger-soft"
                        disabled={isMutating}
                        onClick={() => {
                          if (window.confirm(`Delete "${unit.title}"? This cannot be undone.`)) {
                            unitMutations.remove.mutate(unit.id, {
                              onSuccess: () => {
                                toast.success("Listing deleted.");
                                setUploadedPhotosByUnit((current) => {
                                  const next = { ...current };
                                  delete next[unit.id];
                                  return next;
                                });
                              },
                            });
                          }
                        }}
                      >
                        Delete
                      </Button>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </motion.div>
      )}
    </section>
  );
}
