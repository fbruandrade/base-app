"use client"

import { useState } from "react"
import Link from "next/link"
import { signIn } from "@/lib/auth-client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Loader2, Mail, Lock, Eye, EyeOff, Users, Fingerprint, ArrowRight } from "lucide-react"

export default function SignInPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    try {
      await signIn.email({
        email,
        password,
        callbackURL: "/",
      }, {
        onSuccess: (ctx) => {
          if (ctx.data.twoFactorRedirect) {
            window.location.href = "/two-factor";
          }
        },
        onError: (ctx) => {
           setError(ctx.error.message || "Ocorreu um erro ao entrar.")
        }
      })
    } catch (err) {
      setError("Algo deu errado. Tente novamente.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-full max-w-sm mx-auto space-y-8">
      <div className="space-y-2">
        <div className="inline-flex items-center rounded-md bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2">
          PORTAL IDP
        </div>
        <h1 className="text-4xl font-bold tracking-tight text-foreground">Bem-vindo de volta</h1>
        <p className="text-muted-foreground">
          Insira suas credenciais para acessar a plataforma.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="rounded-md bg-destructive/15 p-3 text-sm text-destructive">
            {error}
          </div>
        )}
        
        <div className="space-y-2">
          <Label htmlFor="email" className="text-foreground/80">Email Corporativo ou Usuário</Label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="email"
              type="email"
              placeholder="ex: joao.silva@safra.com.br"
              className="pl-10 h-12"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="password" className="text-foreground/80">Senha</Label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="Insira sua senha"
              className="pl-10 pr-10 h-12"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button 
              type="button" 
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Checkbox 
              id="remember" 
              checked={rememberMe}
              onCheckedChange={(checked) => setRememberMe(checked as boolean)}
            />
            <label
              htmlFor="remember"
              className="text-sm font-medium leading-none text-muted-foreground cursor-pointer peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
            >
              Lembrar de mim
            </label>
          </div>
          <Link
            href="/reset-password"
            className="text-sm font-medium text-primary hover:text-primary/80"
          >
            Esqueceu a senha?
          </Link>
        </div>

        <Button 
          className="w-full h-12 font-semibold text-base transition-all" 
          type="submit" 
          disabled={loading}
        >
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Entrar na Plataforma
        </Button>
      </form>

      {/*<div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-border" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-background px-2 text-muted-foreground">Ou continue com</span>
        </div>
      </div>*/}

      {/*<div className="grid grid-cols-2 gap-4">
        <Button variant="outline" className="h-12 border-border bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground">
          <Users className="mr-2 h-4 w-4" />
          SSO Corporativo
        </Button>
        <Button variant="outline" className="h-12 border-border bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground">
          <Fingerprint className="mr-2 h-4 w-4" />
          Token Digital
        </Button>
      </div>*/}

      {/*<div className="rounded-xl border border-border p-4 flex items-center justify-between bg-muted/50 group cursor-pointer hover:bg-muted transition-all">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Novo no time?</p>
          </div>
        </div>
        <Link href="/signup" className="flex items-center gap-1 text-sm font-semibold text-foreground">
          Solicitar Acesso
          <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>*/}
    </div>
  )
}
