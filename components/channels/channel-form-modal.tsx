'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Channel } from '@/types';
import { Loader2 } from 'lucide-react';

const channelSchema = z.object({
  title: z.string().min(1, 'Название обязательно'),
  link: z.string().url('Введите корректную ссылку'),
  thematic: z.string().min(1, 'Тематика обязательна'),
});

type ChannelFormData = z.infer<typeof channelSchema>;

interface ChannelFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: ChannelFormData) => void;
  isLoading: boolean;
  initialData?: Channel | null;
}

export function ChannelFormModal({
  open,
  onOpenChange,
  onSubmit,
  isLoading,
  initialData,
}: ChannelFormModalProps) {
  const isEdit = Boolean(initialData);
  
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ChannelFormData>({
    resolver: zodResolver(channelSchema),
    defaultValues: {
      title: '',
      link: '',
      thematic: '',
    },
  });

  useEffect(() => {
    if (initialData) {
      reset({
        title: initialData.title,
        link: initialData.link,
        thematic: initialData.thematic,
      });
    } else {
      reset({
        title: '',
        link: '',
        thematic: '',
      });
    }
  }, [initialData, reset]);

  const handleFormSubmit = (data: ChannelFormData) => {
    onSubmit(data);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? 'Редактировать канал' : 'Добавить канал'}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Название</Label>
            <Input
              id="title"
              placeholder="Название канала"
              {...register('title')}
              disabled={isLoading}
            />
            {errors.title && (
              <p className="text-sm text-red-500">{errors.title.message}</p>
            )}
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="link">Ссылка</Label>
            <Input
              id="link"
              placeholder="https://www.youtube.com/@channel"
              {...register('link')}
              disabled={isLoading}
            />
            {errors.link && (
              <p className="text-sm text-red-500">{errors.link.message}</p>
            )}
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="thematic">Тематика</Label>
            <Input
              id="thematic"
              placeholder="История, Технологии, и т.д."
              {...register('thematic')}
              disabled={isLoading}
            />
            {errors.thematic && (
              <p className="text-sm text-red-500">{errors.thematic.message}</p>
            )}
          </div>
          
          <div className="flex justify-end space-x-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isLoading}
            >
              Отмена
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isEdit ? 'Сохранить' : 'Создать'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}