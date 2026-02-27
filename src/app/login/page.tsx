'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, useFirestore, useUser } from '@/firebase';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Radio, ShieldCheck, Loader2, Key } from 'lucide-react';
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
        await setDoc(doc(db, 'admins', userCredential.user.uid), {
          email: userCredential.user.email,
          role: 'root_operator',
          createdAt: serverTimestamp(),
          status: 'active',
          bridgeAuthorized: true
        });
        toast({
          title: "Operator Registered",
          description: "Logical identity initialized in Root Admin Pool.",
        });
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Auth Refused",
        description: error.message || "Credential rejection by logical gate.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background Decorative Elements */}
      <div className="absolute top-0 left-0 w-full h-full">
        <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-primary/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-accent/5 rounded-full blur-[120px]" />
      </div>

      <div className="mb-14 flex flex-col items-center gap-6 relative z-10">
        <div className="w-20 h-20 rounded-3xl bg-white flex items-center justify-center shadow-2xl transform rotate-3">
          <Radio className="w-12 h-12 text-black" />
        </div>
        <div className="text-center">
          <h1 className="text-5xl font-black font-headline tracking-tighter text-white uppercase italic">AXORA SENTINEL</h1>
          <p className="text-[11px] text-primary font-black uppercase tracking-[0.6em] mt-3">Logical Access Gate</p>
        </div>
      </div>

      <Card className="glass-card w-full max-w-md border-white/5 bg-black/60 relative z-10 overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary via-accent to-secondary" />
        <CardHeader className="pt-10 pb-6">
          <CardTitle className="font-headline text-3xl font-black uppercase italic tracking-tight">
            {isSignUp ? 'INIT OPERATOR' : 'BRIDGE AUTH'}
          </CardTitle>
          <CardDescription className="text-muted-foreground font-medium uppercase text-[10px] tracking-widest mt-2">
            {isSignUp ? 'Whitelisting new logical identity' : 'Authorized personnel only. Signal credentials.'}
          </CardDescription>
        </CardHeader>
        <CardContent className="pb-10">
          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="space-y-3">
              <Label className="text-[10px] uppercase font-black text-muted-foreground tracking-[0.2em]">Logical ID</Label>
              <div className="relative group">
                <Input 
                  type="email" 
                  placeholder="operator@axora.io" 
                  className="glass-card bg-black h-14 border-white/5 focus:border-primary/50 transition-all pl-5" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={isLoading}
                />
              </div>
            </div>
            <div className="space-y-3">
              <Label className="text-[10px] uppercase font-black text-muted-foreground tracking-[0.2em]">Access Token</Label>
              <div className="relative group">
                <Input 
                  type="password" 
                  placeholder="••••••••" 
                  className="glass-card bg-black h-14 border-white/5 focus:border-primary/50 transition-all pl-5" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  disabled={isLoading}
                />
              </div>
            </div>
            <Button 
              type="submit" 
              className="w-full bg-white text-black hover:bg-white/90 font-black uppercase tracking-[0.2em] h-14 rounded-2xl shadow-2xl transition-all active:scale-95 glow-primary"
              disabled={isLoading}
            >
              {isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <div className="flex items-center gap-3">
                  <Key className="w-5 h-5" />
                  <span>{isSignUp ? 'COMMIT IDENTITY' : 'OPEN BRIDGE'}</span>
                </div>
              )}
            </Button>
            <div className="text-center">
              <button 
                type="button" 
                disabled={isLoading}
                onClick={() => setIsSignUp(!isSignUp)}
                className="text-[10px] text-muted-foreground hover:text-primary transition-all font-black uppercase tracking-widest"
              >
                {isSignUp ? 'EXISTING OPERATOR? SYNC HERE' : 'NEW IDENTITY? REQUEST WHITELIST'}
              </button>
            </div>
          </form>
        </CardContent>
      </Card>
      
      <div className="mt-12 flex flex-col items-center gap-2 relative z-10 opacity-40">
        <p className="text-[9px] text-muted-foreground uppercase tracking-[0.5em] font-black">Secure Bridge Protocol: AX-SENT-TLS-1.3</p>
        <div className="flex gap-4">
           <div className="w-1 h-1 rounded-full bg-white/20" />
           <div className="w-1 h-1 rounded-full bg-white/20" />
           <div className="w-1 h-1 rounded-full bg-white/20" />
        </div>
      </div>
    </div>
  );
}