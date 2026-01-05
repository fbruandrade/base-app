"use client"

import { useState } from "react"
import Link from "next/link"
import { authClient } from "@/lib/auth-client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Loader2, ArrowLeft, Mail } from "lucide-react"

export default function ResetPasswordPage() {
  const [email, setEmail] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")
    setSuccess(false)

    try {
      // @ts-ignore - forgetPassword exist in better-auth but might not be correctly typed in this version
      await authClient.forgetPassword({
        email,
        redirectTo: "/reset-password/confirm",
      }, {
        onSuccess: () => {
          setSuccess(true)
        },
        onError: (ctx: any) => {
          setError(ctx.error.message || "Erro ao enviar e-mail de recuperação.")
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
        <Link href="/signin" className="inline-flex items-center text-sm font-medium text-slate-400 hover:text-white transition-colors mb-4">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Voltar para o login
        </Link>
        <h1 className="text-4xl font-bold tracking-tight text-white">Recuperar senha</h1>
        <p className="text-slate-400">
          Digite seu e-mail corporativo para receber um link de redefinição de senha.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="rounded-md bg-destructive/15 p-3 text-sm text-destructive">
            {error}
          </div>
        )}
        {success && (
          <div className="rounded-md bg-green-500/15 p-3 text-sm text-green-500">
            E-mail de recuperação enviado! Verifique sua caixa de entrada.
          </div>
        )}
        
        {!success && (
          <div className="space-y-2">
            <Label htmlFor="email" className="text-slate-300">Email Corporativo</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <Input
                id="email"
                type="email"
                placeholder="ex: joao.silva@safra.com.br"
                className="bg-[#111827] border-slate-800 pl-10 h-12 text-white placeholder:text-slate-600 focus:border-blue-500 focus:ring-blue-500/20"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>
        )}

        {!success && (
          <Button 
            className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-base transition-all" 
            type="submit" 
            disabled={loading}
          >
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Enviar link de recuperação
          </Button>
        )}

        {success && (
          <Button 
            variant="outline"
            className="w-full h-12 border-slate-800 bg-transparent text-slate-300 hover:bg-slate-800 hover:text-white transition-all" 
            asChild
          >
            <Link href="/signin">
              Voltar para o Login
            </Link>
          </Button>
        )}
      </form>
    </div>
  )
}
