'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { authApi } from '@/lib/api';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

const registerSchema = z.object({
  name: z.string().min(1, 'Имя обязательно'),
  surname: z.string().min(1, 'Фамилия обязательна'),
  nickname: z.string().min(1, 'Никнейм обязателен'),
  login: z.string().min(1, 'Логин обязателен'),
  password: z.string().min(4, 'Пароль должен содержать минимум 4 символа'),
});

type RegisterFormData = z.infer<typeof registerSchema>;

export function RegisterForm() {
  
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const registerMutation = useMutation({
    mutationFn: authApi.register,
    onSuccess: () => {
      toast.success('Регистрация прошла успешно! Теперь можете войти в систему.');
      reset();
    },
    onError: () => {
      toast.error('Что-то пошло не так', { duration: 5000 });
    },
  });

  const onSubmit = (data: RegisterFormData) => {
    registerMutation.mutate(data);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="name">Имя</Label>
          <Input
            id="name"
            type="text"
            placeholder="Ваше имя"
            {...register('name')}
            disabled={registerMutation.isPending}
          />
          {errors.name && (
            <p className="text-sm text-red-500">{errors.name.message}</p>
          )}
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="surname">Фамилия</Label>
          <Input
            id="surname"
            type="text"
            placeholder="Ваша фамилия"
            {...register('surname')}
            disabled={registerMutation.isPending}
          />
          {errors.surname && (
            <p className="text-sm text-red-500">{errors.surname.message}</p>
          )}
        </div>
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="nickname">Никнейм</Label>
        <Input
          id="nickname"
          type="text"
          placeholder="Ваш никнейм"
          {...register('nickname')}
          disabled={registerMutation.isPending}
        />
        {errors.nickname && (
          <p className="text-sm text-red-500">{errors.nickname.message}</p>
        )}
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="register-login">Логин</Label>
        <Input
          id="register-login"
          type="text"
          placeholder="Логин для входа"
          {...register('login')}
          disabled={registerMutation.isPending}
        />
        {errors.login && (
          <p className="text-sm text-red-500">{errors.login.message}</p>
        )}
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="register-password">Пароль</Label>
        <Input
          id="register-password"
          type="password"
          placeholder="Пароль (минимум 4 символа)"
          {...register('password')}
          disabled={registerMutation.isPending}
        />
        {errors.password && (
          <p className="text-sm text-red-500">{errors.password.message}</p>
        )}
      </div>
      
      <Button type="submit" className="w-full" disabled={registerMutation.isPending}>
        {registerMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        Зарегистрироваться
      </Button>
    </form>
  );
}