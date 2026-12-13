import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  addDoc,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp
} from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { auth, db, functions, isFirebaseConfigured } from '../firebase/client';
import {
  ActivityLog,
  AnalyticsSummary,
  Category,
  ContactMessage,
  MessageStatus,
  ProfileData,
  Project,
  ProjectRating,
  RatingSummary,
  SiteSettings,
  ThemePreset
} from '../types';
import {
  DEFAULT_PROFILE,
  DEFAULT_SETTINGS,
  DEFAULT_THEME_PRESETS,
  DEMO_CATEGORIES,
  DEMO_PROJECTS,
  INITIAL_ANALYTICS
} from '../config/defaults';
import { getVisitorToken } from '../utils/formatters';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write'
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth?.currentUser?.uid,
      email: auth?.currentUser?.email,
      emailVerified: auth?.currentUser?.emailVerified,
      isAnonymous: auth?.currentUser?.isAnonymous,
      tenantId: auth?.currentUser?.tenantId,
      providerInfo:
        auth?.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email
        })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

const DEMO_STORE_KEY = 'ab_portfolio_demo_store_v1';

interface DemoStoreState {
  profile: ProfileData;
  settings: SiteSettings;
  themes: ThemePreset[];
  categories: Category[];
  projects: Project[];
  ratings: ProjectRating[];
  messages: ContactMessage[];
  analytics: AnalyticsSummary;
  logs: ActivityLog[];
}

function loadDemoStore(): DemoStoreState {
  const raw = localStorage.getItem(DEMO_STORE_KEY);
  if (raw) {
    try {
      return JSON.parse(raw) as DemoStoreState;
    } catch {
      // fall through to defaults
    }
  }
  const initial: DemoStoreState = {
    profile: DEFAULT_PROFILE,
    settings: DEFAULT_SETTINGS,
    themes: DEFAULT_THEME_PRESETS,
    categories: DEMO_CATEGORIES,
    projects: DEMO_PROJECTS,
    ratings: [],
    messages: [],
    analytics: INITIAL_ANALYTICS,
    logs: []
  };
  localStorage.setItem(DEMO_STORE_KEY, JSON.stringify(initial));
  return initial;
}

function saveDemoStore(state: DemoStoreState): void {
  localStorage.setItem(DEMO_STORE_KEY, JSON.stringify(state));
}

function addDemoLog(state: DemoStoreState, action: string, detail: string): void {
  state.logs.unshift({
    id: `log-${Date.now()}`,
    action,
    detail,
    createdAt: new Date().toISOString()
  });
  state.logs = state.logs.slice(0, 40);
}

async function logFirebaseActivity(action: string, detail: string): Promise<void> {
  if (!db) return;
  try {
    await addDoc(collection(db, 'activityLogs'), {
      action,
      detail,
      createdAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'activityLogs');
  }
}

// ================= PUBLIC READS =================
export async function fetchBootstrapData(isAdmin: boolean): Promise<{
  profile: ProfileData;
  settings: SiteSettings;
  themes: ThemePreset[];
  categories: Category[];
  projects: Project[];
}> {
  if (!isFirebaseConfigured || !db) {
    const store = loadDemoStore();
    return {
      profile: store.profile,
      settings: store.settings,
      themes: store.themes,
      categories: isAdmin ? store.categories : store.categories.filter((c) => c.isVisible),
      projects: isAdmin ? store.projects : store.projects.filter((p) => p.isPublished)
    };
  }

  try {
    const [profileSnap, settingsSnap, themesSnap, catSnap, projSnap] = await Promise.all([
      getDoc(doc(db, 'profile', 'main')),
      getDoc(doc(db, 'settings', 'main')),
      getDocs(query(collection(db, 'themes'), limit(50))),
      getDocs(
        isAdmin
          ? query(collection(db, 'categories'), orderBy('order', 'asc'), limit(100))
          : query(collection(db, 'categories'), where('isVisible', '==', true), orderBy('order', 'asc'), limit(100))
      ),
      getDocs(
        isAdmin
          ? query(collection(db, 'projects'), orderBy('displayOrder', 'asc'), limit(200))
          : query(collection(db, 'projects'), where('isPublished', '==', true), orderBy('displayOrder', 'asc'), limit(200))
      )
    ]);

    const profile = profileSnap.exists() ? (profileSnap.data() as ProfileData) : DEFAULT_PROFILE;
    const settings = settingsSnap.exists() ? (settingsSnap.data() as SiteSettings) : DEFAULT_SETTINGS;
    const themes = themesSnap.empty
      ? DEFAULT_THEME_PRESETS
      : themesSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ThemePreset, 'id'>) }));

    const categories = catSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Category, 'id'>) }));
    const projects = projSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Project, 'id'>) }));

    return { profile, settings, themes, categories, projects };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'bootstrap');
  }
}

