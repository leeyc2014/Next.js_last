'use client'
import { useState, useEffect, useRef, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/supabase/client";
import { userAtom } from "@/atoms/atoms";
import { useAtom } from "jotai";

export default function Home() {
  const [user, setUser] = useAtom(userAtom);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  // Listen for auth state changes
  useEffect(() => {
    const { data: authListener } = supabase.auth.onAuthStateChange(
      (event, session) => {
        // If login is successful, session object exists
        setUser(session);
      }
    );

    // Cleanup function
    return () => {
      authListener.subscription.unsubscribe();
    };
  }, [setUser]);

  // Redirect if user is logged in
  useEffect(() => {
    if (user) {
      router.push('/history');
    }
  }, [user, router]);

  const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const email = emailRef.current?.value;
    const password = passwordRef.current?.value;

    if (!email || !password) {
      alert('이메일과 비밀번호를 입력해주세요.');
      setLoading(false);
      return;
    }

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        alert('로그인에 실패했습니다: ' + error.message);
      }
      // The onAuthStateChange listener will handle the successful login and redirection
    } catch (err) {
      console.log(err);
      alert('로그인 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async () => {
    setLoading(true);
    const email = emailRef.current?.value;
    const password = passwordRef.current?.value;

    if (!email || !password) {
      alert('이메일과 비밀번호를 입력해주세요.');
      setLoading(false);
      return;
    }

    // 현재 사이트의 도메인을 동적으로 가져옴 (localhost 또는 배포 도메인)
    const origin = window.location.origin;
    try {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${origin}`,
        },
      });

      if (error) {
        alert('회원가입에 실패했습니다: ' + error.message);
      } else {
        alert('회원가입 성공! 이메일을 확인하여 인증을 완료해주세요.');
      }
    } catch (error) {
      alert('회원가입 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="bg-gray-50">
      <div className="flex flex-col items-center justify-center px-6 py-8 mx-auto md:h-screen lg:py-0">
        <div className="w-full bg-white rounded-lg shadow md:mt-0 sm:max-w-md xl:p-0">
          <div className="p-6 space-y-4 md:space-y-6 sm:p-8">
            <h1 className="text-xl text-center font-bold text-gray-900 md:text-2xl">로그인</h1>
            <form className="space-y-4 md:space-y-6" onSubmit={handleLogin}>
              <div>
                <label htmlFor="email" className="block mb-2 text-sm font-medium text-gray-900">이메일 주소</label>
                <input type="email" name="email" id="email" className="bg-gray-50 border border-gray-300 text-gray-900 rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5" placeholder="이메일 입력" ref={emailRef} />
              </div>
              <div>
                <label htmlFor="password" className="block mb-2 text-sm font-medium text-gray-900">비밀번호</label>
                <input type="password" name="password" id="password" placeholder="비밀번호 입력" className="bg-gray-50 border border-gray-300 text-gray-900 rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5" ref={passwordRef} />
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-start">
                  <div className="flex items-center h-5">
                    <input id="remember" aria-describedby="remember" type="checkbox" className="w-4 h-4 border border-gray-300 rounded bg-gray-50 focus:ring-3 focus:ring-primary-300" />
                  </div>
                  <div className="ml-3 text-sm">
                    <label htmlFor="remember" className="text-gray-500">아이디 저장</label>
                  </div>
                </div>
                <a href="#" className="text-sm font-medium text-primary-600 hover:underline">비밀번호 찾기</a>
              </div>
              <button type="submit" className="w-full text-white font-medium rounded-lg text-sm px-5 py-2.5 text-center hover:bg-blue-800 bg-blue-600 cursor-pointer">로그인</button>
              <div className="flex justify-end text-sm font-light text-gray-500">
                <p className="font-medium hover:underline cursor-pointer" onClick={handleSignUp}>회원가입</p>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
