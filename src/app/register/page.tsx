'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');

    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    });

    if (res.ok) {
      router.push('/');
    } else {
      const body = await res.json();
      setMessage(body.error || 'Registration failed');
    }
  };

  return (
    <main className="min-h-screen bg-slate-100 flex justify-center items-center p-4">
      <section className="w-full max-w-md bg-white rounded-lg shadow-lg p-6">
        <h1 className="text-2xl font-bold mb-4">Register</h1>
        {message && <p className="mb-3 text-red-600">{message}</p>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block">
            <span>Name</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 block w-full border rounded px-3 py-2"
              required
            />
          </label>
          <label className="block">
            <span>Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 block w-full border rounded px-3 py-2"
              required
            />
          </label>
          <label className="block">
            <span>Password</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 block w-full border rounded px-3 py-2"
              required
              minLength={6}
            />
          </label>
          <button type="submit" className="w-full bg-green-600 text-white px-3 py-2 rounded hover:bg-green-700">
            Register
          </button>
        </form>
        <p className="mt-4">
          Already have an account?{' '}
          <a className="text-blue-600 hover:underline" href="/">
            Login
          </a>
        </p>
      </section>
    </main>
  );
}
