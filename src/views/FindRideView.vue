<template>
  <ion-page>
    <header class="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-md shadow-sm shadow-black/5 flex justify-between items-center px-6 h-16">
      <div class="flex items-center gap-3">
        <div class="w-10 h-10 rounded-full overflow-hidden bg-surface-container">
          <div class="w-full h-full flex items-center justify-center bg-primary text-white font-bold">
            E
          </div>
        </div>
        <h1 class="text-xl font-extrabold tracking-tighter text-primary font-headline">CommuteNG</h1>
      </div>
    </header>

    <ion-content class="ion-padding">
      <main class="pt-24 px-6 max-w-2xl mx-auto pb-32" :class="{ 'mt-16': !isLoading && verificationStatus !== 'verified' }">
        <section class="mb-10">
          <h1 class="text-4xl font-headline font-extrabold tracking-tight text-primary leading-tight mb-2">
            Find Your Path
          </h1>
          <p class="text-on-surface-variant font-body text-sm max-w-[80%]">
            Connect with verified executives travelling your route. Arrive refreshed and ready for the corporate day.
          </p>
        </section>

        <div class="bg-surface-container-lowest rounded-xl p-6 shadow-xl relative overflow-hidden">
          <div class="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-bl-full -mr-16 -mt-16 pointer-events-none"></div>
          <form @submit.prevent="handleSearch" class="space-y-8 relative z-10">
            <div class="relative space-y-6">
              <div class="absolute left-6 top-8 bottom-8 w-[2px] border-l-2 border-dashed border-outline-variant/40"></div>

              <div class="flex items-start gap-4">
                <div class="mt-2 w-12 h-12 flex items-center justify-center bg-surface-container-low rounded-full shrink-0 shadow-sm">
                  <span class="material-symbols-outlined text-primary">my_location</span>
                </div>
                <div class="flex-1">
                  <label class="block text-xs font-label uppercase tracking-widest text-on-surface-variant mb-1 ml-1">Leaving From</label>
                  <div class="relative group">
                    <input
                      v-model="search.from"
                      class="w-full bg-transparent border-none border-b-2 border-surface-dim focus:ring-0 focus:border-primary transition-colors py-2 px-1 text-on-surface font-medium placeholder:text-outline/50 placeholder:font-normal"
                      placeholder="Enter workplace or area"
                      type="text"
                    />
                  </div>
                </div>
              </div>

              <div class="flex items-start gap-4">
                <div class="mt-2 w-12 h-12 flex items-center justify-center bg-primary rounded-full shrink-0 shadow-lg shadow-primary/20">
                  <span class="material-symbols-outlined text-white" style="font-variation-settings: 'FILL' 1;">location_on</span>
                </div>
                <div class="flex-1">
                  <label class="block text-xs font-label uppercase tracking-widest text-on-surface-variant mb-1 ml-1">Going To</label>
                  <div class="relative group">
                    <input
                      v-model="search.to"
                      class="w-full bg-transparent border-none border-b-2 border-surface-dim focus:ring-0 focus:border-primary transition-colors py-2 px-1 text-on-surface font-medium placeholder:text-outline/50 placeholder:font-normal"
                      placeholder="Enter destination"
                      type="text"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
              <div>
                <label class="block text-xs font-label uppercase tracking-widest text-on-surface-variant mb-4 ml-1">Preferred Shift</label>
                <div class="flex bg-surface-container-low p-1 rounded-lg">
                  <button
                    @click="search.shift = 'morning'"
                    :class="search.shift === 'morning' ? 'bg-white shadow-sm text-primary' : 'text-on-surface-variant'"
                    class="flex-1 py-2 text-sm font-semibold rounded-md transition-all"
                    type="button"
                  >
                    Morning
                  </button>
                  <button
                    @click="search.shift = 'evening'"
                    :class="search.shift === 'evening' ? 'bg-white shadow-sm text-primary' : 'text-on-surface-variant'"
                    class="flex-1 py-2 text-sm font-semibold rounded-md transition-all"
                    type="button"
                  >
                    Evening
                  </button>
                </div>
              </div>

              <div>
                <label class="block text-xs font-label uppercase tracking-widest text-on-surface-variant mb-4 ml-1">Arrive By</label>
                <div class="relative">
                  <select
                    v-model="search.time"
                    class="w-full appearance-none bg-surface-container-low border-none rounded-lg py-2.5 pl-4 pr-10 text-sm font-semibold text-on-surface focus:ring-2 focus:ring-primary/20"
                  >
                    <option>07:30 AM</option>
                    <option>08:00 AM</option>
                    <option>08:30 AM</option>
                    <option>09:00 AM</option>
                  </select>
                  <div class="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                    <span class="material-symbols-outlined text-on-surface-variant text-xl">expand_more</span>
                  </div>
                </div>
              </div>
            </div>

            <div class="pt-6">
              <button
                type="submit"
                class="w-full bg-gradient-to-br from-primary to-primary-container text-white py-4 rounded-lg font-headline font-bold text-lg shadow-xl shadow-primary/20 hover:shadow-primary/40 active:scale-[0.98] transition-all flex items-center justify-center gap-3"
              >
                <span class="material-symbols-outlined" style="font-variation-settings: 'FILL' 1;">verified_user</span>
                Search Verified Drivers
              </button>
              <p class="text-center text-[11px] text-outline mt-4 font-medium tracking-wide">
                ONLY TOP-TIER VERIFIED PROFESSIONALS ARE LISTED
              </p>
            </div>
          </form>
        </div>

        <section class="mt-12">
          <h3 class="text-xs font-label uppercase tracking-[0.2em] text-on-surface-variant mb-6 flex items-center gap-2">
            <span class="w-8 h-[1px] bg-outline-variant/40"></span>
            Recent Commutes
          </h3>
          <div class="space-y-3">
            <div class="bg-surface-container-low hover:bg-surface-container-high transition-colors p-4 rounded-xl flex items-center justify-between group cursor-pointer">
              <div class="flex items-center gap-4">
                <div class="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm">
                  <span class="material-symbols-outlined text-on-surface-variant">history</span>
                </div>
                <div>
                  <p class="text-sm font-bold text-on-surface">Wuse II → Garki 1</p>
                  <p class="text-[11px] text-on-surface-variant">Last searched: Yesterday</p>
                </div>
              </div>
              <span class="material-symbols-outlined text-outline/40 group-hover:text-primary transition-colors">chevron_right</span>
            </div>
          </div>
        </section>
      </main>

      <nav class="fixed bottom-0 left-0 w-full flex justify-around items-center px-4 pb-6 pt-3 bg-white/80 backdrop-blur-xl shadow-[0_-4px_24px_rgba(0,0,0,0.06)] z-50 rounded-t-2xl">
        <a @click.prevent="router.push('/home')" class="flex flex-col items-center justify-center text-stone-400 px-3 py-1 hover:text-primary transition-all" href="#">
          <span class="material-symbols-outlined mb-1">home</span>
          <span class="font-body text-[11px] font-medium tracking-wide">Home</span>
        </a>
        <a @click.prevent="router.push('/find-ride')" class="flex flex-col items-center justify-center text-primary bg-primary/5 rounded-xl px-3 py-1 transition-all" href="#">
          <span class="material-symbols-outlined mb-1" style="font-variation-settings: 'FILL' 1;">search</span>
          <span class="font-body text-[11px] font-medium tracking-wide">Find Ride</span>
        </a>
        <a @click.prevent="router.push('/offer-ride')" class="flex flex-col items-center justify-center text-stone-400 px-3 py-1 hover:text-primary transition-all" href="#">
          <span class="material-symbols-outlined mb-1">directions_car</span>
          <span class="font-body text-[11px] font-medium tracking-wide">Offer Ride</span>
        </a>
        <a @click.prevent="router.push('/account')" class="flex flex-col items-center justify-center text-stone-400 px-3 py-1 hover:text-primary transition-all" href="#">
          <span class="material-symbols-outlined mb-1">person</span>
          <span class="font-body text-[11px] font-medium tracking-wide">Profile</span>
        </a>
      </nav>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonContent } from '@ionic/vue';
import { useRouter } from 'vue-router';
import { ref } from 'vue';

const router = useRouter();

const search = ref({
  from: 'Maitama District, Abuja',
  to: 'Central Business District',
  shift: 'morning',
  time: '08:00 AM'
});

const handleSearch = () => {
  const query = new URLSearchParams({
    from: search.value.from,
    to: search.value.to,
    shift: search.value.shift,
    time: search.value.time
  });
  router.push(`/ride-results?${query.toString()}`);
};
</script>

<style scoped>
ion-content {
  --background: transparent;
}
</style>
