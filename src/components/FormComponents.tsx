import React from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Save, X } from 'lucide-react'
import { cn } from '@/lib/utils'

interface FormCardProps {
  title: string
  description?: string
  icon?: React.ReactNode
  children: React.ReactNode
  onSubmit?: (e: React.FormEvent) => void
  onCancel?: () => void
  submitLabel?: string
  cancelLabel?: string
  headerClassName?: string
  iconWrapperClassName?: string
  titleClassName?: string
  descriptionClassName?: string
  actionsClassName?: string
  cancelVariant?: any
}

export function FormCard({ 
    title, 
    description, 
    icon, 
    children, 
    onSubmit, 
    onCancel,
    submitLabel = "Salvar",
    cancelLabel = "Cancelar",
    headerClassName,
    iconWrapperClassName,
    titleClassName,
    descriptionClassName,
    actionsClassName,
    cancelVariant = 'outline',
}: FormCardProps) {
  return (
    <Card className="w-full overflow-hidden">
      <CardHeader className={cn('border-b pb-4', headerClassName)}>
        <div className="flex items-start gap-4">
          {icon && <div className={cn('p-2 bg-primary/10 rounded-lg', iconWrapperClassName)}>{icon}</div>}
          <div>
            <CardTitle className={cn('text-xl font-bold', titleClassName)}>{title}</CardTitle>
            {description && <CardDescription className={cn('mt-1.5', descriptionClassName)}>{description}</CardDescription>}
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-6">
        {onSubmit ? (
            <form onSubmit={onSubmit}>
                {children}
                <div className={cn('flex gap-3 mt-8 pt-6 border-t justify-end', actionsClassName)}>
                    {onCancel && (
                        <Button type="button" variant={cancelVariant} size="lg" onClick={onCancel}>
                            <X size={18} className="mr-2" /> {cancelLabel}
                        </Button>
                    )}
                    <Button type="submit" size="lg" variant="success">
                        <Save size={18} className="mr-2" /> {submitLabel}
                    </Button>
                </div>
            </form>
        ) : (
            children
        )}
      </CardContent>
    </Card>
  )
}

interface FormSectionProps {
  title: string
  icon?: React.ReactNode
  children: React.ReactNode
  headerClassName?: string
  titleClassName?: string
  contentClassName?: string
  gridClassName?: string
}

export function FormSection({
  title,
  icon,
  children,
  headerClassName,
  titleClassName,
  contentClassName,
  gridClassName,
}: FormSectionProps) {
  return (
    <div className="mb-8 last:mb-0">
      <div
        className={cn(
          'flex items-center gap-2 mb-6 rounded-md border border-primary/10 bg-primary/5 px-3 py-2',
          headerClassName
        )}
      >
        {icon}
        <h3 className={cn('text-lg font-bold text-slate-800', titleClassName)}>{title}</h3>
      </div>

      {contentClassName ? (
        <div className={contentClassName}>
          <div className={cn('grid grid-cols-1 md:grid-cols-2 gap-6', gridClassName)}>{children}</div>
        </div>
      ) : (
        <div className={cn('grid grid-cols-1 md:grid-cols-2 gap-6', gridClassName)}>{children}</div>
      )}
    </div>
  )
}
