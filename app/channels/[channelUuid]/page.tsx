'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Plus, ExternalLink, LogOut, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useRequireAuth, useAuth } from '@/hooks/use-auth';
import { channelsApi, videosApi, reportsApi } from '@/lib/api';
import { VideosTable } from '@/components/videos/videos-table';
import { VideoFormModal } from '@/components/videos/video-form-modal';
import { ThemeToggle } from '@/components/theme-toggle';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

interface ChannelPageProps {
  params: {
    channelUuid: string;
  };
}

export default function ChannelPage({ params }: ChannelPageProps) {
  const { channelUuid } = params;
  const { isAuthenticated, isLoading: authLoading } = useRequireAuth();
  const { logout } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();
  
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);

  const { data: channel, isLoading } = useQuery({
    queryKey: ['channel', channelUuid],
    queryFn: () => channelsApi.get(channelUuid),
    enabled: isAuthenticated,
  });

  const addVideoMutation = useMutation({
    mutationFn: (data: any) => videosApi.create(channelUuid, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['channel', channelUuid] });
      setIsVideoModalOpen(false);
      toast.success('Видео успешно добавлено');
    },
  });

  const deleteVideoMutation = useMutation({
    mutationFn: (videoUuid: string) => videosApi.delete(channelUuid, videoUuid),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['channel', channelUuid] });
      toast.success('Видео успешно удалено');
    },
  });

  const downloadReportsMutation = useMutation({
    mutationFn: reportsApi.download,
    onSuccess: () => {
      toast.success('Отчеты успешно загружены');
    },
    onError: () => {
      toast.error('Что-то пошло не так', { duration: 5000 });
    },
  });

  const handleAddVideo = (data: any) => {
    addVideoMutation.mutate(data);
  };

  const handleDeleteVideo = (videoUuid: string) => {
    if (confirm('Вы уверены, что хотите удалить это видео?')) {
      deleteVideoMutation.mutate(videoUuid);
    }
  };

  const handleDownloadReports = () => {
    downloadReportsMutation.mutate();
  };

  if (authLoading || (!isAuthenticated && !authLoading)) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/60">
          <div className="container mx-auto px-4 py-4 flex items-center justify-between">
            <div className="h-8 w-48 bg-muted animate-pulse rounded" />
            <div className="flex items-center space-x-2">
              <ThemeToggle />
              <Button variant="outline" size="icon" onClick={logout}>
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </header>
        <main className="container mx-auto px-4 py-8">
          <div className="space-y-6">
            <div className="h-32 bg-muted animate-pulse rounded-lg" />
            <div className="h-64 bg-muted animate-pulse rounded-lg" />
          </div>
        </main>
      </div>
    );
  }

  if (!channel) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">Канал не найден</h2>
          <Button onClick={() => router.push('/channels')}>
            Вернуться к каналам
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/60">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => router.push('/channels')}
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <motion.h1
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-2xl font-bold"
            >
              {channel.title}
            </motion.h1>
          </div>
          
          <div className="flex items-center space-x-2">
            <ThemeToggle />
            <Button
              variant="outline"
              size="icon"
              onClick={handleDownloadReports}
              disabled={downloadReportsMutation.isPending}
              title="Скачать отчеты"
            >
              <Download className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" onClick={logout}>
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card rounded-lg p-6 mb-8 border"
        >
          <div className="flex items-start justify-between mb-4">
            <div>
              <h2 className="text-xl font-semibold mb-2">{channel.title}</h2>
              <Badge variant="secondary" className="mb-4">
                {channel.thematic}
              </Badge>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => window.open(channel.link, '_blank')}
            >
              <ExternalLink className="h-4 w-4 mr-2" />
              Открыть канал
            </Button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-card rounded-lg border"
        >
          <div className="p-6 border-b">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold">Видео</h3>
                <p className="text-muted-foreground">
                  {channel.videos.length} видео найдено
                </p>
              </div>
              <Button onClick={() => setIsVideoModalOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Добавить видео
              </Button>
            </div>
          </div>
          
          <div className="p-6">
            <VideosTable
              videos={channel.videos}
              onDelete={handleDeleteVideo}
            />
          </div>
        </motion.div>
      </main>

      <VideoFormModal
        open={isVideoModalOpen}
        onOpenChange={setIsVideoModalOpen}
        onSubmit={handleAddVideo}
        isLoading={addVideoMutation.isPending}
      />
    </div>
  );
}