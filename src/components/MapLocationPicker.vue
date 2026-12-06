<template>
  <div class="rounded-xl overflow-hidden" style="position:relative;z-index:1;border:1px solid #D4D4D4;">
    <div ref="mapEl" class="w-full" style="height:260px;background:#E5E7EB;"></div>
    <div v-if="reverseResult" class="px-3 py-2 text-xs flex items-center gap-1 truncate" style="background:#FFFBEB;color:#92400E;border-top:1px solid #FDE68A;">
      <span class="material-symbols-rounded text-sm shrink-0">location_on</span>
      <span class="truncate">{{ reverseResult }}</span>
    </div>
    <div class="px-3 py-2 flex items-center justify-end gap-2 bg-white border-t border-neutral-100">
      <button type="button" class="text-sm font-semibold" style="color:#92400E" @click="emit('close')">Cancel</button>
      <button type="button" class="btn-primary px-4" @click="confirm">Use this location</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, nextTick } from 'vue';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { api } from '../lib/api';

interface Selection {
  lat: number;
  lng: number;
  label: string | null;
}

const props = defineProps<{
  lat?: number | null;
  lng?: number | null;
}>();

const emit = defineEmits<{
  (e: 'select', payload: Selection): void;
  (e: 'close'): void;
}>();

const mapEl = ref<HTMLElement | null>(null);
const reverseResult = ref('');
let map: L.Map | null = null;
let marker: L.Marker | null = null;
let lastLat = 0;
let lastLng = 0;

const ABUJA = { lat: 9.064, lng: 7.489 };

/** A clean branded pin as a divIcon — avoids Leaflet's default-marker asset paths. */
function makeIcon(): L.DivIcon {
  return L.divIcon({
    className: '',
    html: `
      <div style="position:relative;width:24px;height:24px;">
        <div style="position:absolute;left:50%;top:50%;width:20px;height:20px;margin:-10px 0 0 -10px;border-radius:9999px 9999px 9999px 0;transform:rotate(-45deg);background:#16A34A;border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.45);"></div>
      </div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 24],
  });
}

async function reverseGeocodeLabel(lat: number, lng: number): Promise<void> {
  reverseResult.value = '';
  try {
    const data = await api.geocode(`${lat},${lng}`);
    const name = data?.results?.[0]?.displayName;
    reverseResult.value = name || '';
  } catch {
    reverseResult.value = '';
  }
}

function syncMarker(lat: number, lng: number): void {
  if (!map) return;
  if (marker) marker.remove();
  marker = L.marker([lat, lng], { draggable: true, icon: makeIcon() }).addTo(map);
  marker.on('dragend', () => {
    const p = marker!.getLatLng();
    lastLat = p.lat;
    lastLng = p.lng;
    void reverseGeocodeLabel(p.lat, p.lng);
  });
  lastLat = lat;
  lastLng = lng;
  void reverseGeocodeLabel(lat, lng);
}

function initMap(): void {
  if (!mapEl.value || map) return;
  const hasInit = props.lat != null && props.lng != null;
  const center: [number, number] = hasInit
    ? [props.lat as number, props.lng as number]
    : [ABUJA.lat, ABUJA.lng];

  map = L.map(mapEl.value, { zoomControl: false, attributionControl: true })
    .setView(center, hasInit ? 15 : 12);

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 19,
  }).addTo(map);

  syncMarker(center[0], center[1]);
}

function confirm(): void {
  emit('select', { lat: lastLat, lng: lastLng, label: reverseResult.value || null });
}

onMounted(async () => {
  await nextTick();
  try {
    initMap();
  } finally {
    // Ionic containers can mount a leaflet map at zero size; the timeout lets
    // layout settle before we force the canvas to measure itself.
    setTimeout(() => map?.invalidateSize(), 250);
  }
});

defineExpose({
  getSelection: (): Selection => ({ lat: lastLat, lng: lastLng, label: reverseResult.value || null }),
});
</script>
