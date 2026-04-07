// Types for TSV 1892 Heiligenrode 100 Years Handball Anniversary Planner

export type User = {
  id: string;
  username: string;
  email: string;
  password: string;
  createdAt: string;
}

export type Activity = {
  id: string;
  name: string;
  description: string;
  category: ActivityCategory;
  subcategory: string;
  targetGroup: string;
  day: 'friday' | 'saturday' | 'sunday' | 'any';
  timeSlot?: string;
  duration?: string;
  location?: string;
  isCustom: boolean;
  createdBy?: string;
  createdAt: string;
}

export type ActivityCategory = 
  | 'sport'
  | 'entertainment'
  | 'food'
  | 'culture'
  | 'community'
  | 'family'
  | 'logistics';

export type Comment = {
  id: string;
  activityId: string;
  userId: string;
  username: string;
  text: string;
  createdAt: string;
}

export type UserSchedule = {
  id: string;
  userId: string;
  name: string;
  activities: ScheduledActivity[];
  createdAt: string;
  updatedAt: string;
}

export type ScheduledActivity = {
  scheduleId: string;
  activityId: string;
  activity: Activity;
  customStartTime?: string;
  customEndTime?: string;
  notes?: string;
  order: number;
}

export type ActivityFilter = {
  category?: ActivityCategory | 'all';
  day?: 'friday' | 'saturday' | 'sunday' | 'all';
  targetGroup?: string;
  searchQuery?: string;
}
