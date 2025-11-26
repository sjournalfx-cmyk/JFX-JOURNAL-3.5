'use client';

import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Star, Send } from 'lucide-react';

interface FeedbackDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (feedback: {
    rating: number;
    category: string;
    comments: string;
    sessionId: string;
  }) => void;
  sessionId: string;
  sessionTitle: string;
}

export default function FeedbackDialog({
  isOpen,
  onClose,
  onSubmit,
  sessionId,
  sessionTitle
}: FeedbackDialogProps) {
  const [rating, setRating] = useState(0);
  const [category, setCategory] = useState('');
  const [comments, setComments] = useState('');
  const [hoveredRating, setHoveredRating] = useState(0);

  const handleSubmit = () => {
    if (rating > 0 && category) {
      onSubmit({
        rating,
        category,
        comments,
        sessionId
      });
      // Reset form
      setRating(0);
      setCategory('');
      setComments('');
      onClose();
    }
  };

  const categories = [
    { value: 'accuracy', label: 'Accuracy of Advice' },
    { value: 'relevance', label: 'Relevance to My Trading' },
    { value: 'clarity', label: 'Clarity of Explanation' },
    { value: 'actionability', label: 'Actionable Suggestions' },
    { value: 'engagement', label: 'Engaging Presentation' },
    { value: 'other', label: 'Other' }
  ];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-center">Rate Your Coaching Session</DialogTitle>
          <p className="text-sm text-muted-foreground text-center">
            Help us improve by sharing your feedback on &quot;{sessionTitle}&quot;
          </p>
        </DialogHeader>

        <div className="space-y-6">
          {/* Rating Stars */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">Overall Rating</Label>
            <div className="flex justify-center space-x-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoveredRating(star)}
                  onMouseLeave={() => setHoveredRating(0)}
                  className="focus:outline-none"
                >
                  <Star
                    className={`h-8 w-8 ${
                      star <= (hoveredRating || rating)
                        ? 'fill-yellow-400 text-yellow-400'
                        : 'text-gray-300'
                    } transition-colors`}
                  />
                </button>
              ))}
            </div>
            <p className="text-xs text-center text-muted-foreground">
              {rating === 0 ? 'Tap to rate' :
               rating === 1 ? 'Poor' :
               rating === 2 ? 'Fair' :
               rating === 3 ? 'Good' :
               rating === 4 ? 'Very Good' : 'Excellent'}
            </p>
          </div>

          {/* Category Selection */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">What aspect would you like to comment on?</Label>
            <RadioGroup value={category} onValueChange={setCategory}>
              {categories.map((cat) => (
                <div key={cat.value} className="flex items-center space-x-2">
                  <RadioGroupItem value={cat.value} id={cat.value} />
                  <Label htmlFor={cat.value} className="text-sm cursor-pointer">
                    {cat.label}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </div>

          {/* Comments */}
          <div className="space-y-2">
            <Label htmlFor="comments" className="text-sm font-medium">
              Additional Comments (Optional)
            </Label>
            <Textarea
              id="comments"
              placeholder="Share your thoughts on this coaching session..."
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              rows={3}
              className="resize-none"
            />
          </div>
        </div>

        <DialogFooter className="flex-col space-y-2">
          <Button
            onClick={handleSubmit}
            disabled={rating === 0 || !category}
            className="w-full"
          >
            <Send className="h-4 w-4 mr-2" />
            Submit Feedback
          </Button>
          <Button variant="ghost" onClick={onClose} className="w-full">
            Skip for Now
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}