import React, { createContext, useContext, useState, useEffect } from 'react';
import type { Activity, Comment, UserSchedule, ScheduledActivity } from '@/types';
import { predefinedActivities } from '@/data/activities';
import { toast } from 'sonner';

interface DataContextType {
  // Activities
  activities: Activity[];
  addCustomActivity: (activity: Omit<Activity, 'id' | 'isCustom' | 'createdAt'>) => void;
  deleteCustomActivity: (id: string) => void;
  
  // Comments
  comments: Comment[];
  addComment: (activityId: string, text: string) => void;
  deleteComment: (commentId: string) => void;
  getCommentsForActivity: (activityId: string) => Comment[];
  
  // User Schedules
  schedules: UserSchedule[];
  createSchedule: (name: string) => UserSchedule;
  deleteSchedule: (id: string) => void;
  addActivityToSchedule: (scheduleId: string, activity: Activity, customStartTime?: string, customEndTime?: string, notes?: string) => void;
  removeActivityFromSchedule: (scheduleId: string, activityId: string) => void;
  reorderScheduleActivities: (scheduleId: string, activityIds: string[]) => void;
  getUserSchedules: (userId: string) => UserSchedule[];
  getScheduleById: (id: string) => UserSchedule | undefined;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: React.ReactNode; userId?: string }> = ({ children, userId }) => {
  // Initialize activities from localStorage or predefined
  const [activities, setActivities] = useState<Activity[]>(() => {
    const stored = localStorage.getItem('tsv_heiligenrode_activities');
    if (stored) {
      return JSON.parse(stored);
    }
    // First time - save predefined activities
    localStorage.setItem('tsv_heiligenrode_activities', JSON.stringify(predefinedActivities));
    return predefinedActivities;
  });

  const [comments, setComments] = useState<Comment[]>(() => {
    const stored = localStorage.getItem('tsv_heiligenrode_comments');
    return stored ? JSON.parse(stored) : [];
  });

  const [schedules, setSchedules] = useState<UserSchedule[]>(() => {
    const stored = localStorage.getItem('tsv_heiligenrode_schedules');
    return stored ? JSON.parse(stored) : [];
  });

  // Persist to localStorage whenever state changes
  useEffect(() => {
    localStorage.setItem('tsv_heiligenrode_activities', JSON.stringify(activities));
  }, [activities]);

  useEffect(() => {
    localStorage.setItem('tsv_heiligenrode_comments', JSON.stringify(comments));
  }, [comments]);

  useEffect(() => {
    localStorage.setItem('tsv_heiligenrode_schedules', JSON.stringify(schedules));
  }, [schedules]);

  // Activity operations
  const addCustomActivity = (activityData: Omit<Activity, 'id' | 'isCustom' | 'createdAt'>) => {
    const newActivity: Activity = {
      ...activityData,
      id: `custom_${Date.now()}`,
      isCustom: true,
      createdAt: new Date().toISOString(),
    };
    setActivities(prev => [...prev, newActivity]);
    toast.success('Aktivität erfolgreich hinzugefügt!');
  };

  const deleteCustomActivity = (id: string) => {
    setActivities(prev => prev.filter(a => a.id !== id));
    // Also remove from all schedules
    setSchedules(prev => prev.map(schedule => ({
      ...schedule,
      activities: schedule.activities.filter(a => a.activityId !== id)
    })));
    toast.success('Aktivität gelöscht');
  };

  // Comment operations
  const addComment = (activityId: string, text: string) => {
    if (!userId) {
      toast.error('Bitte melde dich an, um zu kommentieren');
      return;
    }
    
    const currentUser = JSON.parse(localStorage.getItem('tsv_heiligenrode_current_user') || '{}');
    const newComment: Comment = {
      id: `comment_${Date.now()}`,
      activityId,
      userId,
      username: currentUser.username || 'Anonym',
      text,
      createdAt: new Date().toISOString(),
    };
    setComments(prev => [...prev, newComment]);
    toast.success('Kommentar hinzugefügt!');
  };

  const deleteComment = (commentId: string) => {
    setComments(prev => prev.filter(c => c.id !== commentId));
    toast.success('Kommentar gelöscht');
  };

  const getCommentsForActivity = (activityId: string) => {
    return comments.filter(c => c.activityId === activityId).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  };

  // Schedule operations
  const createSchedule = (name: string): UserSchedule => {
    if (!userId) {
      toast.error('Bitte melde dich an, um einen Zeitplan zu erstellen');
      throw new Error('Not authenticated');
    }
    
    const newSchedule: UserSchedule = {
      id: `schedule_${Date.now()}`,
      userId,
      name,
      activities: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setSchedules(prev => [...prev, newSchedule]);
    toast.success('Zeitplan erstellt!');
    return newSchedule;
  };

  const deleteSchedule = (id: string) => {
    setSchedules(prev => prev.filter(s => s.id !== id));
    toast.success('Zeitplan gelöscht');
  };

  const addActivityToSchedule = (scheduleId: string, activity: Activity, customStartTime?: string, customEndTime?: string, notes?: string) => {
    setSchedules(prev => prev.map(schedule => {
      if (schedule.id !== scheduleId) return schedule;
      
      // Check if activity already exists in schedule
      if (schedule.activities.some(a => a.activityId === activity.id)) {
        toast.error('Aktivität bereits im Zeitplan');
        return schedule;
      }

      const scheduledActivity: ScheduledActivity = {
        scheduleId,
        activityId: activity.id,
        activity,
        customStartTime,
        customEndTime,
        notes,
        order: schedule.activities.length,
      };

      toast.success('Aktivität zum Zeitplan hinzugefügt!');
      return {
        ...schedule,
        activities: [...schedule.activities, scheduledActivity],
        updatedAt: new Date().toISOString(),
      };
    }));
  };

  const removeActivityFromSchedule = (scheduleId: string, activityId: string) => {
    setSchedules(prev => prev.map(schedule => {
      if (schedule.id !== scheduleId) return schedule;
      return {
        ...schedule,
        activities: schedule.activities.filter(a => a.activityId !== activityId),
        updatedAt: new Date().toISOString(),
      };
    }));
    toast.success('Aktivität entfernt');
  };

  const reorderScheduleActivities = (scheduleId: string, activityIds: string[]) => {
    setSchedules(prev => prev.map(schedule => {
      if (schedule.id !== scheduleId) return schedule;
      
      const reordered = activityIds.map((id, index) => {
        const activity = schedule.activities.find(a => a.activityId === id);
        return activity ? { ...activity, order: index } : null;
      }).filter(Boolean) as ScheduledActivity[];

      return {
        ...schedule,
        activities: reordered,
        updatedAt: new Date().toISOString(),
      };
    }));
  };

  const getUserSchedules = (userId: string) => {
    return schedules.filter(s => s.userId === userId).sort((a, b) => 
      new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  };

  const getScheduleById = (id: string) => {
    return schedules.find(s => s.id === id);
  };

  return (
    <DataContext.Provider value={{
      activities,
      addCustomActivity,
      deleteCustomActivity,
      comments,
      addComment,
      deleteComment,
      getCommentsForActivity,
      schedules,
      createSchedule,
      deleteSchedule,
      addActivityToSchedule,
      removeActivityFromSchedule,
      reorderScheduleActivities,
      getUserSchedules,
      getScheduleById,
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
