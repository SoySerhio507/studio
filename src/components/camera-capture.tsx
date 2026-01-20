'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { Camera, VideoOff } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';

interface CameraCaptureProps {
  onCapture: (imageDataUri: string) => void;
}

export function CameraCapture({ onCapture }: CameraCaptureProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { toast } = useToast();

  const openCamera = useCallback(async () => {
    setError(null);
    setCapturedImage(null);
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      setStream(mediaStream);
    } catch (err) {
      console.error('Camera access error:', err);
      let message = 'Could not access the camera. Please check your browser settings.';
      if (err instanceof DOMException) {
        if (err.name === 'NotAllowedError') {
          message = 'Camera access was denied. Please allow camera access in your browser settings to use this feature.';
        } else if (err.name === 'NotFoundError') {
            message = 'No camera found. Please ensure a camera is connected and enabled.';
        }
      }
      setError(message);
      toast({
          title: 'Camera Error',
          description: message,
          variant: 'destructive'
      });
    }
  }, [toast]);

  const closeCamera = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
  }, [stream]);

  useEffect(() => {
    if (isDialogOpen) {
      openCamera();
    } else {
      closeCamera();
    }
    return () => {
        closeCamera();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isDialogOpen]);

  useEffect(() => {
    if (stream && videoRef.current) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  const handleCapture = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        setCapturedImage(canvas.toDataURL('image/jpeg'));
        closeCamera();
      }
    }
  };

  const handleConfirm = () => {
    if (capturedImage) {
      onCapture(capturedImage);
      setCapturedImage(null);
      setIsDialogOpen(false);
    }
  };
  
  const handleRetake = () => {
    openCamera();
  }

  return (
    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <Camera className="mr-2 h-4 w-4" />
          Take Picture
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[640px]">
        <DialogHeader>
          <DialogTitle className="font-headline">Take a Picture</DialogTitle>
        </DialogHeader>
        <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-black flex items-center justify-center">
            {error ? (
                <div className="p-4">
                    <Alert variant="destructive">
                        <VideoOff className="h-4 w-4" />
                        <AlertTitle>Camera Error</AlertTitle>
                        <AlertDescription>{error}</AlertDescription>
                    </Alert>
                </div>
            ) : capturedImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={capturedImage} alt="Captured" className="h-full w-full object-contain" />
            ) : (
                <video ref={videoRef} autoPlay playsInline className="h-full w-full object-contain" />
            )}
            {!stream && !error && !capturedImage && (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-white bg-black/50">
                    <Camera className="h-12 w-12 mb-2 animate-pulse" />
                    <p>Starting camera...</p>
                </div>
            )}
        </div>
        <DialogFooter className="sm:justify-between flex-col-reverse sm:flex-row gap-2">
            <DialogClose asChild>
                <Button type="button" variant="secondary">
                    Cancel
                </Button>
            </DialogClose>
            {capturedImage ? (
                <div className='flex gap-2'>
                    <Button onClick={handleRetake}>
                        <Camera className="mr-2 h-4 w-4" />
                        Retake
                    </Button>
                    <Button onClick={handleConfirm} className="bg-accent hover:bg-accent/90 text-accent-foreground">
                        Use This Photo
                    </Button>
                </div>
            ) : (
                <Button onClick={handleCapture} disabled={!stream || !!error}>
                    <Camera className="mr-2 h-4 w-4" />
                    Capture
                </Button>
            )}
        </DialogFooter>
        <canvas ref={canvasRef} className="hidden" />
      </DialogContent>
    </Dialog>
  );
}
