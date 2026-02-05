
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { Category, Task, MultimediaItem, PatientRecord } from './types';

const idbStorage = {
  getItem: async (name: string) => {
    return new Promise<string | null>((resolve) => {
      const request = indexedDB.open("DentalMarcosDB", 1);
      request.onupgradeneeded = () => request.result.createObjectStore("state");
      request.onsuccess = () => {
        const db = request.result;
        const tx = db.transaction("state", "readonly");
        const store = tx.objectStore("state");
        const getRequest = store.get(name);
        getRequest.onsuccess = () => resolve(getRequest.result || null);
        getRequest.onerror = () => resolve(null);
      };
      request.onerror = () => resolve(null);
    });
  },
  setItem: async (name: string, value: string) => {
    return new Promise<void>((resolve) => {
      const request = indexedDB.open("DentalMarcosDB", 1);
      request.onupgradeneeded = () => request.result.createObjectStore("state");
      request.onsuccess = () => {
        const db = request.result;
        const tx = db.transaction("state", "readwrite");
        const store = tx.objectStore("state");
        store.put(value, name);
        tx.oncomplete = () => resolve();
      };
    });
  },
  removeItem: async (name: string) => {
    return new Promise<void>((resolve) => {
      const request = indexedDB.open("DentalMarcosDB", 1);
      request.onsuccess = () => {
        const db = request.result;
        const tx = db.transaction("state", "readwrite");
        const store = tx.objectStore("state");
        store.delete(name);
        tx.oncomplete = () => resolve();
      };
    });
  },
};

type View = 'educativo' | 'pacientes' | 'agenda' | 'seguimiento' | 'category-detail';

interface AppState {
  currentView: View;
  selectedCategoryId: string | null;
  categories: Category[];
  categoryMultimedia: Record<string, MultimediaItem[]>;
  tasks: Task[];
  patientRecords: PatientRecord[];
  activePatientFileName: string | null;
  clinicLogo: string | null;
  dayNotifications: Record<string, string>;
  lastNotifiedDay: string | null;
  lastNotifiedCustom: string | null;
  notifiedTaskIds: string[];
  
  setView: (view: View, categoryId?: string) => void;
  addCategory: (category: Category) => void;
  removeCategory: (id: string) => void;
  updateCategory: (id: string, updates: Partial<Category>) => void;
  addMultimedia: (categoryId: string, item: MultimediaItem) => void;
  removeMultimedia: (categoryId: string, itemId: string) => void;
  addTask: (task: Task) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  removeTask: (id: string) => void;
  setPatientData: (fileName: string, records: PatientRecord[]) => void;
  updatePatientRecord: (id: string, updates: Partial<PatientRecord>) => void;
  clearPatientData: () => void;
  setClinicLogo: (logo: string | null) => void;
  setDayNotification: (date: string, time: string | null) => void;
  setLastNotifiedDay: (day: string) => void;
  setLastNotifiedCustom: (val: string) => void;
  markTaskAsNotified: (taskId: string) => void;
  importFullState: (json: string) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      currentView: 'educativo',
      selectedCategoryId: null,
      categories: [],
      categoryMultimedia: {},
      tasks: [],
      patientRecords: [],
      activePatientFileName: null,
      clinicLogo: null,
      dayNotifications: {},
      lastNotifiedDay: null,
      lastNotifiedCustom: null,
      notifiedTaskIds: [],

      setView: (view, categoryId = null) => set({ currentView: view, selectedCategoryId: categoryId }),
      addCategory: (category) => set((state) => ({ categories: [category, ...state.categories] })),
      removeCategory: (id) => set((state) => ({ categories: state.categories.filter((c) => c.id !== id) })),
      updateCategory: (id, updates) => set((state) => ({
        categories: state.categories.map((c) => c.id === id ? { ...c, ...updates } : c)
      })),
      addMultimedia: (categoryId, item) => set((state) => ({
        categoryMultimedia: {
          ...state.categoryMultimedia,
          [categoryId]: [item, ...(state.categoryMultimedia[categoryId] || [])]
        }
      })),
      removeMultimedia: (categoryId, itemId) => set((state) => ({
        categoryMultimedia: {
          ...state.categoryMultimedia,
          [categoryId]: (state.categoryMultimedia[categoryId] || []).filter(i => i.id !== itemId)
        }
      })),
      addTask: (task) => set((state) => ({ tasks: [...state.tasks, task] })),
      updateTask: (id, updates) => set((state) => ({
        tasks: state.tasks.map((t) => t.id === id ? { ...t, ...updates } : t)
      })),
      removeTask: (id) => set((state) => ({ tasks: state.tasks.filter((t) => t.id !== id) })),
      setPatientData: (fileName, records) => set({ activePatientFileName: fileName, patientRecords: records }),
      updatePatientRecord: (id, updates) => set((state) => ({
        patientRecords: state.patientRecords.map(r => r.id === id ? { ...r, ...updates } : r)
      })),
      clearPatientData: () => set({ activePatientFileName: null, patientRecords: [] }),
      setClinicLogo: (logo) => set({ clinicLogo: logo }),
      setDayNotification: (date, time) => set((state) => {
        const newNotifications = { ...state.dayNotifications };
        if (time) newNotifications[date] = time;
        else delete newNotifications[date];
        return { dayNotifications: newNotifications };
      }),
      setLastNotifiedDay: (day) => set({ lastNotifiedDay: day }),
      setLastNotifiedCustom: (val) => set({ lastNotifiedCustom: val }),
      markTaskAsNotified: (taskId) => set((state) => ({
        notifiedTaskIds: [...state.notifiedTaskIds, taskId]
      })),
      importFullState: (json) => {
        try {
          const parsed = JSON.parse(json);
          const data = parsed.state || parsed;
          set({
            categories: data.categories || [],
            categoryMultimedia: data.categoryMultimedia || {},
            tasks: data.tasks || [],
            patientRecords: data.patientRecords || [],
            activePatientFileName: data.activePatientFileName || null,
            clinicLogo: data.clinicLogo || null,
            dayNotifications: data.dayNotifications || {},
            lastNotifiedDay: data.lastNotifiedDay || null,
            lastNotifiedCustom: data.lastNotifiedCustom || null,
            notifiedTaskIds: data.notifiedTaskIds || []
          });
        } catch (e) {
          console.error("Error importando datos", e);
        }
      }
    }),
    { name: 'dental-marcos-storage', storage: createJSONStorage(() => idbStorage) }
  )
);
