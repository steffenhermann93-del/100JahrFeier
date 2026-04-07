import React, { useState, useMemo } from 'react';
import type { Activity, ActivityCategory } from '@/types';
import { ActivityCard } from './ActivityCard';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Plus, Search, Filter } from 'lucide-react';
import { useData } from '@/context/DataContext';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';

interface ActivityListProps {
  onAddToSchedule?: (activity: Activity) => void;
  scheduleActivities?: string[];
}

const categories: { value: ActivityCategory | 'all'; label: string }[] = [
  { value: 'all', label: 'Alle Kategorien' },
  { value: 'sport', label: 'Sport' },
  { value: 'entertainment', label: 'Unterhaltung' },
  { value: 'food', label: 'Gastronomie' },
  { value: 'culture', label: 'Kultur & Historie' },
  { value: 'community', label: 'Gemeinschaft' },
  { value: 'family', label: 'Kinder & Familie' },
  { value: 'logistics', label: 'Logistik' },
];

const days = [
  { value: 'all', label: 'Alle Tage' },
  { value: 'friday', label: 'Freitag' },
  { value: 'saturday', label: 'Samstag' },
  { value: 'sunday', label: 'Sonntag' },
];

export const ActivityList: React.FC<ActivityListProps> = ({ 
  onAddToSchedule,
  scheduleActivities = [],
}) => {
  const { activities, addCustomActivity } = useData();
  const { isAuthenticated, user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ActivityCategory | 'all'>('all');
  const [selectedDay, setSelectedDay] = useState<string>('all');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  
  // New activity form state
  const [newActivity, setNewActivity] = useState({
    name: '',
    description: '',
    category: 'sport' as ActivityCategory,
    subcategory: '',
    targetGroup: '',
    day: 'any' as const,
    timeSlot: '',
    duration: '',
    location: '',
  });

  const filteredActivities = useMemo(() => {
    return activities.filter(activity => {
      const matchesSearch = !searchQuery || 
        activity.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        activity.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        activity.targetGroup.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesCategory = selectedCategory === 'all' || activity.category === selectedCategory;
      
      const matchesDay = selectedDay === 'all' || 
        activity.day === selectedDay || 
        activity.day === 'any';
      
      return matchesSearch && matchesCategory && matchesDay;
    });
  }, [activities, searchQuery, selectedCategory, selectedDay]);

  const handleAddCustomActivity = () => {
    if (!isAuthenticated) {
      toast.error('Bitte melde dich an, um Aktivitäten hinzuzufügen');
      return;
    }
    
    if (!newActivity.name || !newActivity.description) {
      toast.error('Name und Beschreibung sind erforderlich');
      return;
    }

    addCustomActivity({
      ...newActivity,
      createdBy: user?.id,
    });
    
    setNewActivity({
      name: '',
      description: '',
      category: 'sport',
      subcategory: '',
      targetGroup: '',
      day: 'any',
      timeSlot: '',
      duration: '',
      location: '',
    });
    setIsAddDialogOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Aktivitäten suchen..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        
        <Select value={selectedCategory} onValueChange={(v) => setSelectedCategory(v as ActivityCategory | 'all')}>
          <SelectTrigger className="w-full md:w-[200px]">
            <Filter className="h-4 w-4 mr-2" />
            <SelectValue placeholder="Kategorie" />
          </SelectTrigger>
          <SelectContent>
            {categories.map(cat => (
              <SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        
        <Select value={selectedDay} onValueChange={setSelectedDay}>
          <SelectTrigger className="w-full md:w-[180px]">
            <SelectValue placeholder="Tag" />
          </SelectTrigger>
          <SelectContent>
            {days.map(day => (
              <SelectItem key={day.value} value={day.value}>{day.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-[#248f24] hover:bg-[#1f7a20]">
              <Plus className="h-4 w-4 mr-2" />
              Eigene Aktivität
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Eigene Aktivität hinzufügen</DialogTitle>
            </DialogHeader>
            
            <div className="space-y-4 mt-4">
              <div>
                <label className="text-sm font-medium">Name *</label>
                <Input
                  value={newActivity.name}
                  onChange={(e) => setNewActivity({...newActivity, name: e.target.value})}
                  placeholder="z.B. Meine besondere Aktivität"
                />
              </div>
              
              <div>
                <label className="text-sm font-medium">Beschreibung *</label>
                <Input
                  value={newActivity.description}
                  onChange={(e) => setNewActivity({...newActivity, description: e.target.value})}
                  placeholder="Kurze Beschreibung..."
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Kategorie</label>
                  <Select 
                    value={newActivity.category} 
                    onValueChange={(v) => setNewActivity({...newActivity, category: v as ActivityCategory})}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.filter(c => c.value !== 'all').map(cat => (
                        <SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <label className="text-sm font-medium">Unterkategorie</label>
                  <Input
                    value={newActivity.subcategory}
                    onChange={(e) => setNewActivity({...newActivity, subcategory: e.target.value})}
                    placeholder="z.B. Turnier"
                  />
                </div>
              </div>
              
              <div>
                <label className="text-sm font-medium">Zielgruppe</label>
                <Input
                  value={newActivity.targetGroup}
                  onChange={(e) => setNewActivity({...newActivity, targetGroup: e.target.value})}
                  placeholder="z.B. Alle, Kinder, Erwachsene"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Tag</label>
                  <Select 
                    value={newActivity.day} 
                    onValueChange={(v) => setNewActivity({...newActivity, day: v as any})}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {days.filter(d => d.value !== 'all').map(day => (
                        <SelectItem key={day.value} value={day.value}>{day.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <label className="text-sm font-medium">Zeit</label>
                  <Input
                    value={newActivity.timeSlot}
                    onChange={(e) => setNewActivity({...newActivity, timeSlot: e.target.value})}
                    placeholder="z.B. 14:00-16:00"
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Dauer</label>
                  <Input
                    value={newActivity.duration}
                    onChange={(e) => setNewActivity({...newActivity, duration: e.target.value})}
                    placeholder="z.B. 2 Stunden"
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium">Ort</label>
                  <Input
                    value={newActivity.location}
                    onChange={(e) => setNewActivity({...newActivity, location: e.target.value})}
                    placeholder="z.B. Hauptfeld"
                  />
                </div>
              </div>
              
              <Button 
                onClick={handleAddCustomActivity}
                className="w-full bg-[#248f24] hover:bg-[#1f7a20]"
              >
                Aktivität hinzufügen
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
      
      {/* Results count */}
      <div className="text-sm text-gray-500">
        {filteredActivities.length} Aktivität{filteredActivities.length !== 1 ? 'en' : ''} gefunden
      </div>
      
      {/* Activity Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredActivities.map(activity => (
          <ActivityCard
            key={activity.id}
            activity={activity}
            onAddToSchedule={onAddToSchedule ? () => onAddToSchedule(activity) : undefined}
            showAddButton={!!onAddToSchedule}
            isInSchedule={scheduleActivities.includes(activity.id)}
          />
        ))}
      </div>
      
      {filteredActivities.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500">Keine Aktivitäten gefunden.</p>
          <p className="text-sm text-gray-400">Versuche andere Filter oder füge eine eigene Aktivität hinzu.</p>
        </div>
      )}
    </div>
  );
};
