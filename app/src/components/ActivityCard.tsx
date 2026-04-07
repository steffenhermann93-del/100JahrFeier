import React, { useState } from 'react';
import type { Activity, Comment } from '@/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { useAuth } from '@/context/AuthContext';
import { useData } from '@/context/DataContext';
import { MessageSquare, Plus, Clock, Users, MapPin, Trash2, Calendar } from 'lucide-react';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';

interface ActivityCardProps {
  activity: Activity;
  onAddToSchedule?: () => void;
  showAddButton?: boolean;
  isInSchedule?: boolean;
}

const categoryColors: Record<string, string> = {
  sport: 'bg-green-100 text-green-800 border-green-200',
  entertainment: 'bg-purple-100 text-purple-800 border-purple-200',
  food: 'bg-orange-100 text-orange-800 border-orange-200',
  culture: 'bg-amber-100 text-amber-800 border-amber-200',
  community: 'bg-green-100 text-green-800 border-green-200',
  family: 'bg-pink-100 text-pink-800 border-pink-200',
  logistics: 'bg-gray-100 text-gray-800 border-gray-200',
};

const categoryLabels: Record<string, string> = {
  sport: 'Sport',
  entertainment: 'Unterhaltung',
  food: 'Gastronomie',
  culture: 'Kultur & Historie',
  community: 'Gemeinschaft',
  family: 'Kinder & Familie',
  logistics: 'Logistik',
};

const dayLabels: Record<string, string> = {
  friday: 'Freitag',
  saturday: 'Samstag',
  sunday: 'Sonntag',
  any: 'Flexibel',
};

export const ActivityCard: React.FC<ActivityCardProps> = ({ 
  activity, 
  onAddToSchedule,
  showAddButton = true,
  isInSchedule = false,
}) => {
  const { isAuthenticated, user } = useAuth();
  const { addComment, getCommentsForActivity, deleteComment, deleteCustomActivity } = useData();
  const [commentText, setCommentText] = useState('');
  const [isCommentsOpen, setIsCommentsOpen] = useState(false);
  
  const comments = getCommentsForActivity(activity.id);

  const handleAddComment = () => {
    if (!commentText.trim()) return;
    addComment(activity.id, commentText);
    setCommentText('');
  };

  const handleDeleteComment = (commentId: string) => {
    if (confirm('Kommentar wirklich löschen?')) {
      deleteComment(commentId);
    }
  };

  const handleDeleteActivity = () => {
    if (confirm('Aktivität wirklich löschen?')) {
      deleteCustomActivity(activity.id);
    }
  };

  return (
    <Card className="h-full flex flex-col hover:shadow-lg transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start gap-2">
          <div className="flex-1">
            <CardTitle className="text-lg leading-tight">{activity.name}</CardTitle>
            <CardDescription className="mt-1 text-sm line-clamp-2">
              {activity.description}
            </CardDescription>
          </div>
          {activity.isCustom && activity.createdBy === user?.id && (
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-red-500 hover:text-red-700"
              onClick={handleDeleteActivity}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          )}
        </div>
      </CardHeader>
      
      <CardContent className="flex-1 space-y-3">
        <div className="flex flex-wrap gap-2">
          <Badge variant="outline" className={categoryColors[activity.category]}>
            {categoryLabels[activity.category]}
          </Badge>
          <Badge variant="outline" className="bg-gray-50">
            {activity.subcategory}
          </Badge>
        </div>
        
        <div className="space-y-2 text-sm text-gray-600">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            <span>{dayLabels[activity.day]}</span>
            {activity.timeSlot && activity.timeSlot !== 'durchgehend' && (
              <>
                <span className="text-gray-400">|</span>
                <Clock className="h-4 w-4 ml-1" />
                <span>{activity.timeSlot}</span>
              </>
            )}
          </div>
          
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            <span>{activity.targetGroup}</span>
          </div>
          
          {activity.location && (
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              <span>{activity.location}</span>
            </div>
          )}
        </div>
      </CardContent>
      
      <CardFooter className="pt-3 border-t flex justify-between items-center">
        <Dialog open={isCommentsOpen} onOpenChange={setIsCommentsOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm" className="gap-2">
              <MessageSquare className="h-4 w-4" />
              {comments.length > 0 ? `${comments.length}` : 'Kommentare'}
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px] max-h-[80vh]">
            <DialogHeader>
              <DialogTitle>Kommentare zu "{activity.name}"</DialogTitle>
            </DialogHeader>
            
            <div className="space-y-4">
              {isAuthenticated ? (
                <div className="space-y-2">
                  <Textarea
                    placeholder="Dein Kommentar..."
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    className="min-h-[80px]"
                  />
                  <Button 
                    onClick={handleAddComment}
                    disabled={!commentText.trim()}
                    className="bg-[#248f24] hover:bg-[#1f7a20]"
                  >
                    Kommentar hinzufügen
                  </Button>
                </div>
              ) : (
                <p className="text-sm text-gray-500">
                  Melde dich an, um Kommentare zu schreiben.
                </p>
              )}
              
              <Separator />
              
              <ScrollArea className="h-[300px]">
                <div className="space-y-4">
                  {comments.length === 0 ? (
                    <p className="text-center text-gray-500 py-8">
                      Noch keine Kommentare. Sei der Erste!
                    </p>
                  ) : (
                    comments.map((comment: Comment) => (
                      <div key={comment.id} className="bg-gray-50 p-3 rounded-lg">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="font-medium text-sm">{comment.username}</p>
                            <p className="text-xs text-gray-500">
                              {format(new Date(comment.createdAt), 'PPp', { locale: de })}
                            </p>
                          </div>
                          {comment.userId === user?.id && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6 text-red-500"
                              onClick={() => handleDeleteComment(comment.id)}
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          )}
                        </div>
                        <p className="mt-2 text-sm">{comment.text}</p>
                      </div>
                    ))
                  )}
                </div>
              </ScrollArea>
            </div>
          </DialogContent>
        </Dialog>
        
        {showAddButton && onAddToSchedule && (
          <Button 
            size="sm" 
            onClick={onAddToSchedule}
            disabled={isInSchedule}
            className={isInSchedule ? 'bg-[#1f7a20]' : 'bg-[#248f24] hover:bg-[#1f7a20]'}
          >
            {isInSchedule ? (
              'Im Zeitplan'
            ) : (
              <>
                <Plus className="h-4 w-4 mr-1" />
                Zum Zeitplan
              </>
            )}
          </Button>
        )}
      </CardFooter>
    </Card>
  );
};
