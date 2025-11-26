import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { FrownIcon } from 'lucide-react';

interface NoDataMessageProps {
  message?: string;
}

const NoDataMessage: React.FC<NoDataMessageProps> = ({ message = 'No data available for the selected filters.' }) => {
  return (
    <Card className="flex items-center justify-center h-[300px] text-muted-foreground">
      <CardContent className="flex flex-col items-center justify-center p-6">
        <FrownIcon className="h-12 w-12 mb-4" />
        <p className="text-center">{message}</p>
      </CardContent>
    </Card>
  );
};

export default NoDataMessage;
