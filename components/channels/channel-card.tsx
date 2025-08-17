'use client';

import { motion } from 'framer-motion';
import { Edit, Trash2, ExternalLink, FolderOpen } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Channel } from '@/types';

interface ChannelCardProps {
  channel: Channel;
  onEdit: (channel: Channel) => void;
  onDelete: (channelUuid: string) => void;
  onOpen: (channelUuid: string) => void;
}

export function ChannelCard({ channel, onEdit, onDelete, onOpen }: ChannelCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
      whileHover={{ y: -2 }}
    >
      <Card className="h-full hover:shadow-lg transition-shadow duration-200">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <CardTitle className="text-lg line-clamp-2">{channel.title}</CardTitle>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => window.open(channel.link, '_blank')}
              className="flex-shrink-0"
            >
              <ExternalLink className="h-4 w-4" />
            </Button>
          </div>
          <Badge variant="secondary" className="w-fit">
            {channel.thematic}
          </Badge>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onOpen(channel.uuid)}
              className="flex-1"
            >
              <FolderOpen className="h-4 w-4 mr-2" />
              Открыть
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onEdit(channel)}
            >
              <Edit className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onDelete(channel.uuid)}
              className="text-red-600 hover:text-red-700"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}