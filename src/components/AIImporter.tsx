
'use client';

import React, { useState, useCallback } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { UploadIcon, ReloadIcon, ImageIcon, Cross2Icon } from '@radix-ui/react-icons';
import { importTradesFromImage } from '@/ai/flows/import-trades-from-image';
import { createTrade } from '@/lib/firebase/trading-service';
import { useFirebase } from '@/firebase';
import { Trade } from '@/lib/types';
import Image from 'next/image';
import { useDropzone } from 'react-dropzone';
import { cn } from '@/lib/utils';
import { StatefulButton } from './ui/stateful-button';
import { logFeatureUsage } from '@/lib/firebase/analytics-service';

interface AIImporterProps {
  isOpen: boolean;
  onClose: () => void;
  onImportComplete: () => void;
}

export default function AIImporter({ isOpen, onClose, onImportComplete }: AIImporterProps) {
  const { firestore, user } = useFirebase();
  const { toast } = useToast();
  const [isImporting, setIsImporting] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [buttonState, setButtonState] = useState<"idle" | "loading" | "success">("idle");

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      setSelectedFile(file);
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setPreviewUrl(reader.result as string);
        };
        reader.readAsDataURL(file);
      } else {
        setPreviewUrl(null);
      }
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 
      'image/*': ['.png', '.gif', '.jpeg', '.jpg'],
      'text/csv': ['.csv'],
      'application/pdf': ['.pdf'],
    },
    multiple: false,
  });

  const handleImport = async () => {
    if (!selectedFile || !firestore || !user) {
      toast({
        variant: 'destructive',
        title: 'Missing Information',
        description: 'Please select a file to import.',
      });
      return;
    }
    
    if (!selectedFile.type.startsWith('image/')) {
        toast({
            variant: 'destructive',
            title: 'Unsupported File Type',
            description: 'Currently, only image imports are supported. PDF and CSV support is coming soon!',
        });
        return;
    }


    setIsImporting(true);
    setButtonState("loading");

    try {
      await logFeatureUsage(firestore, user.uid, 'ai-importer');
      const reader = new FileReader();
      reader.readAsDataURL(selectedFile);
      reader.onload = async (event) => {
        const imageDataUri = event.target?.result as string;

        const { trades: extractedTrades } = await importTradesFromImage({ image: imageDataUri, userId: user.uid });

        if (!extractedTrades || extractedTrades.length === 0) {
          toast({
            variant: 'destructive',
            title: 'No Trades Found',
            description: 'The AI could not detect any trades in the provided image. Please ensure the image is clear and shows a standard trade history.',
          });
          setIsImporting(false);
          setButtonState("idle");
          return;
        }

        let importedCount = 0;
        for (const trade of extractedTrades) {
            const tradeDate = new Date(trade.dateTime.replace(/\./g, '-'));
            const newTrade: Omit<Trade, 'id' | 'userId' | 'createdAt' | 'updatedAt'> = {
                currencyPair: trade.currencyPair,
                direction: trade.direction,
                positionSize: trade.positionSize,
                entryPrice: trade.entryPrice,
                exitPrice: trade.exitPrice,
                pnl: trade.pnl,
                dateTime: tradeDate,
                outcome: trade.pnl > 0 ? 'win' : trade.pnl < 0 ? 'loss' : 'breakeven',
                mindset: 'neutral',
                adherence: 'exact',
                starRating: 3,
                mediaUrls: [],
                tags: [],
                linkedRules: [],
            };
            await createTrade(firestore, user.uid, newTrade);
            importedCount++;
        }

        toast({
          title: 'Import Successful',
          description: `${importedCount} trade(s) have been successfully imported.`,
        });
        setButtonState("success");
        setTimeout(() => {
            onImportComplete();
            handleClose();
        }, 1500);
      };
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Import Failed',
        description: error.message || 'An error occurred while importing trades. Please check the file or try again.',
      });
      setIsImporting(false);
      setButtonState("idle");
    }
  };

  const handleClear = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
  };
  
  const handleClose = () => {
    if (isImporting) return;
    handleClear();
    setButtonState("idle");
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl animate-scale-in">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">AI Importer</DialogTitle>
          <DialogDescription>
            Upload a screenshot, CSV, or PDF of your trade history to automatically log your trades.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-6 py-4">
          <div {...getRootProps()} className={cn(
              "relative flex flex-col items-center justify-center w-full h-64 rounded-lg border-2 border-dashed border-border text-center p-6 transition-colors duration-200",
              isDragActive ? "border-primary bg-primary/10" : "bg-background hover:border-muted-foreground",
              (previewUrl || selectedFile) && "border-solid"
          )}>
            <input {...getInputProps()} />

            {previewUrl && (
              <>
                <Image src={previewUrl} alt="Screenshot preview" fill className="rounded-md object-contain" />
                <div className="absolute top-2 right-2 z-10">
                    <Button variant="destructive" size="icon" className="h-8 w-8" onClick={(e) => { e.stopPropagation(); handleClear(); }}>
                        <Cross2Icon className="h-4 w-4" />
                    </Button>
                </div>
              </>
            )}

            {!previewUrl && selectedFile && (
                <div className="flex flex-col items-center">
                    <p className="font-semibold">{selectedFile.name}</p>
                    <p className="text-sm text-muted-foreground">{(selectedFile.size / 1024).toFixed(2)} KB</p>
                    <Button variant="destructive" size="sm" className="mt-4" onClick={(e) => { e.stopPropagation(); handleClear(); }}>
                        Remove
                    </Button>
                </div>
            )}
            
            {!selectedFile && (
              <div className="flex flex-col items-center">
                <UploadIcon className="mx-auto h-12 w-12 text-muted-foreground" />
                <p className="mt-4 text-sm text-muted-foreground">
                  <span className="font-semibold text-primary">Click to upload</span> or drag and drop
                </p>
                <p className="text-xs text-muted-foreground">Image, PDF, or CSV (max. 10MB)</p>
              </div>
            )}
          </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={handleClose} disabled={isImporting}>Cancel</Button>
          <StatefulButton
            onClick={handleImport}
            disabled={isImporting || !selectedFile}
            buttonState={buttonState}
          >
            Import Trades
          </StatefulButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
