export interface Task {
  id: string;
  text: string;
  isBold: boolean;
  isItalic: boolean;
  emoji: 'blue' | 'green' | 'yellow' | 'orange' | 'red' | null;
  date: string;
  reminderTime?: string;
}

export interface MultimediaItem {
  id: string;
  title: string;
  fileUrl: string;
  fileType: 'image' | 'video';
  description: string;
  tags: string[];
  richTextConfig: {
    isBold: boolean;
    isItalic: boolean;
    color: string;
  };
}

export interface Category {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  createdAt: number;
}

export interface PatientRecord {
  id: string;
  year: string;
  month: string;
  day: string;
  firstName: string;
  lastName: string;
  age: string;
  address: string;
  phone: string;
  mainComment: string;
  controlStatus: string;
  detailedObservations: string;
  treatments: string;
  totalCost: string;
}

export const DAY_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  Monday: { bg: 'bg-rose-100', text: 'text-rose-800', border: 'border-rose-200' },
  Tuesday: { bg: 'bg-orange-100', text: 'text-orange-800', border: 'border-orange-200' },
  Wednesday: { bg: 'bg-amber-100', text: 'text-amber-800', border: 'border-amber-200' },
  Thursday: { bg: 'bg-emerald-100', text: 'text-emerald-800', border: 'border-emerald-200' },
  Friday: { bg: 'bg-cyan-100', text: 'text-cyan-800', border: 'border-cyan-200' },
  Saturday: { bg: 'bg-blue-100', text: 'text-blue-800', border: 'border-blue-200' },
  Sunday: { bg: 'bg-violet-100', text: 'text-violet-800', border: 'border-violet-200' },
};