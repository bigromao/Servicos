import { useEffect, useMemo, useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import { FormCard, FormSection } from '@/components/FormComponents'
import { Users, Shield, Film, Phone, FileText, DollarSign, Plus, User, Pencil } from 'lucide-react'
import { Badge } from "@/components/ui/badge"
import ResponsiveTable from '@/components/ResponsiveTable'

type CadastroTab = 'usuarios' | 'tecnicos' | 'peliculas'

interface CadastrosProps {
  initialTab?: CadastroTab
  hideTabs?: boolean
}

export default function Cadastros({ initialTab = 'usuarios', hideTabs = false }: CadastrosProps) {
  const { token, user } = useAuth()
  const [activeTab, setActiveTab] = useState<CadastroTab>(initialTab)
  const [data, setData] = useState<any[]>([])
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [tecnicosOptions, setTecnicosOptions] = useState<any[]>([])
  
  // Dynamic Form Data
  const [formData, setFormData] = useState<any>({})

  const fieldClass = 'h-11 bg-white border-slate-300 shadow-sm text-base focus-visible:ring-[#036fab]'
  const selectClass = 'h-11 bg-white border-slate-300 shadow-sm text-base focus-visible:ring-[#036fab]'
  const sectionHeaderClass = 'rounded-none bg-transparent border-0 border-b border-slate-200 px-0 py-2'
  const sectionTitleClass = 'text-[#036fab]'
  const sectionContentClass = 'px-2'

  const canManageCadastros = user?.tipo === 'admin' || user?.tipo === 'gerente'

  const fetchData = async () => {
    try {
      const response = await fetch(`/api/cadastros/${activeTab}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      const res = await response.json()
      setData(res.data)
    } catch (error) {
      console.error('Erro:', error)
    }
  }

  const fetchTecnicosOptions = async () => {
    try {
      const response = await fetch(`/api/cadastros/tecnicos`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const res = await response.json()
      setTecnicosOptions(res.data)
    } catch (error) {
      console.error('Erro:', error)
    }
  }

  useEffect(() => {
    fetchData()
    setFormData({})
    setShowForm(false)
    setEditingId(null)
  }, [activeTab])

  useEffect(() => {
    if (activeTab === 'usuarios' && showForm) {
      fetchTecnicosOptions()
    }
  }, [activeTab, showForm])

  useEffect(() => {
    setActiveTab(initialTab)
  }, [initialTab])

  const header = useMemo(() => {
    switch (activeTab) {
      case 'usuarios':
        return {
          title: 'Usuários',
          description: 'Gerencie usuários e permissões do sistema',
          newLabel: 'Novo Usuário',
        }
      case 'tecnicos':
        return {
          title: 'Técnicos',
          description: 'Cadastre e gerencie profissionais técnicos',
          newLabel: 'Novo Técnico',
        }
      case 'peliculas':
        return {
          title: 'Películas',
          description: 'Gerencie o catálogo de produtos e preços',
          newLabel: 'Nova Película',
        }
      default:
        return {
          title: 'Cadastros',
          description: 'Gerencie registros do sistema',
          newLabel: 'Novo Cadastro',
        }
    }
  }, [activeTab])

  const handleInputChange = (field: string, value: any) => {
      if (field === 'tipo' && value !== 'tecnico') {
        setFormData({ ...formData, [field]: value, tecnico_id: null })
        return
      }
      setFormData({ ...formData, [field]: value })
  }

  const tecnicosDisponiveis = useMemo(() => {
    if (activeTab !== 'usuarios') return []
    if (formData.tipo !== 'tecnico') return []
    return (tecnicosOptions || []).filter((t: any) => !t.usuario_id || t.usuario_id === editingId)
  }, [activeTab, formData.tipo, tecnicosOptions, editingId])

  const startEdit = (row: any) => {
    setEditingId(row.id)
    setShowForm(true)

    if (activeTab === 'usuarios') {
      setFormData({
        nome: row.nome ?? '',
        email: row.email ?? '',
        cpf: row.cpf ?? '',
        telefone: row.telefone ?? '',
        tipo: row.tipo ?? '',
        ativo: typeof row.ativo === 'boolean' ? row.ativo : true,
        tecnico_id: row.tecnico?.id ? String(row.tecnico.id) : null,
        senha: '',
        confirmar_senha: '',
      })
      return
    }

    if (activeTab === 'tecnicos') {
      setFormData({
        nome: row.nome ?? '',
        cpf: row.cpf ?? '',
        telefone: row.telefone ?? '',
        email: row.email ?? '',
        especialidade: row.especialidade ?? '',
        comissao_percentual: row.comissao_percentual ?? '',
        ativo: typeof row.ativo === 'boolean' ? row.ativo : true,
      })
      return
    }

    if (activeTab === 'peliculas') {
      setFormData({
        nome: row.nome ?? '',
        codigo: row.codigo ?? '',
        categoria: row.categoria ?? '',
        preco_unitario: row.preco_unitario ?? '',
        preco_custo: row.preco_custo ?? '',
        descricao: row.descricao ?? '',
        ativo: typeof row.ativo === 'boolean' ? row.ativo : true,
      })
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault()
      try {
          const isEditing = editingId !== null
          let body: any = { ...formData }
          if (activeTab === 'usuarios') {
              if ((body.confirmar_senha || '') !== (body.senha || '')) {
                  return alert('As senhas não conferem')
              }

              body = {
                  nome: body.nome,
                  email: body.email,
                  cpf: body.cpf || undefined,
                  ...(body.senha ? { senha: body.senha } : {}),
                  telefone: body.telefone || undefined,
                  tipo: body.tipo,
                  ativo: typeof body.ativo === 'boolean' ? body.ativo : undefined,
                  ...(body.tipo === 'tecnico'
                    ? {
                        ...(body.tecnico_id ? { tecnico_id: Number(body.tecnico_id) } : {}),
                        ...(isEditing && body.tecnico_id === null ? { tecnico_id: null } : {}),
                      }
                    : {}),
              }
          }
          if (activeTab === 'tecnicos') {
              body.email = body.email || undefined
              body.telefone = body.telefone || undefined
              body.especialidade = body.especialidade || undefined

              if (body.comissao_percentual !== undefined && body.comissao_percentual !== '') {
                  body.comissao_percentual = Number(body.comissao_percentual)
              } else {
                  delete body.comissao_percentual
              }
              if (typeof body.ativo !== 'boolean') delete body.ativo
          }
          if (activeTab === 'peliculas') {
              body.preco_unitario = Number(body.preco_unitario)
              if (body.preco_custo) body.preco_custo = Number(body.preco_custo)
              body.categoria = body.categoria || undefined
              body.descricao = body.descricao || undefined
              if (typeof body.ativo !== 'boolean') delete body.ativo
          }

          const url = isEditing ? `/api/cadastros/${activeTab}/${editingId}` : `/api/cadastros/${activeTab}`

          const response = await fetch(url, {
              method: isEditing ? 'PUT' : 'POST',
              headers: {
                  'Content-Type': 'application/json',
                  Authorization: `Bearer ${token}`
              },
              body: JSON.stringify(body)
          })

          if (response.ok) {
              setShowForm(false)
              setFormData({})
              setEditingId(null)
              fetchData()
          } else {
              const err = await response.json()
              alert(err.message || 'Erro ao cadastrar')
          }
      } catch (e) {
          console.error(e)
      }
  }

  const renderForm = () => {
      const isEditing = editingId !== null
      if (activeTab === 'usuarios') {
          return (
            <FormCard 
                title={isEditing ? 'Editar Usuário' : 'Cadastro de Usuários'} 
                description={undefined}
                icon={<Users className="w-5 h-5 text-[#036fab]" />}
                iconWrapperClassName="p-0 bg-transparent"
                headerClassName="border-b-0"
                onSubmit={handleSubmit}
                onCancel={() => {
                  setShowForm(false)
                  setEditingId(null)
                  setFormData({})
                }}
                actionsClassName="justify-start"
                cancelVariant="secondary"
            >
                <FormSection
                  title="Dados Pessoais"
                  icon={<Users className="w-5 h-5 text-[#036fab]" />}
                  headerClassName={sectionHeaderClass}
                  titleClassName={sectionTitleClass}
                  contentClassName={sectionContentClass}
                  gridClassName="md:grid-cols-6 gap-4"
                >
                    <div className="md:col-span-2 space-y-2">
                        <Label>Nome Completo *</Label>
                        <Input
                          value={formData.nome || ''}
                          onChange={e => handleInputChange('nome', e.target.value)}
                          required
                          className={fieldClass}
                        />
                    </div>

                    <div className="md:col-span-2 space-y-2">
                      <Label>CPF</Label>
                      <Input
                        value={formData.cpf || ''}
                        onChange={e => handleInputChange('cpf', e.target.value)}
                        className={fieldClass}
                      />
                    </div>

                    <div className="md:col-span-2 space-y-2">
                      <Label>Telefone</Label>
                      <Input
                        value={formData.telefone || ''}
                        onChange={e => handleInputChange('telefone', e.target.value)}
                        className={fieldClass}
                      />
                    </div>

                    <div className="md:col-span-3 space-y-2">
                      <Label>Tipo de Perfil *</Label>
                      <Select
                        value={formData.tipo || ''}
                        onChange={e => handleInputChange('tipo', e.target.value)}
                        required
                        className={selectClass}
                      >
                        <option value="">Selecione...</option>
                        {user?.tipo === 'admin' && (
                          <>
                            <option value="admin">Administrador</option>
                            <option value="gerente">Gerente</option>
                          </>
                        )}
                        {(user?.tipo === 'admin' || user?.tipo === 'gerente') && (
                          <>
                            <option value="operador">Operador</option>
                            <option value="tecnico">Técnico</option>
                          </>
                        )}
                      </Select>
                    </div>

                    <div className="md:col-span-3 space-y-2">
                      <Label>Status</Label>
                      <Select
                        value={String(typeof formData.ativo === 'boolean' ? formData.ativo : true)}
                        onChange={(e) => handleInputChange('ativo', e.target.value === 'true')}
                        className={selectClass}
                      >
                        <option value="true">Ativo</option>
                        <option value="false">Inativo</option>
                      </Select>
                    </div>

                    {formData.tipo === 'tecnico' && (
                      <div className="md:col-span-6 space-y-2">
                        <Label>Vincular Técnico</Label>
                        <Select
                          value={formData.tecnico_id ? String(formData.tecnico_id) : ''}
                          onChange={(e) => handleInputChange('tecnico_id', e.target.value ? e.target.value : null)}
                          className={selectClass}
                        >
                          <option value="">Sem vínculo</option>
                          {tecnicosDisponiveis.map((t: any) => (
                            <option key={t.id} value={String(t.id)}>
                              {t.nome} ({t.cpf})
                            </option>
                          ))}
                        </Select>
                      </div>
                    )}
                </FormSection>
                
                <FormSection
                  title="Dados de Acesso"
                  icon={<Shield className="w-5 h-5 text-[#036fab]" />}
                  headerClassName={sectionHeaderClass}
                  titleClassName={sectionTitleClass}
                  contentClassName={sectionContentClass}
                  gridClassName="md:grid-cols-3 gap-4"
                >
                    <div className="space-y-2">
                        <Label>E-mail *</Label>
                        <Input
                          type="email"
                          value={formData.email || ''}
                          onChange={e => handleInputChange('email', e.target.value)}
                          required
                          className={fieldClass}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label>{isEditing ? 'Nova Senha' : 'Senha *'}</Label>
                        <Input
                          type="password"
                          value={formData.senha || ''}
                          onChange={e => handleInputChange('senha', e.target.value)}
                          required={!isEditing}
                          className={fieldClass}
                        />
                    </div>
                    <div className="space-y-2">
                      <Label>{isEditing ? 'Confirmar Nova Senha' : 'Confirmar Senha *'}</Label>
                      <Input
                        type="password"
                        value={formData.confirmar_senha || ''}
                        onChange={e => handleInputChange('confirmar_senha', e.target.value)}
                        required={!isEditing}
                        className={fieldClass}
                      />
                    </div>
                </FormSection>
            </FormCard>
          )
      }

      if (activeTab === 'tecnicos') {
        return (
          <FormCard 
              title={isEditing ? 'Editar Técnico' : 'Cadastro de Técnicos'} 
              description={undefined}
              icon={<User className="w-5 h-5 text-[#036fab]" />}
              iconWrapperClassName="p-0 bg-transparent"
              headerClassName="border-b-0"
              onSubmit={handleSubmit}
              onCancel={() => {
                setShowForm(false)
                setEditingId(null)
                setFormData({})
              }}
              actionsClassName="justify-start"
              cancelVariant="secondary"
          >
              <FormSection
                title="Dados do Profissional"
                icon={<User className="w-5 h-5 text-[#036fab]" />}
                headerClassName={sectionHeaderClass}
                titleClassName={sectionTitleClass}
                contentClassName={sectionContentClass}
                gridClassName="md:grid-cols-6 gap-4"
              >
                  <div className="md:col-span-2 space-y-2">
                      <Label>Nome Completo *</Label>
                      <Input
                        value={formData.nome || ''}
                        onChange={e => handleInputChange('nome', e.target.value)}
                        required
                        className={fieldClass}
                      />
                  </div>
                  <div className="md:col-span-2 space-y-2">
                      <Label>CPF *</Label>
                      <Input
                        value={formData.cpf || ''}
                        onChange={e => handleInputChange('cpf', e.target.value)}
                        required
                        className={fieldClass}
                      />
                  </div>
                  <div className="md:col-span-2 space-y-2">
                      <Label>Telefone</Label>
                      <Input
                        value={formData.telefone || ''}
                        onChange={e => handleInputChange('telefone', e.target.value)}
                        className={fieldClass}
                      />
                  </div>

                  <div className="md:col-span-3 space-y-2">
                      <Label>E-mail</Label>
                      <Input
                        type="email"
                        value={formData.email || ''}
                        onChange={e => handleInputChange('email', e.target.value)}
                        className={fieldClass}
                      />
                  </div>

                  <div className="md:col-span-3 space-y-2">
                      <Label>Especialidade</Label>
                      <Input
                        value={formData.especialidade || ''}
                        onChange={e => handleInputChange('especialidade', e.target.value)}
                        placeholder="Ex: Aplicação de Películas"
                        className={fieldClass}
                      />
                  </div>

                  <div className="md:col-span-3 space-y-2">
                      <Label>Comissão (%)</Label>
                      <Input
                        type="number"
                        step="0.01"
                        value={formData.comissao_percentual || ''}
                        onChange={e => handleInputChange('comissao_percentual', e.target.value)}
                        className={fieldClass}
                      />
                  </div>

                  <div className="md:col-span-3 space-y-2">
                    <Label>Status</Label>
                    <Select
                      value={String(typeof formData.ativo === 'boolean' ? formData.ativo : true)}
                      onChange={(e) => handleInputChange('ativo', e.target.value === 'true')}
                      className={selectClass}
                    >
                      <option value="true">Ativo</option>
                      <option value="false">Inativo</option>
                    </Select>
                  </div>
              </FormSection>
          </FormCard>
        )
      }

      if (activeTab === 'peliculas') {
        return (
          <FormCard 
              title={isEditing ? 'Editar Película' : 'Cadastro de Películas'} 
              description={undefined}
              icon={<Film className="w-5 h-5 text-[#036fab]" />}
              iconWrapperClassName="p-0 bg-transparent"
              headerClassName="border-b-0"
              onSubmit={handleSubmit}
              onCancel={() => {
                setShowForm(false)
                setEditingId(null)
                setFormData({})
              }}
              actionsClassName="justify-start"
              cancelVariant="secondary"
          >
              <FormSection
                title="Informações do Produto"
                icon={<FileText className="w-5 h-5 text-[#036fab]" />}
                headerClassName={sectionHeaderClass}
                titleClassName={sectionTitleClass}
                contentClassName={sectionContentClass}
                gridClassName="md:grid-cols-6 gap-4"
              >
                  <div className="md:col-span-3 space-y-2">
                      <Label>Nome do Produto *</Label>
                      <Input
                        value={formData.nome || ''}
                        onChange={e => handleInputChange('nome', e.target.value)}
                        required
                        className={fieldClass}
                      />
                  </div>
                  <div className="md:col-span-3 space-y-2">
                      <Label>Código (SKU) *</Label>
                      <Input
                        value={formData.codigo || ''}
                        onChange={e => handleInputChange('codigo', e.target.value)}
                        required
                        className={fieldClass}
                      />
                  </div>

                  <div className="md:col-span-3 space-y-2">
                      <Label>Categoria</Label>
                      <Input
                        value={formData.categoria || ''}
                        onChange={e => handleInputChange('categoria', e.target.value)}
                        placeholder="Ex: Profissional, Nano Cerâmica"
                        className={fieldClass}
                      />
                  </div>

                  <div className="md:col-span-3 space-y-2">
                    <Label>Status</Label>
                    <Select
                      value={String(typeof formData.ativo === 'boolean' ? formData.ativo : true)}
                      onChange={(e) => handleInputChange('ativo', e.target.value === 'true')}
                      className={selectClass}
                    >
                      <option value="true">Ativo</option>
                      <option value="false">Inativo</option>
                    </Select>
                  </div>

                  <div className="md:col-span-6 space-y-2">
                      <Label>Descrição</Label>
                      <Input
                        value={formData.descricao || ''}
                        onChange={e => handleInputChange('descricao', e.target.value)}
                        className={fieldClass}
                      />
                  </div>
              </FormSection>
              
              <FormSection
                title="Preços"
                icon={<DollarSign className="w-5 h-5 text-[#036fab]" />}
                headerClassName={sectionHeaderClass}
                titleClassName={sectionTitleClass}
                contentClassName={sectionContentClass}
                gridClassName="md:grid-cols-2 gap-4"
              >
                  <div className="space-y-2">
                      <Label>Preço Unitário (Venda) *</Label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">R$</span>
                        <Input
                          type="number"
                          step="0.01"
                          value={formData.preco_unitario || ''}
                          onChange={e => handleInputChange('preco_unitario', e.target.value)}
                          required
                          className={`pl-9 ${fieldClass}`}
                        />
                      </div>
                  </div>
                  <div className="space-y-2">
                      <Label>Preço de Custo</Label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">R$</span>
                        <Input
                          type="number"
                          step="0.01"
                          value={formData.preco_custo || ''}
                          onChange={e => handleInputChange('preco_custo', e.target.value)}
                          className={`pl-9 ${fieldClass}`}
                        />
                      </div>
                  </div>
              </FormSection>
          </FormCard>
        )
      }
  }

  return (
    <div className="space-y-6">
      {!showForm ? (
        <>
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">{header.title}</h1>
                    <p className="text-slate-500">{header.description}</p>
                </div>
                {canManageCadastros && (
                  <Button
                    onClick={() => {
                      setEditingId(null)
                      setFormData({})
                      setShowForm(true)
                    }}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                      <Plus size={20} className="mr-2" /> {header.newLabel}
                  </Button>
                )}
            </div>

            <div className="bg-white rounded-lg border shadow-sm overflow-hidden">
                {!hideTabs && (
                    <div className="flex border-b bg-slate-50">
                        {(['usuarios', 'tecnicos', 'peliculas'] as CadastroTab[]).map((tab) => (
                            <button 
                                key={tab}
                                className={`flex-1 px-6 py-4 text-sm font-bold uppercase tracking-wide transition-colors ${
                                    activeTab === tab 
                                    ? 'bg-white text-primary border-t-2 border-t-primary -mb-px shadow-sm'
                                    : 'text-slate-500 hover:bg-slate-100 hover:text-slate-700'
                                }`}
                                onClick={() => setActiveTab(tab)}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>
                )}

                {activeTab === 'usuarios' && (
                  <ResponsiveTable
                    data={data}
                    rowKey={(row: any) => row.id}
                    emptyText="Nenhum registro encontrado."
                    mobileTitle={(row: any) => row.nome}
                    mobileSubtitle={(row: any) => row.email}
                    columns={[
                      { header: 'Nome', cell: (row: any) => <span className="font-medium">{row.nome}</span>, hideOnMobile: true },
                      { header: 'Email', cell: (row: any) => row.email, mobileLabel: 'Email', hideOnMobile: true },
                      { header: 'CPF', cell: (row: any) => row.cpf || '-', hideOnMobile: true },
                      { header: 'Telefone', cell: (row: any) => row.telefone || '-', mobileLabel: 'Telefone' },
                      { header: 'Tipo', cell: (row: any) => <Badge variant="secondary" className="uppercase">{row.tipo}</Badge> },
                      { header: 'Técnico', cell: (row: any) => row.tecnico?.nome || '-', hideOnMobile: true },
                      {
                        header: 'Ativo',
                        cell: (row: any) =>
                          row.ativo ? (
                            <Badge className="bg-green-100 text-green-700 hover:bg-green-200 border-green-200">Ativo</Badge>
                          ) : (
                            <Badge variant="destructive">Inativo</Badge>
                          ),
                      },
                      {
                        header: 'Último Acesso',
                        cell: (row: any) => (row.ultimo_acesso ? new Date(row.ultimo_acesso).toLocaleString() : '-'),
                        hideOnMobile: true,
                      },
                    ]}
                    actions={
                      canManageCadastros
                        ? (row: any) => {
                            const canEdit =
                              user?.tipo === 'admin' || (user?.tipo === 'gerente' && row.tipo !== 'admin' && row.tipo !== 'gerente')
                            if (!canEdit) return null
                            return (
                              <Button variant="outline" size="sm" onClick={() => startEdit(row)}>
                                <Pencil className="w-4 h-4 mr-2" /> Editar
                              </Button>
                            )
                          }
                        : undefined
                    }
                  />
                )}

                {activeTab === 'tecnicos' && (
                  <ResponsiveTable
                    data={data}
                    rowKey={(row: any) => row.id}
                    emptyText="Nenhum registro encontrado."
                    mobileTitle={(row: any) => row.nome}
                    mobileSubtitle={(row: any) => row.cpf}
                    columns={[
                      { header: 'Nome', cell: (row: any) => <span className="font-medium">{row.nome}</span>, hideOnMobile: true },
                      { header: 'CPF', cell: (row: any) => row.cpf, hideOnMobile: true },
                      { header: 'Telefone', cell: (row: any) => row.telefone || '-', mobileLabel: 'Telefone' },
                      { header: 'E-mail', cell: (row: any) => row.email || '-', mobileLabel: 'E-mail', hideOnMobile: true },
                      { header: 'Especialidade', cell: (row: any) => row.especialidade || '-', mobileLabel: 'Especialidade' },
                      {
                        header: 'Comissão',
                        cell: (row: any) => (row.comissao_percentual !== null && row.comissao_percentual !== undefined ? `${Number(row.comissao_percentual).toFixed(2)}%` : '-'),
                        hideOnMobile: true,
                      },
                      {
                        header: 'Ativo',
                        cell: (row: any) =>
                          row.ativo ? (
                            <Badge className="bg-green-100 text-green-700 hover:bg-green-200 border-green-200">Ativo</Badge>
                          ) : (
                            <Badge variant="destructive">Inativo</Badge>
                          ),
                        hideOnMobile: true,
                      },
                    ]}
                    actions={
                      canManageCadastros
                        ? (row: any) => (
                            <Button variant="outline" size="sm" onClick={() => startEdit(row)}>
                              <Pencil className="w-4 h-4 mr-2" /> Editar
                            </Button>
                          )
                        : undefined
                    }
                  />
                )}

                {activeTab === 'peliculas' && (
                  <ResponsiveTable
                    data={data}
                    rowKey={(row: any) => row.id}
                    emptyText="Nenhum registro encontrado."
                    mobileTitle={(row: any) => row.nome}
                    mobileSubtitle={(row: any) => row.codigo}
                    columns={[
                      { header: 'Nome', cell: (row: any) => <span className="font-medium">{row.nome}</span>, hideOnMobile: true },
                      {
                        header: 'Código',
                        cell: (row: any) => <span className="font-mono text-xs bg-slate-100 px-2 py-1 rounded border">{row.codigo}</span>,
                        hideOnMobile: true,
                      },
                      { header: 'Categoria', cell: (row: any) => row.categoria || '-', mobileLabel: 'Categoria' },
                      {
                        header: 'Preço',
                        cell: (row: any) => <span className="font-bold text-slate-700">R$ {Number(row.preco_unitario).toFixed(2)}</span>,
                        mobileLabel: 'Preço',
                      },
                      {
                        header: 'Custo',
                        cell: (row: any) => (row.preco_custo !== null && row.preco_custo !== undefined ? <span className="text-slate-600">R$ {Number(row.preco_custo).toFixed(2)}</span> : '-'),
                        hideOnMobile: true,
                      },
                      {
                        header: 'Ativo',
                        cell: (row: any) =>
                          row.ativo ? (
                            <Badge className="bg-green-100 text-green-700 hover:bg-green-200 border-green-200">Ativo</Badge>
                          ) : (
                            <Badge variant="destructive">Inativo</Badge>
                          ),
                        hideOnMobile: true,
                      },
                    ]}
                    actions={
                      canManageCadastros
                        ? (row: any) => (
                            <Button variant="outline" size="sm" onClick={() => startEdit(row)}>
                              <Pencil className="w-4 h-4 mr-2" /> Editar
                            </Button>
                          )
                        : undefined
                    }
                  />
                )}
            </div>
        </>
      ) : (
        renderForm()
      )}
    </div>
  )
}
