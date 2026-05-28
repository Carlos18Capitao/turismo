import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Role, Permission, PERMISSION_CATEGORY_LABELS, PermissionCategory } from '@/types/user';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

const formSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres'),
  description: z.string().min(5, 'Descrição deve ter pelo menos 5 caracteres'),
  color: z.string().min(4, 'Selecione uma cor'),
});

type FormValues = z.infer<typeof formSchema>;

interface RoleFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  role?: Role | null;
  permissions: Permission[];
  onSubmit: (data: FormValues & { permissions: string[] }) => void;
}

const COLORS = [
  '#ef4444', '#f97316', '#f59e0b', '#eab308',
  '#84cc16', '#22c55e', '#10b981', '#14b8a6',
  '#06b6d4', '#0ea5e9', '#3b82f6', '#6366f1',
  '#8b5cf6', '#a855f7', '#d946ef', '#ec4899',
];

export function RoleFormDialog({ open, onOpenChange, role, permissions, onSubmit }: RoleFormDialogProps) {
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);
  
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      description: '',
      color: '#3b82f6',
    },
  });

  useEffect(() => {
    if (role) {
      form.reset({
        name: role.name,
        description: role.description,
        color: role.color,
      });
      setSelectedPermissions(role.permissions);
    } else {
      form.reset({
        name: '',
        description: '',
        color: '#3b82f6',
      });
      setSelectedPermissions([]);
    }
  }, [role, form]);

  const handleSubmit = (data: FormValues) => {
    onSubmit({ ...data, permissions: selectedPermissions });
    onOpenChange(false);
  };

  const togglePermission = (permissionId: string) => {
    setSelectedPermissions(prev => 
      prev.includes(permissionId)
        ? prev.filter(id => id !== permissionId)
        : [...prev, permissionId]
    );
  };

  const toggleCategory = (category: PermissionCategory) => {
    const categoryPerms = permissions.filter(p => p.category === category);
    const allSelected = categoryPerms.every(p => selectedPermissions.includes(p.id));
    
    if (allSelected) {
      setSelectedPermissions(prev => prev.filter(id => !categoryPerms.some(p => p.id === id)));
    } else {
      const newPerms = categoryPerms.map(p => p.id).filter(id => !selectedPermissions.includes(id));
      setSelectedPermissions(prev => [...prev, ...newPerms]);
    }
  };

  const groupedPermissions = permissions.reduce((acc, perm) => {
    if (!acc[perm.category]) acc[perm.category] = [];
    acc[perm.category].push(perm);
    return acc;
  }, {} as Record<PermissionCategory, Permission[]>);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>
            {role ? 'Editar Role' : 'Novo Role'}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nome do Role</FormLabel>
                    <FormControl>
                      <Input placeholder="Ex: Gestor de Vendas" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="color"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Cor</FormLabel>
                    <div className="flex flex-wrap gap-2">
                      {COLORS.map(color => (
                        <button
                          key={color}
                          type="button"
                          className={`w-6 h-6 rounded-full border-2 transition-transform ${
                            field.value === color ? 'border-foreground scale-110' : 'border-transparent'
                          }`}
                          style={{ backgroundColor: color }}
                          onClick={() => field.onChange(color)}
                        />
                      ))}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Descrição</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Descrição das responsabilidades deste role" 
                      rows={2}
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div>
              <FormLabel>Permissões</FormLabel>
              <ScrollArea className="h-64 mt-2 border rounded-md p-2">
                <Accordion type="multiple" className="w-full">
                  {Object.entries(groupedPermissions).map(([category, perms]) => {
                    const allSelected = perms.every(p => selectedPermissions.includes(p.id));
                    const someSelected = perms.some(p => selectedPermissions.includes(p.id));
                    
                    return (
                      <AccordionItem key={category} value={category}>
                        <AccordionTrigger className="hover:no-underline">
                          <div className="flex items-center gap-2">
                            <Checkbox
                              checked={allSelected}
                              className={someSelected && !allSelected ? 'opacity-50' : ''}
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleCategory(category as PermissionCategory);
                              }}
                            />
                            <span>{PERMISSION_CATEGORY_LABELS[category as PermissionCategory]}</span>
                            <span className="text-xs text-muted-foreground">
                              ({perms.filter(p => selectedPermissions.includes(p.id)).length}/{perms.length})
                            </span>
                          </div>
                        </AccordionTrigger>
                        <AccordionContent>
                          <div className="space-y-2 pl-6">
                            {perms.map(perm => (
                              <div 
                                key={perm.id} 
                                className="flex items-start gap-2 p-2 rounded hover:bg-muted/50"
                              >
                                <Checkbox
                                  id={perm.id}
                                  checked={selectedPermissions.includes(perm.id)}
                                  onCheckedChange={() => togglePermission(perm.id)}
                                />
                                <div className="grid gap-0.5">
                                  <label 
                                    htmlFor={perm.id}
                                    className="text-sm font-medium cursor-pointer"
                                  >
                                    {perm.name}
                                  </label>
                                  <p className="text-xs text-muted-foreground">
                                    {perm.description}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    );
                  })}
                </Accordion>
              </ScrollArea>
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={role?.isSystem}>
                {role ? 'Guardar Alterações' : 'Criar Role'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
