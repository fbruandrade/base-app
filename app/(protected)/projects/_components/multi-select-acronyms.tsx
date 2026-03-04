"use client"

import * as React from "react"
import { Check, ChevronsUpDown, Search, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"

interface Acronym {
  id: string
  code: string
  name: string
}

interface MultiSelectAcronymsProps {
  acronyms: Acronym[]
  selectedIds: string[]
  onSelect: (ids: string[]) => void
  placeholder?: string
}

export function MultiSelectAcronyms({
  acronyms,
  selectedIds,
  onSelect,
  placeholder = "Selecionar siglas...",
}: MultiSelectAcronymsProps) {
  const [open, setOpen] = React.useState(false)

  const toggleAcronym = (id: string) => {
    const nextIds = selectedIds.includes(id)
      ? selectedIds.filter((selectedId) => selectedId !== id)
      : [...selectedIds, id]
    onSelect(nextIds)
  }

  const selectedAcronyms = acronyms.filter((a) => selectedIds.includes(a.id))

  return (
    <div className="flex flex-col gap-2">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-full justify-between h-auto min-h-10 py-2 px-3 hover:bg-background"
          >
            <div className="flex flex-wrap gap-1 items-center max-w-[90%]">
              {selectedAcronyms.length > 0 ? (
                selectedAcronyms.map((acronym) => (
                  <Badge
                    key={acronym.id}
                    variant="secondary"
                    className="mr-1 mb-1"
                  >
                    {acronym.code}
                    <span
                      role="button"
                      tabIndex={0}
                      className="ml-1 ring-offset-background rounded-full outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 cursor-pointer"
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault()
                          toggleAcronym(acronym.id)
                        }
                      }}
                      onMouseDown={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                      }}
                      onClick={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        toggleAcronym(acronym.id)
                      }}
                    >
                      <X className="h-3 w-3 text-muted-foreground hover:text-foreground" />
                    </span>
                  </Badge>
                ))
              ) : (
                <span className="text-muted-foreground">{placeholder}</span>
              )}
            </div>
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-full p-0" align="start">
          <Command className="w-full">
            <CommandInput placeholder="Buscar sigla..." />
            <CommandList className="max-h-64 overflow-y-auto">
              <CommandEmpty>Nenhuma sigla encontrada.</CommandEmpty>
              <CommandGroup>
                {acronyms.map((acronym) => (
                  <CommandItem
                    key={acronym.id}
                    value={`${acronym.code} ${acronym.name}`}
                    onSelect={() => toggleAcronym(acronym.id)}
                    className="flex items-center gap-2 cursor-pointer"
                  >
                    <Checkbox
                      checked={selectedIds.includes(acronym.id)}
                      onCheckedChange={() => toggleAcronym(acronym.id)}
                    />
                    <div className="flex flex-col">
                      <span className="font-bold text-xs">{acronym.code}</span>
                      <span className="text-[10px] text-muted-foreground truncate max-w-[200px]">
                        {acronym.name}
                      </span>
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  )
}
