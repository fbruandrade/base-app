"use client"

import React from "react"
import { Tag, ExternalLink } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { cn } from "@/lib/utils"

interface Acronym {
  id: string
  code: string
  name: string
  status: string | null
}

interface UserAcronymsCardProps {
  acronyms: Acronym[]
}

export function UserAcronymsCard({ acronyms }: UserAcronymsCardProps) {
  return (
    <div className="bg-card border border-border rounded-xl shadow-sm h-full flex flex-col overflow-hidden">
      <div className="p-5 border-b border-border flex items-center justify-between bg-muted/20">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded bg-primary/10 text-primary">
            <Tag size={18} />
          </div>
          <h3 className="font-bold text-foreground">Minhas Siglas</h3>
        </div>
        <Badge variant="outline" className="font-medium">
          {acronyms.length} {acronyms.length === 1 ? 'Sigla' : 'Siglas'}
        </Badge>
      </div>
      
      <div className="flex-1 overflow-auto max-h-[300px]">
        {acronyms.length > 0 ? (
          <div className="divide-y divide-border">
            {acronyms.map((acronym) => (
              <div key={acronym.id} className="p-4 hover:bg-muted/30 transition-colors flex items-center justify-between group">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-primary">{acronym.code}</span>
                    <Badge 
                      variant="outline" 
                      className={cn(
                        "text-[10px] h-4 px-1",
                        acronym.status === "Ativo" && "border-emerald-500/50 text-emerald-600 bg-emerald-50/50",
                        acronym.status === "Inativo" && "border-destructive/50 text-destructive bg-destructive/50",
                      )}
                    >
                      {acronym.status || "N/A"}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground truncate max-w-[200px]">
                    {acronym.name}
                  </p>
                </div>
                <Link 
                  href={`/acronym/${acronym.code}`}
                  className="p-2 rounded-full hover:bg-primary/10 text-muted-foreground hover:text-primary transition-colors opacity-0 group-hover:opacity-100"
                >
                  <ExternalLink size={16} />
                </Link>
              </div>
            ))}
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center p-8 text-center space-y-3">
            <div className="p-3 rounded-full bg-muted">
              <Tag size={24} className="text-muted-foreground opacity-20" />
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">Nenhuma sigla vinculada</p>
              <p className="text-xs text-muted-foreground mt-1">
                Você ainda não faz parte da equipe de nenhuma sigla.
              </p>
            </div>
          </div>
        )}
      </div>
      
      <div className="p-4 bg-muted/10 border-t border-border mt-auto">
        <Link 
          href="/siglas" 
          className="text-xs text-primary hover:underline font-medium flex items-center justify-center gap-1"
        >
          Ver todas as siglas corporativas
        </Link>
      </div>
    </div>
  )
}
