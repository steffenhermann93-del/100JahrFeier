import React, { useState } from 'react';
import { useData } from '@/context/DataContext';
import { useAuth } from '@/context/AuthContext';
import { Timeline } from './Timeline';
import { ActivityList } from './ActivityList';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, Trash2, Calendar } from 'lucide-react';
import { toast } from 'sonner';

export const ScheduleManager: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const { schedules, createSchedule, deleteSchedule, addActivityToSchedule, removeActivityFromSchedule, getUserSchedules } = useData();
  const [newScheduleName, setNewScheduleName] = useState('');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('my-schedules');
  const [selectedScheduleId, setSelectedScheduleId] = useState<string | null>(null);

  const userSchedules = user ? getUserSchedules(user.id) : [];
  const selectedSchedule = selectedScheduleId ? schedules.find(s => s.id === selectedScheduleId) : null;

  const handleCreateSchedule = () => {
    if (!newScheduleName.trim()) {
      toast.error('Bitte gib einen Namen ein');
      return;
    }
    
    try {
      const schedule = createSchedule(newScheduleName);
      setNewScheduleName('');
      setIsCreateDialogOpen(false);
      setSelectedScheduleId(schedule.id);
      setActiveTab('edit-schedule');
    } catch (error) {
      // Error already handled in context
    }
  };

  const handleDeleteSchedule = (scheduleId: string) => {
    if (confirm('Zeitplan wirklich löschen?')) {
      deleteSchedule(scheduleId);
      if (selectedScheduleId === scheduleId) {
        setSelectedScheduleId(null);
        setActiveTab('my-schedules');
      }
    }
  };

  const handleAddActivityToSchedule = (activity: any) => {
    if (!selectedScheduleId) {
      toast.error('Bitte wähle zuerst einen Zeitplan aus');
      return;
    }
    addActivityToSchedule(selectedScheduleId, activity);
  };

  const handleRemoveActivity = (activityId: string) => {
    if (selectedScheduleId) {
      removeActivityFromSchedule(selectedScheduleId, activityId);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="text-center py-12">
        <Calendar className="h-16 w-16 mx-auto text-gray-300 mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">Zeitplan-Planer</h3>
        <p className="text-gray-500 mb-4">
          Melde dich an, um deine persönlichen Zeitpläne zu erstellen und zu verwalten.
        </p>
      </div>
    );
  }

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
      <TabsList className="grid w-full grid-cols-3">
        <TabsTrigger value="my-schedules">Meine Zeitpläne</TabsTrigger>
        <TabsTrigger value="edit-schedule" disabled={!selectedScheduleId}>
          Zeitplan bearbeiten
        </TabsTrigger>
        <TabsTrigger value="add-activities" disabled={!selectedScheduleId}>
          Aktivitäten hinzufügen
        </TabsTrigger>
      </TabsList>

      <TabsContent value="my-schedules" className="space-y-6">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-semibold">Meine Zeitpläne</h3>
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-[#248f24] hover:bg-[#1f7a20]">
                <Plus className="h-4 w-4 mr-2" />
                Neuer Zeitplan
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Neuen Zeitplan erstellen</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-4">
                <div>
                  <label className="text-sm font-medium">Name</label>
                  <Input
                    value={newScheduleName}
                    onChange={(e) => setNewScheduleName(e.target.value)}
                    placeholder="z.B. Mein perfektes Wochenende"
                    onKeyDown={(e) => e.key === 'Enter' && handleCreateSchedule()}
                  />
                </div>
                <Button 
                  onClick={handleCreateSchedule}
                  className="w-full bg-[#248f24] hover:bg-[#1f7a20]"
                >
                  Erstellen
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {userSchedules.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-lg">
            <Calendar className="h-12 w-12 mx-auto text-gray-300 mb-3" />
            <p className="text-gray-500">Noch keine Zeitpläne vorhanden</p>
            <p className="text-sm text-gray-400">Erstelle deinen ersten Zeitplan!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {userSchedules.map(schedule => (
              <div 
                key={schedule.id}
                className="border rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer bg-white"
                onClick={() => {
                  setSelectedScheduleId(schedule.id);
                  setActiveTab('edit-schedule');
                }}
              >
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-semibold text-lg">{schedule.name}</h4>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-red-500 hover:text-red-700"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteSchedule(schedule.id);
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                <p className="text-sm text-gray-500">
                  {schedule.activities.length} Aktivität{schedule.activities.length !== 1 ? 'en' : ''}
                </p>
                <p className="text-xs text-gray-400 mt-2">
                  Erstellt: {new Date(schedule.createdAt).toLocaleDateString('de-DE')}
                </p>
              </div>
            ))}
          </div>
        )}
      </TabsContent>

      <TabsContent value="edit-schedule">
        {selectedSchedule ? (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <Button 
                variant="outline" 
                onClick={() => setActiveTab('my-schedules')}
              >
                ← Zurück zu meinen Zeitplänen
              </Button>
              <Button
                onClick={() => setActiveTab('add-activities')}
                className="bg-[#248f24] hover:bg-[#1f7a20]"
              >
                <Plus className="h-4 w-4 mr-2" />
                Aktivitäten hinzufügen
              </Button>
            </div>
            <Timeline 
              schedule={selectedSchedule}
              onRemoveActivity={handleRemoveActivity}
            />
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-500">Bitte wähle einen Zeitplan aus.</p>
          </div>
        )}
      </TabsContent>

      <TabsContent value="add-activities">
        {selectedSchedule ? (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <Button 
                variant="outline" 
                onClick={() => setActiveTab('edit-schedule')}
              >
                ← Zurück zum Zeitplan
              </Button>
              <h3 className="font-semibold">Aktivitäten zu "{selectedSchedule.name}" hinzufügen</h3>
            </div>
            <ActivityList
              onAddToSchedule={handleAddActivityToSchedule}
              scheduleActivities={selectedSchedule.activities.map(a => a.activityId)}
            />
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-500">Bitte wähle einen Zeitplan aus.</p>
          </div>
        )}
      </TabsContent>
    </Tabs>
  );
};
