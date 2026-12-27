import type { RouteRecordRaw } from 'vue-router';
import { createRouter, createWebHistory } from 'vue-router';

const routes: RouteRecordRaw[] = [
  { path: '/', name: 'home', component: () => import('@/views/HomeView.vue') },
  { path: '/players', name: 'players', component: () => import('@/views/PlayersView.vue') },
  { path: '/pub/:id', name: 'pub', component: () => import('@/views/PubView.vue'), props: true },
  { path: '/packs', redirect: '/' },
  { path: '/teams', name: 'teams', component: () => import('@/views/TeamsView.vue') },
  { path: '/play', name: 'play', component: () => import('@/views/PlayView.vue') },
  { path: '/summary', name: 'summary', component: () => import('@/views/SummaryView.vue') },
  { path: '/settings', name: 'settings', component: () => import('@/views/SettingsView.vue') },
  { path: '/:pathMatch(.*)*', redirect: '/' },
];

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior: () => ({ top: 0 }),
});

export default router;
