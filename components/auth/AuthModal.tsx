'use client';

import { useState, useEffect, useRef } from 'react';
import { X, Loader2, ArrowUpRight } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';

type AuthView = 'login' | 'signup' | 'reset-password' | 'success';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialView?: AuthView;
}

export default function AuthModal({ isOpen, onClose, initialView = 'login' }: AuthModalProps) {
  const router = useRouter();
  const [view, setView] = useState<AuthView>(initialView);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [orgType, setOrgType] = useState('개인');
  const [discoverySource, setDiscoverySource] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current;
    if (!element || !isOpen) return;
    element.showModal();
    return () => element.close();
  }, [isOpen]);

  function show(next: AuthView) {
    setView(next);
    setError(null);
    dialog.current?.scrollTo(0,0);
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError(error.message === 'Invalid login credentials' ? '이메일 또는 비밀번호가 일치하지 않습니다.' : error.message);
    } else {
      router.refresh();
      onClose();
    }
    setIsLoading(false);
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError('비밀번호가 일치하지 않습니다.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            org_type: orgType,
            discovery_source: discoverySource,
          },
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (error) {
        if (error.message.includes('already registered')) {
            setError('이미 가입된 이메일 주소입니다.');
        } else {
            setError(error.message);
        }
      } else {
        setSuccessMessage('인증 메일이 발송되었습니다. 이메일을 확인해 주세요.');
        setView('success');
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : '가입 요청을 다시 시도해 주세요.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/reset-password`,
    });

    if (error) {
      setError(error.message);
    } else {
      setSuccessMessage('비밀번호 재설정 링크가 이메일로 발송되었습니다.');
      setView('success');
    }
    setIsLoading(false);
  };

  const reset = view === 'reset-password';
  const signup = view === 'signup';
  const title = {login:'로그인', signup:'회원가입', 'reset-password':'비밀번호 재설정', success:'요청 완료'}[view];
  return <dialog ref={dialog} className="member-dialog" aria-labelledby="member-title" onCancel={onClose}>
    <div className="index-heading">
      <h2 id="member-title">{title}</h2>
      <button type="button" aria-label="닫기" onClick={onClose}><X aria-hidden="true"/></button>
    </div>
    {view === 'success' ? <><p role="status">{successMessage}</p>
      <button className="ib-action" onClick={onClose}>닫기</button></> :
      <form onSubmit={reset ? handleResetPassword : signup ? handleSignup : handleLogin}>
        {reset && <p>가입한 이메일로 비밀번호 재설정 링크를 보내드립니다.</p>}
        <label>이메일<input type="email" name="email" autoComplete="email" required
          value={email} onChange={e => setEmail(e.target.value)}/></label>
        {!reset && <label>비밀번호<input type="password" name="password" required
          autoComplete={signup ? 'new-password' : 'current-password'} value={password} onChange={e => setPassword(e.target.value)}/></label>}
        {signup && <>
          <label>비밀번호 확인<input type="password" name="confirmation" autoComplete="new-password" required
            value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)}/></label>
          <label>소속 유형<select name="organization" value={orgType} onChange={e => setOrgType(e.target.value)}>
            {['기관','기업','개인'].map(type => <option key={type}>{type}</option>)}</select></label>
          <label>인지 경로 (선택)<input type="text" name="source" value={discoverySource}
            onChange={e => setDiscoverySource(e.target.value)} placeholder="검색, 지인 소개 등"/></label>
        </>}
        {error && <p role="alert">{error}</p>}
        <button type="submit" disabled={isLoading} className="ib-action">
          {isLoading ? <>처리 중…<Loader2 className="animate-spin" aria-hidden="true"/></>
            : <>{reset ? '재설정 링크 보내기' : title}<ArrowUpRight aria-hidden="true"/></>}
        </button>
        <div className="member-buttons">
          {view === 'login' ? <>
            <button type="button" onClick={() => show('reset-password')}>비밀번호 찾기</button>
            <button type="button" onClick={() => show('signup')}>회원가입</button>
          </> : <button type="button" onClick={() => show('login')}>로그인으로 돌아가기</button>}
        </div>
      </form>}
  </dialog>;
}