export async function fetchProjectRatings(projectId: string, includeHidden = false): Promise<ProjectRating[]> {
  if (!isFirebaseConfigured || !db) {
    const store = loadDemoStore();
    return store.ratings.filter((r) => r.projectId === projectId && (includeHidden || !r.isHidden));
  }

  try {
    const q = includeHidden
      ? query(collection(db, 'ratings'), where('projectId', '==', projectId), orderBy('createdAt', 'desc'), limit(100))
      : query(
          collection(db, 'ratings'),
          where('projectId', '==', projectId),
          where('isHidden', '==', false),
          orderBy('createdAt', 'desc'),
          limit(100)
        );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        projectId: data.projectId,
        projectTitle: data.projectTitle || '',
        score: data.score,
        comment: data.comment || '',
        isHidden: Boolean(data.isHidden),
        isFlagged: Boolean(data.isFlagged),
        createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : String(data.createdAt || '')
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'ratings');
  }
}

// ================= PUBLIC INTERACTIONS =================
export async function submitProjectRating(
  projectId: string,
  score: number,
  comment: string
): Promise<RatingSummary> {
  if (!isFirebaseConfigured || !functions) {
    const store = loadDemoStore();
    const project = store.projects.find((p) => p.id === projectId);
    if (!project) throw new Error('Project not found.');
    if (!project.ratingsEnabled) throw new Error('Ratings are disabled for this project.');

    const ratedKey = `ab_demo_rated_${projectId}`;
    if (localStorage.getItem(ratedKey)) {
      throw new Error('You have already rated this project in this browser.');
    }

    store.ratings.unshift({
      id: `rat-${Date.now()}`,
      projectId,
      projectTitle: project.title.en,
      score,
      comment: comment.trim().slice(0, 500),
      isHidden: false,
      isFlagged: false,
      createdAt: new Date().toISOString()
    });
    localStorage.setItem(ratedKey, '1');

    const visible = store.ratings.filter((r) => r.projectId === projectId && !r.isHidden);
    const dist = { '1': 0, '2': 0, '3': 0, '4': 0, '5': 0 };
    let sum = 0;
    visible.forEach((r) => {
      const k = String(r.score) as keyof typeof dist;
      dist[k] += 1;
      sum += r.score;
    });
    project.ratingSummary = {
      average: visible.length ? Number((sum / visible.length).toFixed(2)) : 0,
      count: visible.length,
      distribution: dist
    };
    store.analytics.totalRatings += 1;
    saveDemoStore(store);
    return project.ratingSummary;
  }

  const callable = httpsCallable<
    { projectId: string; score: number; comment: string; visitorToken: string },
    { success: boolean; summary: RatingSummary }
  >(functions, 'submitProjectRating');
  const res = await callable({
    projectId,
    score,
    comment,
    visitorToken: getVisitorToken()
  });
  return res.data.summary;
}

export async function submitContactMessage(payload: {
  name: string;
  email: string;
  subject: string;
  message: string;
  honeypot?: string;
}): Promise<void> {
  if (!isFirebaseConfigured || !functions) {
    if (payload.honeypot) throw new Error('Invalid submission.');
    const store = loadDemoStore();
    store.messages.unshift({
      id: `msg-${Date.now()}`,
      name: payload.name.trim(),
      email: payload.email.trim(),
      subject: payload.subject.trim(),
      message: payload.message.trim(),
      status: 'unread',
      createdAt: new Date().toISOString()
    });
    store.analytics.totalMessages += 1;
    addDemoLog(store, 'Contact Message', `New inquiry from ${payload.name}`);
    saveDemoStore(store);
    return;
  }

  const callable = httpsCallable(functions, 'submitContactMessage');
  await callable({ ...payload, visitorToken: getVisitorToken() });
}

