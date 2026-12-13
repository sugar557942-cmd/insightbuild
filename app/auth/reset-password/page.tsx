'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase/client';
import { Lock, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { StudioHeader } from '../../StudioNav';
import '../../atelier.css';
import { useRouter } from 'next/navigation';

export default function ResetPasswordPage() {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const router = useRouter();

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError('비밀번호가 일치하지 않습니다.');
      return;
    }

    setIsLoading(true);
    setError(null);

    const { error } = await supabase.auth.updateUser({ password });

    if (error) {
      setError(error.message);
    } else {
      setSuccess(true);
      setTimeout(() => {
        router.push('/');
      }, 3000);
    }
    setIsLoading(false);
  };

  return (
    <main className="ib-site ib-inquiry min-h-screen flex items-center justify-end">
      <StudioHeader page="trends"/>
      <div className="ib-paper pt-20">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-black mb-2">새 비밀번호 설정</h1>
          <p className="text-gray-700 text-sm">새로운 비밀번호를 입력해 주세요.</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-lg flex items-start gap-3 text-red-800 text-sm">
            <AlertCircle size={18} className="shrink-0 mt-0.5" />
            {error}
          </div>
        )}

        {success ? (
          <div className="text-center space-y-6">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-green-500/10 rounded-full text-green-500">
              <CheckCircle2 size={40} />
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-bold text-black">비밀번호 변경 완료</h3>
              <p className="text-sm text-gray-700">
                비밀번호가 성공적으로 변경되었습니다. 잠시 후 메인 페이지로 이동합니다.
              </p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleReset} className="space-y-6">
            <div className="space-y-2">
              <label htmlFor="new-password" className="text-xs font-bold text-gray-700 uppercase tracking-wider">새 비밀번호</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-700" size={18} />
                <input 
                  id="new-password" autoComplete="new-password" type="password"
                  required 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-white border border-gray-500 py-3 pl-11 pr-4 text-black focus:outline-black focus:border-[var(--primary-yellow)] transition-colors"
                  placeholder="••••••••"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label htmlFor="confirm-password" className="text-xs font-bold text-gray-700 uppercase tracking-wider">비밀번호 확인</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-700" size={18} />
                <input 
                  id="confirm-password" autoComplete="new-password" type="password"
                  required 
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full bg-white border border-gray-500 py-3 pl-11 pr-4 text-black focus:outline-black focus:border-[var(--primary-yellow)] transition-colors"
                  placeholder="••••••••"
                />
              </div>
            </div>
            <button 
              type="submit" 
              disabled={isLoading}
              className="w-full bg-black text-white font-bold py-3 rounded-xl hover:bg-yellow-400 hover:text-black transition-colors flex items-center justify-center gap-2"
            >
              {isLoading ? <Loader2 className="animate-spin" size={20} /> : '비밀번호 변경'}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
