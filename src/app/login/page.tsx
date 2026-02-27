
'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, useFirestore } from '@/firebase';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Cpu, ShieldCheck, Loader2 } from 'lucide-react';
import { useUser } from '@/firebase';
import { useEffect } from 'react';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  const auth = useAuth();
  const db = useFirestore();
  const { user } = useUser();
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    if (user) router.push('/dashboard');
  }, [user, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      if (isSignUp) {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        // Automatically whitelist the first/newly signed up admin
        // Security rules allow this if isOwner(adminUid)
        await setDoc(doc(db, 'admins', userCredential.user.uid), {
          email: userCredential.user.email,
          role: 'admin',
          createdAt: serverTimestamp(),
          status: 'active'
        });
        toast({
          title: "Node Initialized",
          description: "Administrative credentials registered successfully.",
        });
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Authentication Failed",
        description: error.message || "Invalid credentials or system rejection.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center p-4">
      <div className="mb-12 flex flex-col items-center gap-4">
        <div className="w-16 h-16 rounded-3xl bg-primary flex items-center justify-center glow-primary">
          <Cpu className="w-10 h-10 text-white" />
        </div>
        <div className="text-center">
          <h1 className="text-4xl font-black font-headline tracking-tighter text-white uppercase">Axora Sentinel</h1>
          <p className="text-[10px] text-primary font-black uppercase tracking-[0.4em] mt-2">Enterprise Access Control</p>
        </div>
      </div>

      <Card className="glass-card w-full max-w-md border-white/10">
        <CardHeader>
          <CardTitle className="font-headline text-2xl">{isSignUp ? 'Initialize Sentinel' : 'Command Center Auth'}</CardTitle>
          <CardDescription className="text-muted-foreground">
            {isSignUp ? 'Register a new administrator node' : 'Authorized personnel only. Signal your credentials.'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label className="text-xs uppercase font-bold text-muted-foreground tracking-widest">Admin Identifier</Label>
              <Input 
                type="email" 
                placeholder="admin@axora.io" 
                className="glass-card bg-white/5 border-white/10" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={isLoading}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs uppercase font-bold text-muted-foreground tracking-widest">Secure Token</Label>
              <Input 
                type="password" 
                placeholder="••••••••" 
                className="glass-card bg-white/5 border-white/10" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={isLoading}
              />
            </div>
            <Button 
              type="submit" 
              className="w-full bg-primary hover:bg-primary/90 text-white font-black uppercase tracking-widest h-12 glow-primary"
              disabled={isLoading}
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : (
                <ShieldCheck className="w-4 h-4 mr-2" />
              )}
              {isSignUp ? 'Create Admin Node' : 'Initialize Session'}
            </Button>
            <div className="text-center">
              <button 
                type="button" 
                disabled={isLoading}
                onClick={() => setIsSignUp(!isSignUp)}
                className="text-xs text-muted-foreground hover:text-primary transition-colors font-medium uppercase tracking-tighter"
              >
                {isSignUp ? 'Already have access? Sign in' : 'Need to initialize first node? Sign up'}
              </button>
            </div>
          </form>
        </CardContent>
      </Card>
      
      <p className="mt-8 text-[8px] text-muted-foreground uppercase tracking-widest opacity-50">Secure Channel: AES-256 Distributed Ledger</p>
    </div>
  );
}
