'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, LogOut, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useRequireAuth, useAuth } from '@/hooks/use-auth';
import { channelsApi, reportsApi } from '@/lib/api';
import { ChannelCard } from '@/components/channels/channel-card';
import { ChannelFormModal } from '@/components/channels/channel-form-modal';
import { ThemeToggle } from '@/components/theme-toggle';
import { Channel } from '@/types';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

export default function ChannelsPage() {
  const { isAuthenticated, isLoading: authLoading } = useRequireAuth();
  const { logout } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingChannel, setEditingChannel] = useState<Channel | null>(null);

  const { data: channels = [], isLoading } = useQuery({
    queryKey: ['channels'],
    queryFn: channelsApi.list,
    enabled: isAuthenticated,
  });

  const createMutation = useMutation({
    mutationFn: channelsApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['channels'] });
      setIsModalOpen(false);
      toast.success('Канал успешно создан');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ uuid, data }: { uuid: string; data: any }) =>
      channelsApi.update(uuid, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['channels'] });
      setIsModalOpen(false);
      setEditingChannel(null);
      toast.success('Канал успешно обновлен');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: channelsApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['channels'] });
      toast.success('Канал успешно удален');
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

  const handleSubmit = (data: any) => {
    if (editingChannel) {
      updateMutation.mutate({ uuid: editingChannel.uuid, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (channel: Channel) => {
    setEditingChannel(channel);
    setIsModalOpen(true);
  };

  const handleDelete = (channelUuid: string) => {
    if (confirm('Вы уверены, что хотите удалить этот канал?')) {
      deleteMutation.mutate(channelUuid);
    }
  };

  const handleOpen = (channelUuid: string) => {
    router.push(`/channels/${channelUuid}`);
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

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/60">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <motion.h1
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-2xl font-bold"
          >
            Мои каналы
          </motion.h1>
          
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
            <Button
              variant="outline"
              size="icon"
              onClick={logout}
              title="Выйти"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <p className="text-muted-foreground">
              {channels.length} каналов найдено
            </p>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Button
              onClick={() => {
                setEditingChannel(null);
                setIsModalOpen(true);
              }}
            >
              <Plus className="mr-2 h-4 w-4" />
              Добавить канал
            </Button>
          </motion.div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-48 bg-muted animate-pulse rounded-lg" />
            ))}
          </div>
        ) : channels.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-center py-12"
          >
            <div className="text-6xl mb-4">📺</div>
            <h3 className="text-xl font-semibold mb-2">Каналы не найдены</h3>
            <p className="text-muted-foreground mb-6">
              Начните с добавления своего первого канала
            </p>
            <Button
              onClick={() => {
                setEditingChannel(null);
                setIsModalOpen(true);
              }}
            >
              <Plus className="mr-2 h-4 w-4" />
              Добавить канал
            </Button>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
          >
            {channels.map((channel, index) => (
              <motion.div
                key={channel.uuid}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <ChannelCard
                  channel={channel}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  onOpen={handleOpen}
                />
              </motion.div>
            ))}
          </motion.div>
        )}
      </main>

      <ChannelFormModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        onSubmit={handleSubmit}
        isLoading={createMutation.isPending || updateMutation.isPending}
        initialData={editingChannel}
      />
    </div>
  );
}