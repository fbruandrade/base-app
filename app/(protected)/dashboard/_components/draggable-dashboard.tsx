"use client"

import React, { useState, useEffect } from "react"
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragStartEvent,
} from "@dnd-kit/core"
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  rectSortingStrategy,
} from "@dnd-kit/sortable"
import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { 
  Layers, 
  Box, 
  BrainCircuit, 
  Tag,
  GripVertical,
  Edit2,
  Check,
  Eye,
  EyeOff,
  Maximize2,
  Minimize2,
  UserCheck
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { saveDashboardConfig } from "../_actions/dashboard-actions"
import { toast } from "sonner"
import { UserAcronymsCard } from "./user-acronyms-card"

// Interface para os itens do dashboard
interface DashboardItem {
  id: string
  type: 'stat' | 'resource'
  content: any
  visible?: boolean
  size?: 'normal' | 'large'
}

interface SortableItemProps {
  id: string
  children: React.ReactNode
  isEditing: boolean
  visible: boolean
  onToggleVisibility: () => void
  size: 'normal' | 'large'
  onToggleSize: () => void
}

function SortableItem({ 
  id, 
  children, 
  isEditing, 
  visible, 
  onToggleVisibility, 
  size, 
  onToggleSize 
}: SortableItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : 1,
    opacity: isDragging ? 0.5 : (visible ? 1 : 0.4),
    gridColumn: size === 'large' ? 'span 2' : 'span 1',
  }

  return (
    <div ref={setNodeRef} style={style} className="relative group h-full">
      {isEditing && (
        <div className="absolute top-2 right-2 z-20 flex gap-1">
          <button 
            onClick={(e) => { e.preventDefault(); onToggleVisibility(); }}
            className="p-1 bg-background/80 border border-border rounded hover:bg-muted transition-colors"
            title={visible ? "Ocultar" : "Mostrar"}
          >
            {visible ? <EyeOff size={14} /> : <Eye size={14} />}
          </button>
          <button 
            onClick={(e) => { e.preventDefault(); onToggleSize(); }}
            className="p-1 bg-background/80 border border-border rounded hover:bg-muted transition-colors"
            title={size === 'large' ? "Tamanho Normal" : "Tamanho Largo"}
          >
            {size === 'large' ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
          </button>
          <div 
            {...attributes} 
            {...listeners}
            className="p-1 bg-primary/10 border border-primary/20 rounded cursor-grab active:cursor-grabbing hover:bg-primary/20 transition-colors"
          >
            <GripVertical size={14} className="text-primary" />
          </div>
        </div>
      )}
      {children}
    </div>
  )
}

export function DraggableDashboard({ stats, userAcronyms, initialConfig }: { 
  stats: { total: number, active: number },
  userAcronyms: any[],
  initialConfig?: any
}) {
  const [isEditing, setIsEditing] = useState(false)
  
  const defaultItems: DashboardItem[] = [
    { id: 'stat-apis', type: 'stat', visible: true, size: 'normal', content: { label: 'APIS ATIVAS', value: '124', trend: '+12 esta semana', trendPositive: true, icon: <Layers size={16} /> } },
    { id: 'stat-apps', type: 'stat', visible: true, size: 'normal', content: { label: 'APLICAÇÕES', value: '48', status: 'Todas operacionais', statusType: 'success', icon: <Box size={16} /> } },
    { id: 'stat-ia', type: 'stat', visible: true, size: 'normal', content: { label: 'MODELOS IA', value: '12', status: '1 Retreinamento pendente', statusType: 'warning', icon: <BrainCircuit size={16} /> } },
    { id: 'stat-siglas', type: 'stat', visible: true, size: 'normal', content: { label: 'SIGLAS CADASTRADAS', value: stats.total.toString(), trend: `${stats.active} ativas`, trendPositive: true, icon: <Tag size={16} /> } },
    { id: 'res-user-acronyms', type: 'resource', visible: true, size: 'normal', content: { type: 'user-acronyms' } },
    { id: 'res-api', type: 'resource', visible: true, size: 'normal', content: { title: 'Catálogo de APIs', description: 'Gerencie endpoints, descubra serviços internos e monitore o consumo de APIs do ecossistema Safra.', tag: 'Estável', tagType: 'success', buttonText: 'Acessar Catálogo', primary: true, icon: <Layers size={24} /> } },
    { id: 'res-apps', type: 'resource', visible: true, size: 'normal', content: { title: 'Minhas Aplicações', description: 'Monitore deployments, visualize logs em tempo real e gerencie o ciclo de vida das suas aplicações.', tag: '48 Ativas', tagType: 'info', buttonText: 'Gerenciar Apps', primary: false, icon: <Box size={24} /> } },
  ]

  // Função para inicializar os itens com base na config
  const initializeItems = () => {
    const config = initialConfig;
    
    if (config && Array.isArray(config)) {
      const reorderedItems = config.map((savedItem: any) => {
        const itemId = typeof savedItem === 'string' ? savedItem : savedItem.id;
        const originalItem = defaultItems.find(i => i.id === itemId);
        if (!originalItem) return null;
        
        return {
          ...originalItem,
          visible: savedItem.visible !== undefined ? savedItem.visible : true,
          size: savedItem.size || 'normal',
          content: itemId === 'stat-siglas' 
            ? { ...originalItem.content, value: stats.total.toString(), trend: `${stats.active} ativas` }
            : originalItem.content
        };
      }).filter(Boolean) as DashboardItem[];

      const missingItems = defaultItems.filter(di => !reorderedItems.find(ri => ri.id === di.id));
      return [...reorderedItems, ...missingItems];
    }
    
    return defaultItems;
  }

  const [items, setItems] = useState<DashboardItem[]>(initializeItems)

  // Atualizar apenas os stats de siglas se eles mudarem, sem alterar a ordem
  useEffect(() => {
    setItems(currentItems => currentItems.map(item => 
      item.id === 'stat-siglas' 
        ? { ...item, content: { ...item.content, value: stats.total.toString(), trend: `${stats.active} ativas` } }
        : item
    ));
  }, [stats])

  // Tenta carregar do localStorage apenas se não houver config inicial do servidor (hydrating fallback)
  useEffect(() => {
    if (!initialConfig) {
      const savedLayout = localStorage.getItem('dashboard-layout');
      if (savedLayout) {
        try {
          const config = JSON.parse(savedLayout);
          if (Array.isArray(config)) {
            const reorderedItems = config.map((savedItem: any) => {
              const itemId = typeof savedItem === 'string' ? savedItem : savedItem.id;
              const originalItem = defaultItems.find(i => i.id === itemId);
              if (!originalItem) return null;
              
              return {
                ...originalItem,
                visible: savedItem.visible !== undefined ? savedItem.visible : true,
                size: savedItem.size || 'normal'
              };
            }).filter(Boolean) as DashboardItem[];

            const missingItems = defaultItems.filter(di => !reorderedItems.find(ri => ri.id === di.id));
            setItems([...reorderedItems, ...missingItems]);
          }
        } catch (e) {
          console.error("Erro ao carregar layout do localStorage", e);
        }
      }
    }
  }, []);

  const sensors = useSensors(
    useSensor(PointerSensor, {
        activationConstraint: {
            distance: 8,
        },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const persistConfig = async (newItems: DashboardItem[]) => {
    const configToSave = newItems.map(item => ({
      id: item.id,
      visible: item.visible,
      size: item.size
    }));
    
    localStorage.setItem('dashboard-layout', JSON.stringify(configToSave));
    
    try {
      await saveDashboardConfig(configToSave);
    } catch (error) {
      console.error("Erro ao salvar no banco:", error);
    }
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event

    if (over && active.id !== over.id) {
      const oldIndex = items.findIndex((i) => i.id === active.id)
      const newIndex = items.findIndex((i) => i.id === over.id)
      const newItems = arrayMove(items, oldIndex, newIndex)
      setItems(newItems)
      persistConfig(newItems)
    }
  }

  const toggleVisibility = (id: string) => {
    const newItems = items.map(item => 
      item.id === id ? { ...item, visible: !item.visible } : item
    )
    setItems(newItems)
    persistConfig(newItems)
  }

  const toggleSize = (id: string) => {
    const newItems: DashboardItem[] = items.map(item => 
      item.id === id ? { ...item, size: item.size === 'large' ? 'normal' : 'large' } : item
    )
    setItems(newItems)
    persistConfig(newItems)
  }

  const displayedStats = items.filter(i => i.type === 'stat' && (isEditing || i.visible))
  const displayedResources = items.filter(i => i.type === 'resource' && (isEditing || i.visible))

  return (
    <div className="space-y-8">
      <div className="flex justify-end">
        <Button 
          variant={isEditing ? "default" : "outline"} 
          size="sm" 
          onClick={() => {
            setIsEditing(!isEditing);
            if (isEditing) toast.success("Dashboard atualizado!");
          }}
          className="gap-2"
        >
          {isEditing ? (
            <>
              <Check size={16} />
              Finalizar Edição
            </>
          ) : (
            <>
              <Edit2 size={16} />
              Editar Dashboard
            </>
          )}
        </Button>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <div className="space-y-8">
          {/* Grid de Estatísticas */}
          <SortableContext items={displayedStats.map(i => i.id)} strategy={rectSortingStrategy}>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {displayedStats.map((item) => (
                <SortableItem 
                  key={item.id} 
                  id={item.id} 
                  isEditing={isEditing}
                  visible={item.visible ?? true}
                  onToggleVisibility={() => toggleVisibility(item.id)}
                  size={item.size ?? 'normal'}
                  onToggleSize={() => toggleSize(item.id)}
                >
                  <StatCard {...item.content} />
                </SortableItem>
              ))}
            </div>
          </SortableContext>

          {/* Catálogo de Recursos */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold text-foreground">Catálogo de Recursos</h3>
              <button className="text-sm text-primary hover:underline flex items-center gap-1">
                Ver tudo
              </button>
            </div>
            
            <SortableContext items={displayedResources.map(i => i.id)} strategy={rectSortingStrategy}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {displayedResources.map((item) => (
                  <SortableItem 
                    key={item.id} 
                    id={item.id} 
                    isEditing={isEditing}
                    visible={item.visible ?? true}
                    onToggleVisibility={() => toggleVisibility(item.id)}
                    size={item.size ?? 'normal'}
                    onToggleSize={() => toggleSize(item.id)}
                  >
                    {item.content.type === 'user-acronyms' ? (
                      <UserAcronymsCard acronyms={userAcronyms} />
                    ) : (
                      <ResourceCard {...item.content} />
                    )}
                  </SortableItem>
                ))}
              </div>
            </SortableContext>
          </section>
        </div>
      </DndContext>
    </div>
  )
}

function StatCard({ icon, label, value, trend, trendPositive, status, statusType }: any) {
  return (
    <div className="bg-card border border-border p-5 rounded-xl space-y-3 shadow-sm h-full">
      <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground tracking-wider">
        <span>{label}</span>
        <div className="p-1 rounded bg-muted/50 text-foreground">{icon}</div>
      </div>
      <div className="text-2xl font-bold text-foreground">{value}</div>
      <div className="text-[11px] flex items-center gap-1.5">
        {trend && (
          <span className={`${trendPositive ? 'text-emerald-600' : 'text-muted-foreground'}`}>
            {trendPositive && "↑ "}
            {trend}
          </span>
        )}
        {status && (
          <span className={`flex items-center gap-1 ${
            statusType === 'success' ? 'text-emerald-600' : 
            statusType === 'warning' ? 'text-amber-600' : 'text-muted-foreground'
          }`}>
            {statusType === 'warning' && <span className="text-amber-600">!</span>}
            {statusType === 'success' && "✓ "}
            {status}
          </span>
        )}
      </div>
    </div>
  );
}

function ResourceCard({ title, description, tag, tagType, buttonText, primary, icon }: any) {
  return (
    <div className={`relative group overflow-hidden rounded-xl border border-border bg-card transition-all hover:border-primary/30 shadow-sm h-full`}>
      <div className="absolute inset-0 opacity-5 pointer-events-none overflow-hidden">
         <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full border-[20px] border-primary/20" />
         <div className="absolute -left-10 -bottom-10 h-32 w-32 rounded-full border-[10px] border-primary/10" />
      </div>
      
      <div className="p-6 space-y-6 relative z-10 flex flex-col h-full">
        <div className="flex items-start justify-between">
          <div className="p-2.5 rounded-lg bg-muted text-primary group-hover:scale-110 transition-transform">
            {icon}
          </div>
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
            tagType === 'success' ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20' : 
            tagType === 'info' ? 'bg-primary/10 text-primary border-primary/20' : 
            'bg-muted text-muted-foreground border-border'
          }`}>
            {tag}
          </span>
        </div>
        
        <div className="space-y-2 flex-1">
          <h4 className="text-lg font-bold text-foreground">{title}</h4>
          <p className="text-muted-foreground text-sm leading-relaxed line-clamp-2">
            {description}
          </p>
        </div>
        
        <button className={`w-full py-2.5 rounded-lg text-sm font-semibold transition-all shadow-sm ${
          primary 
            ? "bg-primary hover:bg-primary/90 text-primary-foreground" 
            : "bg-card hover:bg-muted text-foreground border border-border"
        }`}>
          {buttonText}
        </button>
      </div>
    </div>
  );
}
