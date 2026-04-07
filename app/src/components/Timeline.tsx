import React from 'react';
import type { UserSchedule, ScheduledActivity } from '@/types';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Trash2, Clock, MapPin, FileText } from 'lucide-react';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';

interface TimelineProps {
  schedule: UserSchedule;
  onRemoveActivity: (activityId: string) => void;
  readOnly?: boolean;
}

const dayOrder = ['friday', 'saturday', 'sunday'];

const dayLabels: Record<string, string> = {
  friday: 'Freitag',
  saturday: 'Samstag',
  sunday: 'Sonntag',
};

const categoryColors: Record<string, string> = {
  sport: 'bg-green-100 text-green-800',
  entertainment: 'bg-purple-100 text-purple-800',
  food: 'bg-orange-100 text-orange-800',
  culture: 'bg-amber-100 text-amber-800',
  community: 'bg-green-100 text-green-800',
  family: 'bg-pink-100 text-pink-800',
  logistics: 'bg-gray-100 text-gray-800',
};

export const Timeline: React.FC<TimelineProps> = ({ 
  schedule, 
  onRemoveActivity,
  readOnly = false,
}) => {
  // Group activities by day
  const groupedActivities = React.useMemo(() => {
    const groups: Record<string, ScheduledActivity[]> = {
      friday: [],
      saturday: [],
      sunday: [],
    };
    
    schedule.activities.forEach(activity => {
      const day = activity.activity.day;
      if (day === 'any') {
        // For 'any' day activities, put them in Saturday by default or based on custom time
        groups.saturday.push(activity);
      } else if (groups[day]) {
        groups[day].push(activity);
      }
    });
    
    // Sort each day by order or time
    Object.keys(groups).forEach(day => {
      groups[day].sort((a, b) => {
        if (a.customStartTime && b.customStartTime) {
          return a.customStartTime.localeCompare(b.customStartTime);
        }
        return a.order - b.order;
      });
    });
    
    return groups;
  }, [schedule.activities]);

  const hasActivities = schedule.activities.length > 0;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-xl font-bold text-[#248f24]">{schedule.name}</h3>
          <p className="text-sm text-gray-500">
            {schedule.activities.length} Aktivität{schedule.activities.length !== 1 ? 'en' : ''} geplant
          </p>
        </div>
        <div className="text-sm text-gray-400">
          Zuletzt bearbeitet: {format(new Date(schedule.updatedAt), 'PP', { locale: de })}
        </div>
      </div>

      {!hasActivities ? (
        <Card className="border-dashed">
          <CardContent className="py-12 text-center">
            <p className="text-gray-500 mb-2">Noch keine Aktivitäten im Zeitplan</p>
            <p className="text-sm text-gray-400">
              Füge Aktivitäten aus dem Katalog hinzu, um deinen persönlichen Zeitplan zu erstellen.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-8">
          {dayOrder.map(day => {
            const dayActivities = groupedActivities[day];
            if (dayActivities.length === 0) return null;

            return (
              <div key={day} className="space-y-4">
                <div className="flex items-center gap-3">
                  <h4 className="text-lg font-semibold">{dayLabels[day]}</h4>
                  <div className="h-px flex-1 bg-gray-200" />
                  <Badge variant="outline">{dayActivities.length}</Badge>
                </div>

                <div className="space-y-3">
                  {dayActivities.map((scheduledActivity, index) => (
                    <Card 
                      key={`${scheduledActivity.activityId}-${index}`}
                      className="relative overflow-hidden"
                    >
                      <div className={`absolute left-0 top-0 bottom-0 w-1 ${categoryColors[scheduledActivity.activity.category]?.split(' ')[0].replace('bg-', 'bg-').replace('100', '500') || 'bg-gray-500'}`} />
                      
                      <CardContent className="p-4 pl-5">
                        <div className="flex justify-between items-start gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h5 className="font-semibold">{scheduledActivity.activity.name}</h5>
                              <Badge 
                                className={`text-xs ${categoryColors[scheduledActivity.activity.category] || 'bg-gray-100'}`}
                              >
                                {scheduledActivity.activity.category}
                              </Badge>
                            </div>
                            
                            <p className="text-sm text-gray-600 mb-2">
                              {scheduledActivity.activity.description}
                            </p>
                            
                            <div className="flex flex-wrap gap-3 text-xs text-gray-500">
                              {(scheduledActivity.customStartTime || scheduledActivity.activity.timeSlot) && (
                                <div className="flex items-center gap-1">
                                  <Clock className="h-3 w-3" />
                                  <span>
                                    {scheduledActivity.customStartTime || scheduledActivity.activity.timeSlot}
                                    {scheduledActivity.customEndTime && ` - ${scheduledActivity.customEndTime}`}
                                  </span>
                                </div>
                              )}
                              
                              {scheduledActivity.activity.location && (
                                <div className="flex items-center gap-1">
                                  <MapPin className="h-3 w-3" />
                                  <span>{scheduledActivity.activity.location}</span>
                                </div>
                              )}
                              
                              {scheduledActivity.notes && (
                                <div className="flex items-center gap-1 text-amber-600">
                                  <FileText className="h-3 w-3" />
                                  <span>{scheduledActivity.notes}</span>
                                </div>
                              )}
                            </div>
                          </div>
                          
                          {!readOnly && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-red-500 hover:text-red-700 hover:bg-red-50"
                              onClick={() => onRemoveActivity(scheduledActivity.activityId)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
