"use client"

import React from "react"
import Link from "next/link"
import { Pencil, Trash2, ExternalLink } from "lucide-react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { Acronym } from "./acronym-types"

interface AcronymTableProps {
  acronyms: Acronym[]
  isAdmin: boolean
  onEdit: (acronym: Acronym, readOnly: boolean) => void
  onDelete: (id: string) => void
}

export function AcronymTable({
  acronyms,
  isAdmin,
  onEdit,
  onDelete,
}: AcronymTableProps) {
  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-24">Sigla</TableHead>
            <TableHead>Nome Extenso</TableHead>
            <TableHead className="hidden lg:table-cell">Descrição</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Ações</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {acronyms.length > 0 ? (
            acronyms.map((acronym) => (
              <TableRow 
                key={acronym.id} 
                className="cursor-pointer hover:bg-muted/50"
                onClick={() => onEdit(acronym, true)}
              >
                <TableCell className="font-bold text-primary">{acronym.code}</TableCell>
                <TableCell className="font-medium">{acronym.name}</TableCell>
                <TableCell className="hidden lg:table-cell text-muted-foreground max-w-xs truncate">
                  {acronym.description || "-"}
                </TableCell>
                <TableCell>
                  <Badge 
                    variant={
                      acronym.status === "Ativo" ? "default" : 
                      acronym.status === "Inativo" ? "destructive" : 
                      "secondary"
                    }
                    className={cn(
                      acronym.status === "Ativo" && "bg-emerald-500 hover:bg-emerald-600",
                      acronym.status === "Em Implantação" && "bg-blue-500 hover:bg-blue-600 text-white",
                      acronym.status === "Suspenso" && "bg-amber-500 hover:bg-amber-600 text-white",
                      acronym.status === "Descontinuado" && "bg-slate-500 hover:bg-slate-600 text-white"
                    )}
                  >
                    {acronym.status || "Sem Status"}
                  </Badge>
                </TableCell>
                <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      asChild
                      className="h-8 w-8 text-muted-foreground hover:text-primary"
                      title="Ver Página"
                    >
                      <Link href={`/acronym/${acronym.code}`}>
                        <ExternalLink size={16} />
                      </Link>
                    </Button>
                    {isAdmin && (
                      <>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => onEdit(acronym, false)}
                          className="h-8 w-8 text-muted-foreground hover:text-foreground"
                          title="Editar"
                        >
                          <Pencil size={16} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => onDelete(acronym.id)}
                          className="h-8 w-8 text-muted-foreground hover:text-destructive"
                          title="Excluir"
                        >
                          <Trash2 size={16} />
                        </Button>
                      </>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                Nenhuma sigla encontrada.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  )
}