export async function trackAnalyticsEvent(
  type: 'site_visit' | 'unique_visit' | 'project_view' | 'category_view' | 'site_rating',
  targetId?: string,
  siteRating?: number
): Promise<void> {
  const todayKey = new Date().toISOString().slice(0, 10);

  if (!isFirebaseConfigured || !functions) {
    const store = loadDemoStore();
    let day = store.analytics.daily.find((d) => d.date === todayKey);
    if (!day) {
      day = { date: todayKey, websiteViews: 0, uniqueVisitors: 0, projectViews: 0 };
      store.analytics.daily.push(day);
    }

    if (type === 'site_visit' || type === 'unique_visit') {
      store.analytics.totalWebsiteViews += 1;
      day.websiteViews += 1;
      if (type === 'unique_visit') {
        store.analytics.uniqueVisitors += 1;
        day.uniqueVisitors += 1;
      }
    } else if (type === 'project_view' && targetId) {
      const p = store.projects.find((item) => item.id === targetId);
      if (p) {
        p.viewCount += 1;
        store.analytics.totalProjectViews += 1;
        day.projectViews += 1;
      }
    } else if (type === 'category_view' && targetId) {
      const c = store.categories.find((item) => item.id === targetId);
      if (c) c.viewCount += 1;
    } else if (type === 'site_rating' && typeof siteRating === 'number') {
      store.analytics.siteRatingSum += siteRating;
      store.analytics.siteRatingCount += 1;
    }
    saveDemoStore(store);
    return;
  }

  try {
    const callable = httpsCallable(functions, 'recordAnalyticsEvent');
    await callable({ type, targetId, siteRating });
  } catch {
    // Non-blocking telemetry
  }
}

// ================= ADMIN OPERATIONS =================
export async function saveProfile(profile: ProfileData): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    const store = loadDemoStore();
    store.profile = profile;
    addDemoLog(store, 'Profile Updated', profile.fullName.en);
    saveDemoStore(store);
    return;
  }
  try {
    await setDoc(doc(db, 'profile', 'main'), profile, { merge: true });
    await logFirebaseActivity('Profile Updated', profile.fullName.en);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'profile/main');
  }
}

export async function saveSettings(settings: SiteSettings): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    const store = loadDemoStore();
    store.settings = settings;
    addDemoLog(store, 'Settings Updated', settings.siteTitle.en);
    saveDemoStore(store);
    return;
  }
  try {
    await setDoc(doc(db, 'settings', 'main'), settings, { merge: true });
    await logFirebaseActivity('Settings Updated', settings.siteTitle.en);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'settings/main');
  }
}

export async function saveThemePreset(preset: ThemePreset): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    const store = loadDemoStore();
    const idx = store.themes.findIndex((t) => t.id === preset.id);
    if (idx >= 0) store.themes[idx] = preset;
    else store.themes.push(preset);
    addDemoLog(store, 'Theme Saved', preset.name);
    saveDemoStore(store);
    return;
  }
  try {
    await setDoc(doc(db, 'themes', preset.id), {
      name: preset.name,
      tokens: preset.tokens,
      isDefault: Boolean(preset.isDefault)
    });
    await logFirebaseActivity('Theme Saved', preset.name);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `themes/${preset.id}`);
  }
}

export async function deleteThemePreset(themeId: string): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    const store = loadDemoStore();
    store.themes = store.themes.filter((t) => t.id !== themeId);
    saveDemoStore(store);
    return;
  }
  try {
    await deleteDoc(doc(db, 'themes', themeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `themes/${themeId}`);
  }
}

export async function upsertCategory(category: Category): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    const store = loadDemoStore();
    const idx = store.categories.findIndex((c) => c.id === category.id);
    if (idx >= 0) store.categories[idx] = category;
    else store.categories.push(category);
    store.categories.sort((a, b) => a.order - b.order);
    addDemoLog(store, idx >= 0 ? 'Category Updated' : 'Category Created', category.name.en);
    saveDemoStore(store);
    return;
  }
  try {
    await setDoc(doc(db, 'categories', category.id), category, { merge: true });
    await logFirebaseActivity('Category Saved', category.name.en);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `categories/${category.id}`);
  }
}

