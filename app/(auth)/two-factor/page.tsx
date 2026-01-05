"use client"

import { useState } from "react"
import { authClient } from "@/lib/auth-client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Loader2, ShieldCheck } from "lucide-react"

export default function TwoFactorPage() {
  const [code, setCode] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    try {
      const { data, error } = await authClient.twoFactor.verifyTotp({
        code,
      }, {
        onSuccess: () => {
           window.location.href = "/"
        },
        onError: (ctx) => {
           setError(ctx.error.message || "Código inválido. Tente novamente.")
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
        <div className="inline-flex items-center rounded-md bg-blue-500/10 px-2.5 py-0.5 text-xs font-semibold text-blue-500 transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2">
          SEGURANÇA
        </div>
        <h1 className="text-4xl font-bold tracking-tight text-white">Verificação</h1>
        <p className="text-slate-400">
          Digite o código de verificação enviado para o seu dispositivo.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="rounded-md bg-destructive/15 p-3 text-sm text-destructive">
            {error}
          </div>
        )}
        
        <div className="space-y-2">
          <Label htmlFor="code" className="text-slate-300">Código de Verificação</Label>
          <div className="relative">
            <ShieldCheck className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <Input
              id="code"
              placeholder="000000"
              className="bg-[#111827] border-slate-800 pl-10 h-12 text-white text-xl tracking-[0.3em] font-mono placeholder:text-slate-600 focus:border-blue-500 focus:ring-blue-500/20"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              required
              maxLength={6}
            />
          </div>
        </div>

        <Button 
          className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-base transition-all" 
          type="submit" 
          disabled={loading}
        >
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Verificar Código
        </Button>
      </form>

      <div className="text-center">
        <button className="text-sm font-medium text-blue-500 hover:text-blue-400 transition-colors">
          Não recebeu o código? Reenviar
        </button>
      </div>
    </div>
  )
}
