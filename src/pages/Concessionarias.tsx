import { useEffect, useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import { FormCard, FormSection } from '@/components/FormComponents'
import { Building2, MapPin, Phone, User, Plus, Eye, Pencil } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Badge } from "@/components/ui/badge"
import ResponsiveTable from '@/components/ResponsiveTable'

interface Concessionaria {
  id: number
  nome: string
  cnpj: string
  endereco?: string
  cidade?: string
  estado?: string
  cep?: string
  telefone?: string
  email?: string
  contato_responsavel?: string
  ativo?: boolean
}

export default function Concessionarias() {
  const { token, user } = useAuth()
  const [concessionarias, setConcessionarias] = useState<Concessionaria[]>([])
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [formData, setFormData] = useState({
    nome: '',
    cnpj: '',
    endereco: '',
    cidade: '',
    estado: '',
    cep: '',
    telefone: '',
    email: '',
    contato_responsavel: '',
    ativo: true,
  })

  const fieldClass = 'h-11 bg-white border-slate-300 shadow-sm text-base focus-visible:ring-[#036fab]'
  const sectionHeaderClass = 'rounded-none bg-transparent border-0 border-b border-slate-200 px-0 py-2'
  const sectionTitleClass = 'text-[#036fab]'
  const sectionContentClass = 'px-2'

  const canManage = user?.tipo === 'admin' || user?.tipo === 'gerente'

  const startEdit = (row: Concessionaria) => {
    setEditingId(row.id)
    setFormData({
      nome: row.nome ?? '',
      cnpj: row.cnpj ?? '',
      endereco: row.endereco ?? '',
      cidade: row.cidade ?? '',
      estado: row.estado ?? '',
      cep: row.cep ?? '',
      telefone: row.telefone ?? '',
      email: row.email ?? '',
      contato_responsavel: row.contato_responsavel ?? '',
      ativo: typeof row.ativo === 'boolean' ? row.ativo : true,
    })
    setShowForm(true)
  }

  const fetchConcessionarias = async () => {
    try {
      const response = await fetch('/api/concessionarias', {
        headers: { Authorization: `Bearer ${token}` }
      })
      const data = await response.json()
      setConcessionarias(data.data)
    } catch (error) {
      console.error('Erro:', error)
    }
  }

  useEffect(() => {
    fetchConcessionarias()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const payload = {
        ...formData,
        email: formData.email || undefined,
        estado: formData.estado ? formData.estado.toUpperCase() : undefined,
      }

      const isEditing = editingId !== null
      const response = await fetch(isEditing ? `/api/concessionarias/${editingId}` : '/api/concessionarias', {
        method: isEditing ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      })

      if (response.ok) {
        setShowForm(false)
        setEditingId(null)
        setFormData({ nome: '', cnpj: '', endereco: '', cidade: '', estado: '', cep: '', telefone: '', email: '', contato_responsavel: '', ativo: true })
        fetchConcessionarias()
      } else {
        const err = await response.json().catch(() => null)
        alert(err?.message || 'Erro ao salvar concessionária')
      }
    } catch (error) {
      console.error('Erro:', error)
    }
  }

  return (
    <div className="space-y-6">
      {!showForm ? (
        <>
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                        <Building2 className="w-8 h-8 text-primary" />
                        Concessionárias
                    </h1>
                    <p className="text-slate-500">Gerencie as unidades parceiras</p>
                </div>
                {canManage && (
                  <Button
                  onClick={() => {
                    setEditingId(null)
                    setFormData({ nome: '', cnpj: '', endereco: '', cidade: '', estado: '', cep: '', telefone: '', email: '', contato_responsavel: '', ativo: true })
                    setShowForm(true)
                  }}
                    variant="success"
                  >
                    <Plus size={20} className="mr-2" /> Nova Concessionária
                  </Button>
                )}
            </div>

            <div className="bg-white rounded-lg border shadow-sm overflow-hidden">
                <ResponsiveTable
                  data={concessionarias}
                  rowKey={(row) => row.id}
                  emptyText="Nenhuma concessionária cadastrada."
                  mobileTitle={(row) => row.nome}
                  mobileSubtitle={(row) => row.cnpj}
                  columns={[
                    { header: 'Razão Social / Nome', cell: (row) => <span className="font-medium text-slate-800">{row.nome}</span>, hideOnMobile: true },
                    { header: 'CNPJ', cell: (row) => <Badge variant="outline" className="font-mono">{row.cnpj}</Badge>, hideOnMobile: true },
                    {
                      header: 'E-mail',
                      cell: (row) => row.email || '-',
                      hideOnMobile: true,
                    },
                    {
                      header: 'Localização',
                      cell: (row) => (
                        <div className="flex items-center gap-1 text-slate-600">
                          <MapPin size={14} className="text-slate-400" />
                          {(row.cidade || '-') + '/' + (row.estado || '-')}
                        </div>
                      ),
                      mobileLabel: 'Localização',
                    },
                    {
                      header: 'Contato',
                      cell: (row) => (
                        <div className="flex flex-col text-sm text-slate-600">
                          <span className="flex items-center gap-1"><User size={14} className="text-slate-400"/> {row.contato_responsavel || '-'}</span>
                          <span className="flex items-center gap-1"><Phone size={14} className="text-slate-400"/> {row.telefone || '-'}</span>
                        </div>
                      ),
                      mobileLabel: 'Contato',
                    },
                    {
                      header: 'Ativo',
                      cell: (row) =>
                        row.ativo ? (
                          <Badge className="bg-green-100 text-green-700 hover:bg-green-200 border-green-200">Ativo</Badge>
                        ) : (
                          <Badge variant="destructive">Inativo</Badge>
                        ),
                      hideOnMobile: true,
                    },
                  ]}
                  actions={(row) => (
                    <div className="flex justify-end gap-2">
                      {canManage && (
                        <Button variant="outline" size="sm" onClick={() => startEdit(row)}>
                          <Pencil className="w-4 h-4 mr-2" /> Editar
                        </Button>
                      )}
                      <Link to={`/concessionarias/${row.id}/estoque`}>
                        <Button variant="outline" size="sm">
                          <Eye className="w-4 h-4 mr-2" /> Ver Estoque
                        </Button>
                      </Link>
                    </div>
                  )}
                />
            </div>
        </>
      ) : (
        <FormCard 
            title={editingId ? 'Editar Concessionária' : 'Cadastro de Concessionárias'} 
            description={undefined}
            icon={<Building2 className="w-5 h-5 text-[#036fab]" />}
            iconWrapperClassName="p-0 bg-transparent"
            headerClassName="border-b-0"
            onSubmit={handleSubmit}
            onCancel={() => {
              setShowForm(false)
              setEditingId(null)
              setFormData({ nome: '', cnpj: '', endereco: '', cidade: '', estado: '', cep: '', telefone: '', email: '', contato_responsavel: '', ativo: true })
            }}
            actionsClassName="justify-start"
            cancelVariant="secondary"
        >
            <FormSection
              title="Dados da Empresa"
              icon={<Building2 className="w-5 h-5 text-[#036fab]" />}
              headerClassName={sectionHeaderClass}
              titleClassName={sectionTitleClass}
              contentClassName={sectionContentClass}
              gridClassName="md:grid-cols-6 gap-4"
            >
                <div className="md:col-span-3 space-y-2">
                    <Label>Razão Social / Nome *</Label>
                    <Input
                      value={formData.nome}
                      onChange={e => setFormData({...formData, nome: e.target.value})}
                      required
                      className={fieldClass}
                    />
                </div>
                <div className="md:col-span-3 space-y-2">
                    <Label>CNPJ *</Label>
                    <Input
                      value={formData.cnpj}
                      onChange={e => setFormData({...formData, cnpj: e.target.value})}
                      required
                      className={fieldClass}
                    />
                </div>

                <div className="md:col-span-3 space-y-2">
                  <Label>E-mail</Label>
                  <Input
                    type="email"
                    value={formData.email}
                    onChange={e => setFormData({...formData, email: e.target.value})}
                    className={fieldClass}
                  />
                </div>

                <div className="md:col-span-3 space-y-2">
                  <Label>Status</Label>
                  <Select
                    value={String(formData.ativo)}
                    onChange={(e) => setFormData({ ...formData, ativo: e.target.value === 'true' })}
                    className={fieldClass}
                  >
                    <option value="true">Ativo</option>
                    <option value="false">Inativo</option>
                  </Select>
                </div>
            </FormSection>

            <FormSection
              title="Endereço e Contato"
              icon={<MapPin className="w-5 h-5 text-[#036fab]" />}
              headerClassName={sectionHeaderClass}
              titleClassName={sectionTitleClass}
              contentClassName={sectionContentClass}
              gridClassName="md:grid-cols-6 gap-4"
            >
                <div className="md:col-span-6 space-y-2">
                    <Label>Endereço</Label>
                    <Input value={formData.endereco} onChange={e => setFormData({...formData, endereco: e.target.value})} className={fieldClass} />
                </div>
                <div className="space-y-2">
                    <Label>Cidade</Label>
                    <Input value={formData.cidade} onChange={e => setFormData({...formData, cidade: e.target.value})} className={fieldClass} />
                </div>
                <div className="space-y-2">
                    <Label>Estado (UF)</Label>
                    <Input
                      value={formData.estado}
                      maxLength={2}
                      onChange={e => setFormData({...formData, estado: e.target.value})}
                      className={`uppercase ${fieldClass}`}
                    />
                </div>
                <div className="space-y-2">
                    <Label>CEP</Label>
                    <Input value={formData.cep} onChange={e => setFormData({...formData, cep: e.target.value})} className={fieldClass} />
                </div>
                <div className="space-y-2">
                    <Label>Telefone</Label>
                    <Input value={formData.telefone} onChange={e => setFormData({...formData, telefone: e.target.value})} className={fieldClass} />
                </div>
                <div className="space-y-2">
                    <Label>Responsável</Label>
                    <Input value={formData.contato_responsavel} onChange={e => setFormData({...formData, contato_responsavel: e.target.value})} className={fieldClass} />
                </div>
            </FormSection>
        </FormCard>
      )}
    </div>
  )
}