export async function deleteCategoryWithReassign(categoryId: string, reassignToCategoryId: string | null): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    const store = loadDemoStore();
    store.projects = store.projects.map((p) => {
      if (p.categoryId !== categoryId) return p;
      return reassignToCategoryId
        ? { ...p, categoryId: reassignToCategoryId }
        : { ...p, categoryId: 'uncategorized', isPublished: false };
    });
    store.categories = store.categories.filter((c) => c.id !== categoryId);
    addDemoLog(store, 'Category Deleted', categoryId);
    saveDemoStore(store);
    return;
  }

  try {
    const affected = await getDocs(query(collection(db, 'projects'), where('categoryId', '==', categoryId)));
    await Promise.all(
      affected.docs.map((projDoc) =>
        updateDoc(
          projDoc.ref,
          reassignToCategoryId
            ? { categoryId: reassignToCategoryId }
            : { categoryId: 'uncategorized', isPublished: false }
        )
      )
    );
    await deleteDoc(doc(db, 'categories', categoryId));
    await logFirebaseActivity('Category Deleted', categoryId);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `categories/${categoryId}`);
  }
}

export async function upsertProject(project: Project): Promise<void> {
  const stamped = { ...project, updatedAt: new Date().toISOString() };
  if (!isFirebaseConfigured || !db) {
    const store = loadDemoStore();
    const idx = store.projects.findIndex((p) => p.id === stamped.id);
    if (idx >= 0) store.projects[idx] = stamped;
    else store.projects.unshift(stamped);
    store.projects.sort((a, b) => a.displayOrder - b.displayOrder);
    addDemoLog(store, idx >= 0 ? 'Project Updated' : 'Project Created', stamped.title.en);
    saveDemoStore(store);
    return;
  }
  try {
    await setDoc(doc(db, 'projects', stamped.id), stamped, { merge: true });
    await logFirebaseActivity('Project Saved', stamped.title.en);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `projects/${stamped.id}`);
  }
}

export async function deleteProject(projectId: string): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    const store = loadDemoStore();
    store.projects = store.projects.filter((p) => p.id !== projectId);
    store.ratings = store.ratings.filter((r) => r.projectId !== projectId);
    addDemoLog(store, 'Project Deleted', projectId);
    saveDemoStore(store);
    return;
  }
  try {
    await deleteDoc(doc(db, 'projects', projectId));
    await logFirebaseActivity('Project Deleted', projectId);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `projects/${projectId}`);
  }
}

export async function fetchAllAdminRatings(): Promise<ProjectRating[]> {
  if (!isFirebaseConfigured || !db) {
    return loadDemoStore().ratings;
  }
  try {
    const snap = await getDocs(query(collection(db, 'ratings'), orderBy('createdAt', 'desc'), limit(200)));
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        projectId: data.projectId,
        projectTitle: data.projectTitle || '',
        score: data.score,
        comment: data.comment || '',
        isHidden: Boolean(data.isHidden),
        isFlagged: Boolean(data.isFlagged),
        createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : ''
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'ratings');
  }
}

export async function moderateRating(ratingId: string, action: 'hide' | 'unhide' | 'delete'): Promise<void> {
  if (!isFirebaseConfigured || !functions) {
    const store = loadDemoStore();
    const target = store.ratings.find((r) => r.id === ratingId);
    if (!target) return;
    if (action === 'delete') {
      store.ratings = store.ratings.filter((r) => r.id !== ratingId);
    } else {
      target.isHidden = action === 'hide';
    }
    const project = store.projects.find((p) => p.id === target.projectId);
    if (project) {
      const visible = store.ratings.filter((r) => r.projectId === project.id && !r.isHidden);
      const dist = { '1': 0, '2': 0, '3': 0, '4': 0, '5': 0 };
      let sum = 0;
      visible.forEach((r) => {
        const k = String(r.score) as keyof typeof dist;
        dist[k] += 1;
        sum += r.score;
      });
      project.ratingSummary = {
        average: visible.length ? Number((sum / visible.length).toFixed(2)) : 0,
        count: visible.length,
        distribution: dist
      };
    }
    addDemoLog(store, 'Rating Moderated', `${action}: ${ratingId}`);
    saveDemoStore(store);
    return;
  }

  const callable = httpsCallable(functions, 'moderateProjectRating');
  await callable({ ratingId, action });
}

