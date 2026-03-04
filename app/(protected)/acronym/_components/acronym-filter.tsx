"use client"

import React from "react"
import { Search, Filter, Check, Plus } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command"
import { cn } from "@/lib/utils"

interface AcronymFilterProps {
  searchTerm: string
  setSearchTerm: (value: string) => void
  statusFilter: string[]
  setStatusFilter: (value: string[] | ((prev: string[]) => string[])) => void
}

const STATUS_OPTIONS = ["Ativo", "Inativo", "Em Implantação", "Descontinuado", "Suspenso"]

export function AcronymFilter({
  searchTerm,
  setSearchTerm,
  statusFilter,
  setStatusFilter,
}: AcronymFilterProps) {
  return (
    <div className="flex flex-col sm:flex-row items-center gap-2 w-full md:w-auto">
      <div className="relative w-full sm:w-64">
        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Pesquisar..."
          className="pl-9"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>
      <div className="w-full sm:w-64">
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" className="w-full justify-between font-normal h-10 px-3">
              <div className="flex items-center gap-2 truncate">
                <Filter size={14} className="text-muted-foreground shrink-0" />
                {statusFilter.length === 0 ? (
                  <span className="text-muted-foreground">Filtrar Status</span>
                ) : (
                  <div className="flex gap-1 overflow-hidden">
                    <Badge variant="secondary" className="rounded-sm px-1 font-normal lg:hidden">
                      {statusFilter.length}
                    </Badge>
                    <div className="hidden space-x-1 lg:flex">
                      {statusFilter.length > 2 ? (
                        <Badge variant="secondary" className="rounded-sm px-1 font-normal">
                          {statusFilter.length} selecionados
                        </Badge>
                      ) : (
                        statusFilter.map((status) => (
                          <Badge
                            variant="secondary"
                            key={status}
                            className="rounded-sm px-1 font-normal"
                          >
                            {status}
                          </Badge>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
              <Plus className="ml-2 h-4 w-4 shrink-0 opacity-50" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-64 p-0" align="start">
            <Command>
              <CommandInput placeholder="Pesquisar status..." />
              <CommandList>
                <CommandEmpty>Nenhum status encontrado.</CommandEmpty>
                <CommandGroup>
                  {STATUS_OPTIONS.map((status) => (
                    <CommandItem
                      key={status}
                      onSelect={() => {
                        setStatusFilter((prev) =>
                          prev.includes(status)
                            ? prev.filter((s) => s !== status)
                            : [...prev, status]
                        )
                      }}
                    >
                      <div
                        className={cn(
                          "mr-2 flex h-4 w-4 items-center justify-center rounded-sm border border-primary",
                          statusFilter.includes(status)
                            ? "bg-primary text-primary-foreground"
                            : "opacity-50 [&_svg]:invisible"
                        )}
                      >
                        <Check size={14} className="h-4 w-4" />
                      </div>
                      <span>{status}</span>
                    </CommandItem>
                  ))}
                </CommandGroup>
                {statusFilter.length > 0 && (
                  <>
                    <CommandSeparator />
                    <CommandGroup>
                      <CommandItem
                        onSelect={() => setStatusFilter([])}
                        className="justify-center text-center"
                      >
                        Limpar filtros
                      </CommandItem>
                    </CommandGroup>
                  </>
                )}
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>
      </div>
    </div>
  )
}
