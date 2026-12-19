import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { MessageSquareText, Star } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Link, useLocation } from "react-router-dom";
import { listMyBookings } from "../../../api/bookings";
import { createUnitReview } from "../../../api/reviews";
import { useCurrentUserQuery } from "../../../hooks/useAuthQueries";
import { useUnitReviews } from "../../../hooks/useUnitReviews";
import { cn } from "../../../lib/cn";
import { getApiErrorMessage } from "../../../lib/getApiErrorMessage";
import { fullName } from "../../../lib/names";
import { revealOnScroll, spring } from "../../../lib/motion";
import { canActAsGuest } from "../../../lib/roles";
import {
  createReviewSchema,
  type CreateReviewFormValues,
} from "../../../lib/validation/reviewSchemas";
import { bookingKeys } from "../../../queries/bookingKeys";
import { reviewKeys } from "../../../queries/reviewKeys";
import { hasFinishedStay } from "../../../lib/bookingRules";
import type { Review } from "../../../types/api";
import { Avatar } from "../../ui/Avatar";
import { Button } from "../../ui/Button";
import { Field, Textarea } from "../../ui/Field";
import { Modal } from "../../ui/Modal";
import { QueryErrorState } from "../../ui/QueryErrorState";
import { Stars } from "../../ui/Rating";
import { Skeleton } from "../../ui/Skeleton";
import { toast } from "../../ui/toastStore";

const PREVIEW_COUNT = 4;


function reviewDate(value?: string) {
  if (!value) return undefined;
  return new Date(value).toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

function ReviewCard({ review, index = 0 }: { review: Review; index?: number }) {
  const name = fullName(review.guest?.firstName, review.guest?.lastName) || "Guest";

  return (
    <motion.li
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ delay: (index % 2) * 0.08, duration: 0.45 }}
      className="grid content-start gap-3 rounded-card border border-border bg-surface p-5 shadow-card"
    >
      <div className="flex items-center gap-3">
        <Avatar firstName={review.guest?.firstName} lastName={review.guest?.lastName} />
        <div className="grid leading-tight">
          <span className="text-sm font-semibold text-ink">{name}</span>
          {reviewDate(review.createdAt) && (
            <span className="text-xs text-muted">{reviewDate(review.createdAt)}</span>
          )}
        </div>
      </div>
      <Stars value={review.rating} />
      <p className="text-sm leading-relaxed text-text">
        {review.comment?.trim() || <span className="italic text-muted">No comment left.</span>}
      </p>
    </motion.li>
  );
}

export function UnitReviews({ unitId }: { unitId: string }) {
  const location = useLocation();
  const { data: user } = useCurrentUserQuery();
  const { reviews, averageRating, isLoading, isError, error, refetch } = useUnitReviews(unitId);
  const [showAll, setShowAll] = useState(false);

  const actsAsGuest = canActAsGuest(user?.role);
  const bookingsQuery = useQuery({
    queryKey: bookingKeys.mine(),
    queryFn: listMyBookings,
    enabled: actsAsGuest,
    staleTime: 30_000,
    retry: false,
  });
  const hasReviewed = Boolean(user && reviews.some((review) => review.guestId === user.id));
  const canReview =
    actsAsGuest && !hasReviewed && hasFinishedStay(bookingsQuery.data ?? [], unitId);

  return (
    <section aria-labelledby="reviews-title" className="grid gap-6">
      <h2 id="reviews-title" className="flex items-center gap-2 text-[22px] text-ink">
        {averageRating !== undefined ? (
          <>
            <Star className="size-5 fill-star text-star" aria-hidden="true" />
            {averageRating.toFixed(2)}
            <span className="text-muted" aria-hidden="true">·</span>
            {reviews.length} {reviews.length === 1 ? "review" : "reviews"}
          </>
        ) : (
          "Reviews"
        )}
      </h2>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2" aria-busy="true" aria-label="Loading reviews">
          {[0, 1].map((key) => (
            <Skeleton key={key} className="h-36 rounded-card" />
          ))}
        </div>
      ) : isError ? (
        <QueryErrorState error={error} onRetry={() => void refetch()} />
      ) : reviews.length === 0 ? (
        <div className="flex items-center gap-3 rounded-card border border-dashed border-border-strong px-5 py-6 text-sm text-text">
          <MessageSquareText className="size-5 text-primary" aria-hidden="true" />
          No reviews yet. Guests can review this stay after they've stayed.
        </div>
      ) : (
        <>
          <ul className="grid gap-4 sm:grid-cols-2">
            {reviews.slice(0, PREVIEW_COUNT).map((review, index) => (
              <ReviewCard key={review.id} review={review} index={index} />
            ))}
          </ul>
          {reviews.length > PREVIEW_COUNT && (
            <Button variant="outline" size="sm" className="justify-self-start" onClick={() => setShowAll(true)}>
              Show all {reviews.length} reviews
            </Button>
          )}
        </>
      )}

      {canReview && <ReviewForm unitId={unitId} />}

      {!user && (
        <p className="text-[13px] text-text">
          Stayed here?{" "}
          <Link to="/login" state={{ from: location }} className="font-semibold text-primary-strong hover:underline">
            Log in to leave a review
          </Link>
        </p>
      )}

      <Modal
        isOpen={showAll}
        onClose={() => setShowAll(false)}
        size="large"
        title={averageRating !== undefined ? `★ ${averageRating.toFixed(2)} · ${reviews.length} reviews` : "Reviews"}
      >
        <ul className="grid gap-4 p-6 sm:grid-cols-2">
          {reviews.map((review) => (
            <ReviewCard key={review.id} review={review} />
          ))}
        </ul>
      </Modal>
    </section>
  );
}

