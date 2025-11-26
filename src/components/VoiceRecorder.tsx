
'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Mic, Pause, Play, Trash2, StopCircle, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Progress } from './ui/progress';

interface VoiceRecorderProps {
  onSave: (audioUrl: string) => void;
  initialUrl?: string | null;
}

export default function VoiceRecorder({ onSave, initialUrl }: VoiceRecorderProps) {
  const { toast } = useToast();
  const [permission, setPermission] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const mediaRecorder = useRef<MediaRecorder | null>(null);
  const [recordingStatus, setRecordingStatus] = useState<'inactive' | 'recording' | 'paused'>('inactive');
  const [audioChunks, setAudioChunks] = useState<Blob[]>([]);
  const [audioUrl, setAudioUrl] = useState<string | null>(initialUrl || null);
  const [duration, setDuration] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);


  useEffect(() => {
    setAudioUrl(initialUrl || null);
  }, [initialUrl]);

  const getMicrophonePermission = async () => {
    if ('MediaRecorder' in window) {
      try {
        const streamData = await navigator.mediaDevices.getUserMedia({ audio: true });
        setPermission(true);
        setStream(streamData);
      } catch (err) {
        toast({
          variant: 'destructive',
          title: 'Permission Denied',
          description: 'You must allow microphone access to record audio.',
        });
      }
    } else {
      toast({
        variant: 'destructive',
        title: 'Not Supported',
        description: 'Your browser does not support the MediaRecorder API.',
      });
    }
  };

  const startRecording = async () => {
    if (!permission || !stream) {
      await getMicrophonePermission();
      // The useEffect will handle starting the recorder once stream is set.
      return;
    }
    setIsLoading(true);
  };

  useEffect(() => {
    if (isLoading && stream) {
      setRecordingStatus('recording');
      const media = new MediaRecorder(stream, { mimeType: 'audio/webm' });
      mediaRecorder.current = media;
      mediaRecorder.current.start();
      
      intervalRef.current = setInterval(() => {
        setDuration(prev => {
          if (prev >= 300) {
            stopRecording();
            return 300;
          }
          return prev + 1;
        });
      }, 1000);

      let localAudioChunks: Blob[] = [];
      mediaRecorder.current.ondataavailable = event => {
        if (typeof event.data === 'undefined') return;
        if (event.data.size === 0) return;
        localAudioChunks.push(event.data);
      };
      setAudioChunks(localAudioChunks);
      setIsLoading(false);
    }
  }, [isLoading, stream]);

  const stopRecording = () => {
    if (!mediaRecorder.current || recordingStatus === 'inactive') return;

    setRecordingStatus('inactive');
    mediaRecorder.current.stop();
    if (intervalRef.current) clearInterval(intervalRef.current);

    mediaRecorder.current.onstop = () => {
      const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
      const audioUrl = URL.createObjectURL(audioBlob);
      setAudioUrl(audioUrl);
      
      const reader = new FileReader();
      reader.readAsDataURL(audioBlob);
      reader.onloadend = function() {
        const base64data = reader.result;
        onSave(base64data as string);
      }
      setAudioChunks([]);
      setDuration(0);
    };
  };
  
  const togglePlayPause = () => {
    if (audioRef.current) {
        if (isPlaying) {
            audioRef.current.pause();
        } else {
            audioRef.current.play();
        }
        setIsPlaying(!isPlaying);
    }
  };
  
  const handleTimeUpdate = () => {
    if (audioRef.current) {
        setProgress((audioRef.current.currentTime / audioRef.current.duration) * 100);
    }
  };
  
  const handleDelete = () => {
      setAudioUrl(null);
      onSave('');
      setProgress(0);
      setIsPlaying(false);
  }

  const formatTime = (timeInSeconds: number) => {
    const minutes = Math.floor(timeInSeconds / 60);
    const seconds = timeInSeconds % 60;
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  };

  if (audioUrl) {
    return (
        <div className="flex items-center gap-3 p-2 rounded-full bg-muted border w-full">
            <Button type="button" variant="ghost" size="icon" className="h-9 w-9 text-destructive" onClick={handleDelete}>
                <Trash2 className="h-5 w-5" />
            </Button>
            <span className="font-mono text-sm text-foreground">{formatTime(Math.floor(audioRef.current?.duration || 0))}</span>
            <Button type="button" variant="ghost" size="icon" className="h-9 w-9" onClick={togglePlayPause}>
                {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
            </Button>
            <div className="flex-1">
                <Progress value={progress} className="h-1.5" />
            </div>
             <audio ref={audioRef} src={audioUrl} onTimeUpdate={handleTimeUpdate} onEnded={() => setIsPlaying(false)} onLoadedMetadata={handleTimeUpdate}/>
        </div>
    );
  }

  return (
    <div className="flex items-center gap-4">
      {recordingStatus === 'inactive' ? (
        <Button type="button" onClick={startRecording} disabled={isLoading}>
          {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Mic className="mr-2 h-4 w-4" />}
          Record Voice Note
        </Button>
      ) : (
        <div className="flex items-center gap-3 p-2 rounded-full bg-destructive/10 border border-destructive/20 w-full">
            <Button type="button" variant="ghost" size="icon" className="h-9 w-9 text-destructive" onClick={stopRecording}>
                <StopCircle className="h-5 w-5" />
            </Button>
            <span className="font-mono text-sm text-destructive animate-pulse">{formatTime(duration)}</span>
            <div className="flex-1 h-1.5 bg-destructive/20 rounded-full overflow-hidden">
                <div className="bg-destructive h-full" style={{width: `${(duration / 300) * 100}%`}}></div>
            </div>
        </div>
      )}
    </div>
  );
}