export async function fetchAllMessages(): Promise<ContactMessage[]> {
  if (!isFirebaseConfigured || !db) {
    return loadDemoStore().messages;
  }
  try {
    const snap = await getDocs(query(collection(db, 'messages'), orderBy('createdAt', 'desc'), limit(200)));
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        name: data.name,
        email: data.email,
        subject: data.subject,
        message: data.message,
        status: data.status || 'unread',
        createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : ''
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'messages');
  }
}

export async function updateMessageStatus(messageId: string, status: MessageStatus): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    const store = loadDemoStore();
    const msg = store.messages.find((m) => m.id === messageId);
    if (msg) msg.status = status;
    saveDemoStore(store);
    return;
  }
  try {
    await updateDoc(doc(db, 'messages', messageId), { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `messages/${messageId}`);
  }
}

export async function deleteMessage(messageId: string): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    const store = loadDemoStore();
    store.messages = store.messages.filter((m) => m.id !== messageId);
    saveDemoStore(store);
    return;
  }
  try {
    await deleteDoc(doc(db, 'messages', messageId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `messages/${messageId}`);
  }
}

export async function fetchAnalyticsAndLogs(): Promise<{ analytics: AnalyticsSummary; logs: ActivityLog[] }> {
  if (!isFirebaseConfigured || !db) {
    const store = loadDemoStore();
    return { analytics: store.analytics, logs: store.logs };
  }

  try {
    const [sumSnap, allAnalyticsSnap, logsSnap] = await Promise.all([
      getDoc(doc(db, 'analytics', 'summary')),
      getDocs(query(collection(db, 'analytics'), limit(90))),
      getDocs(query(collection(db, 'activityLogs'), orderBy('createdAt', 'desc'), limit(30)))
    ]);

    const s = sumSnap.exists() ? sumSnap.data() : {};
    const daily = allAnalyticsSnap.docs
      .filter((d) => d.id.startsWith('daily_'))
      .map((d) => ({
        date: String(d.data().date || d.id.replace('daily_', '')),
        websiteViews: Number(d.data().websiteViews || 0),
        uniqueVisitors: Number(d.data().uniqueVisitors || 0),
        projectViews: Number(d.data().projectViews || 0)
      }))
      .sort((a, b) => a.date.localeCompare(b.date));

    const logs: ActivityLog[] = logsSnap.docs.map((d) => ({
      id: d.id,
      action: String(d.data().action || ''),
      detail: String(d.data().detail || ''),
      createdAt: d.data().createdAt?.toDate ? d.data().createdAt.toDate().toISOString() : ''
    }));

    return {
      analytics: {
        totalWebsiteViews: Number(s.totalWebsiteViews || 0),
        uniqueVisitors: Number(s.uniqueVisitors || 0),
        totalProjectViews: Number(s.totalProjectViews || 0),
        totalRatings: Number(s.totalRatings || 0),
        totalMessages: Number(s.totalMessages || 0),
        siteRatingSum: Number(s.siteRatingSum || 0),
        siteRatingCount: Number(s.siteRatingCount || 0),
        daily
      },
      logs
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'analytics');
  }
}

export async function seedInitialFirebaseContent(): Promise<void> {
  if (!isFirebaseConfigured || !db) return;
  const firestore = db;
  try {
    await setDoc(doc(firestore, 'profile', 'main'), DEFAULT_PROFILE, { merge: true });
    await setDoc(doc(firestore, 'settings', 'main'), DEFAULT_SETTINGS, { merge: true });
    await Promise.all(
      DEFAULT_THEME_PRESETS.map((t) =>
        setDoc(doc(firestore, 'themes', t.id), { name: t.name, tokens: t.tokens, isDefault: Boolean(t.isDefault) })
      )
    );
    await Promise.all(DEMO_CATEGORIES.map((c) => setDoc(doc(firestore, 'categories', c.id), c)));
    await Promise.all(DEMO_PROJECTS.map((p) => setDoc(doc(firestore, 'projects', p.id), p)));
    await logFirebaseActivity('Database Seeded', 'Initialized default categories, themes, profile & starter portfolio');
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'seed');
  }
}