function StarPicker({
  value,
  onChange,
  invalid,
}: {
  value: number | undefined;
  onChange: (rating: number) => void;
  invalid: boolean;
}) {
  const [hovered, setHovered] = useState(0);
  const shown = hovered || value || 0;
  const labels = ["", "Poor", "Fair", "Good", "Great", "Wonderful"];

  return (
    <div className="flex items-center gap-3">
      <div
        role="radiogroup"
        aria-label="Your rating"
        aria-invalid={invalid || undefined}
        className="flex"
        onMouseLeave={() => setHovered(0)}
      >
        {[1, 2, 3, 4, 5].map((rating) => (
          <motion.button
            key={rating}
            type="button"
            role="radio"
            aria-checked={value === rating}
            aria-label={`${rating} ${rating === 1 ? "star" : "stars"}`}
            onMouseEnter={() => setHovered(rating)}
            onClick={() => onChange(rating)}
            whileTap={{ scale: 0.8 }}
            animate={value === rating ? { scale: [1, 1.25, 1] } : { scale: 1 }}
            transition={spring.pop}
            className="grid size-9 place-items-center"
          >
            <Star
              aria-hidden="true"
              className={cn(
                "size-6 transition-colors duration-150",
                rating <= shown ? "fill-star text-star" : "text-border-strong",
              )}
            />
          </motion.button>
        ))}
      </div>
      <span className="text-sm font-medium text-text" aria-live="polite">
        {labels[shown]}
      </span>
    </div>
  );
}

export function ReviewForm({ unitId, onPosted }: { unitId: string; onPosted?: () => void }) {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: (values: CreateReviewFormValues) =>
      createUnitReview(unitId, { rating: values.rating, comment: values.comment?.trim() || undefined }),
    onSuccess: async () => {
      toast.success("Thanks! Your review is live.");
      onPosted?.();
      await queryClient.invalidateQueries({ queryKey: reviewKeys.byUnit(unitId) });
    },
  });
  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateReviewFormValues>({
    resolver: zodResolver(createReviewSchema),
    defaultValues: { comment: "" },
  });

  return (
    <motion.form
      {...revealOnScroll}
      onSubmit={handleSubmit((values) => mutation.mutate(values))}
      noValidate
      className="grid gap-4 rounded-card border border-border bg-sand/60 p-5"
    >
      <div className="grid gap-1">
        <h3 className="text-lg text-ink">How was your stay?</h3>
        <p className="text-[13px] text-text">Your review helps other guests and thanks your host.</p>
      </div>
      <Controller
        control={control}
        name="rating"
        render={({ field }) => (
          <StarPicker value={field.value} onChange={field.onChange} invalid={Boolean(errors.rating)} />
        )}
      />
      <AnimatePresence>
        {errors.rating && (
          <motion.p
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            role="alert"
            className="-mt-2 text-xs text-danger"
          >
            {errors.rating.message}
          </motion.p>
        )}
      </AnimatePresence>
      <Field label="Tell us more (optional)" htmlFor="review-comment">
        <Textarea id="review-comment" rows={3} placeholder="What made it feel like home?" {...register("comment")} />
      </Field>
      {mutation.isError && (
        <p role="alert" className="text-sm text-danger">
          {getApiErrorMessage(mutation.error)}
        </p>
      )}
      <Button type="submit" variant="primary" className="justify-self-start" loading={mutation.isPending}>
        Post review
      </Button>
    </motion.form>
  );
}
