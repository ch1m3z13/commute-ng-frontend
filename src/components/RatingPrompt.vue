<template>
  <!-- Loading: deciding whether this ride already has a rating from me -->
  <p
    v-if="loading"
    class="text-xs text-on-surface-variant"
  >
    Checking rating…
  </p>

  <!-- Already rated -->
  <p
    v-else-if="done"
    class="text-xs font-medium text-success-strong flex items-center gap-1"
  >
    <span class="material-symbols-rounded text-sm">star</span>
    You rated this ride {{ myRating }}/5. Thanks — it keeps the community honest.
  </p>

  <!-- Prompt -->
  <div
    v-else
    class="space-y-2"
  >
    <p class="text-xs text-on-surface-variant">
      How was your ride{{ counterpartyName ? ` with ${counterpartyName}` : '' }}?
    </p>

    <div
      class="flex items-center gap-0.5"
      role="radiogroup"
      aria-label="Rating from 1 to 5 stars"
    >
      <button
        v-for="n in 5"
        :key="n"
        type="button"
        role="radio"
        :aria-checked="selected === n"
        :aria-label="`${n} star${n === 1 ? '' : 's'}`"
        class="text-2xl leading-none px-0.5 transition-transform active:scale-90"
        :class="n <= selected ? 'text-warning-strong' : 'text-outline/40'"
        @click="selected = n"
      >
        <span
          class="material-symbols-rounded"
          :style="starStyle(n)"
        >star</span>
      </button>
    </div>

    <input
      v-model="comment"
      maxlength="280"
      placeholder="Optional comment"
      class="w-full bg-surface-container-lowest border border-outline-variant/30 rounded-lg px-3 py-2 text-xs text-on-surface"
    >

    <div class="flex items-center gap-2">
      <button
        :disabled="!selected || submitting"
        class="px-4 py-2 rounded-lg bg-primary text-white font-bold text-xs active:scale-95 transition-all disabled:opacity-50"
        @click="submitRating"
      >
        {{ submitting ? 'Sending…' : 'Submit rating' }}
      </button>
      <span
        v-if="error"
        class="text-xs"
        :style="{ color: 'var(--color-error)' }"
      >{{ error }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { api, ApiClientError } from '../lib/api';

const props = defineProps<{
  rideId: string;
  counterpartyName?: string;
}>();

const loading = ref(true);
const done = ref(false);
const submitting = ref(false);
const selected = ref(0);
const comment = ref('');
const myRating = ref(0);
const error = ref('');

/**
 * Filled vs outlined star. Kept out of the template because the CSS property
 * needs a quoted value that doesn't survive template attribute escaping.
 */
function starStyle(n: number) {
  return n <= selected.value ? { fontVariationSettings: "'FILL' 1" } : {};
}

/**
 * Ratings exist per (ride, rater), so the prompt has to know whether this user
 * already rated before offering the stars again.
 */
async function loadExistingRating() {
  try {
    const { rating } = await api.getRideRating(props.rideId);
    if (rating) {
      myRating.value = rating.rating;
      selected.value = rating.rating;
      done.value = true;
    }
  } catch {
    // A missing/unreadable rating must not block the card — leave the prompt up.
  } finally {
    loading.value = false;
  }
}

async function submitRating() {
  if (!selected.value || submitting.value) return;
  submitting.value = true;
  error.value = '';
  try {
    await api.rateRide(props.rideId, selected.value, comment.value.trim() || undefined);
    myRating.value = selected.value;
    done.value = true;
  } catch (err: unknown) {
    // 409 = already rated (another tab, or a retry) — treat as success.
    if (err instanceof ApiClientError && err.statusCode === 409) {
      myRating.value = selected.value;
      done.value = true;
    } else {
      error.value = err instanceof ApiClientError ? err.message : 'Could not submit rating.';
    }
  } finally {
    submitting.value = false;
  }
}

onMounted(loadExistingRating);
</script>
