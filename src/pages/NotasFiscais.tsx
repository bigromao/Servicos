import { useEffect, useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import { FormCard, FormSection } from '@/components/FormComponents'
import { Calendar, FileText, Paperclip, Receipt, Pencil } from 'lucide-react'
import ResponsiveTable from '@/components/ResponsiveTable'

interface NotaFiscal {
  id: number
  numero_nf: string
  serie: string
  data_emissao: string
  valor_produtos: number
  valor_desconto: number
  valor_total: number
  chave_acesso?: string
  xml_path?: string
  pdf_path?: string
  concessionaria: { nome: string }
  emitente: { nome: string }
}

interface Pedido {
    id: number
    numero_pedido: string
    concessionaria: { nome: string }
    valor_total: number
}

export default function NotasFiscais() {
  const { token, user } = useAuth()
  const [notas, setNotas] = useState<NotaFiscal[]>([])
  const [isCreating, setIsCreating] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)

  const fieldClass = 'h-11 bg-white border-slate-300 shadow-sm text-base focus-visible:ring-[#036fab]'
  const selectClass = 'h-11 bg-white border-slate-300 shadow-sm text-base focus-visible:ring-[#036fab]'
  const sectionHeaderClass = 'rounded-none bg-transparent border-0 border-b border-slate-200 px-0 py-2'
  const sectionTitleClass = 'text-[#036fab]'
  const sectionContentClass = 'px-2'
  
  // Data for form
  const [pedidosAprovados, setPedidosAprovados] = useState<Pedido[]>([])

  // Form State
  const [selectedPedido, setSelectedPedido] = useState('')
  const [numeroNf, setNumeroNf] = useState('')
  const [serie, setSerie] = useState('')
  const [dataEmissao, setDataEmissao] = useState(new Date().toISOString().split('T')[0])
  const [valorProdutos, setValorProdutos] = useState(0)
  const [valorDesconto, setValorDesconto] = useState(0)
  const [chaveAcesso, setChaveAcesso] = useState('')
  const [xmlPath, setXmlPath] = useState('')
  const [pdfPath, setPdfPath] = useState('')

  const isEditing = editingId !== null
  const canManage = user?.tipo === 'admin' || user?.tipo === 'gerente'

  const valorTotalCalculado = Math.max(0, Number(valorProdutos || 0) - Number(valorDesconto || 0))

  useEffect(() => {
    const pedido = pedidosAprovados.find((p) => String(p.id) === String(selectedPedido))
    setValorProdutos(Number(pedido?.valor_total ?? 0))
  }, [selectedPedido, pedidosAprovados])

  const fetchData = async () => {
    try {
        const [notasRes, pedidosRes] = await Promise.all([
            fetch('/api/notas-fiscais', { headers: { Authorization: `Bearer ${token}` } }),
            fetch('/api/pedidos', { headers: { Authorization: `Bearer ${token}` } })
        ])
        
        if (notasRes.ok) setNotas((await notasRes.json()).data)
        
        if (pedidosRes.ok) {
            const allPedidos = (await pedidosRes.json()).data
            // Filter only approved orders
            setPedidosAprovados(allPedidos.filter((p: any) => p.status === 'aprovado'))
        }

    } catch (e) {
        console.error(e)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault()
      
      try {
          const url = isEditing ? `/api/notas-fiscais/${editingId}` : '/api/notas-fiscais'
          const method = isEditing ? 'PUT' : 'POST'
          const body = isEditing
            ? {
                serie,
                data_emissao: dataEmissao,
                chave_acesso: chaveAcesso.trim() || undefined,
                xml_path: xmlPath.trim() || undefined,
                pdf_path: pdfPath.trim() || undefined,
              }
            : {
                pedido_id: Number(selectedPedido),
                numero_nf: numeroNf,
                serie,
                data_emissao: dataEmissao,
                valor_produtos: Number(valorProdutos),
                valor_desconto: Number(valorDesconto),
                valor_total: Number(valorTotalCalculado),
                chave_acesso: chaveAcesso.trim() || undefined,
                xml_path: xmlPath.trim() || undefined,
                pdf_path: pdfPath.trim() || undefined,
              }

          const response = await fetch(url, {
              method,
              headers: {
                  'Content-Type': 'application/json',
                  Authorization: `Bearer ${token}`
              },
              body: JSON.stringify(body)
          })

          if (response.ok) {
              setIsCreating(false)
              setEditingId(null)
              setNumeroNf('')
              setSerie('')
              setSelectedPedido('')
              setValorProdutos(0)
              setValorDesconto(0)
              setChaveAcesso('')
              setXmlPath('')
              setPdfPath('')
              fetchData()
          } else {
              const err = await response.json()
              alert(err.message || 'Erro ao emitir NF')
          }
      } catch (e) {
          console.error(e)
      }
  }

  const startEdit = (row: NotaFiscal) => {
    setEditingId(row.id)
    setIsCreating(true)
    setSelectedPedido('')
    setNumeroNf(row.numero_nf ?? '')
    setSerie(row.serie ?? '')
    setDataEmissao(String(row.data_emissao).slice(0, 10))
    setValorProdutos(Number(row.valor_produtos ?? 0))
    setValorDesconto(Number(row.valor_desconto ?? 0))
    setChaveAcesso(row.chave_acesso ?? '')
    setXmlPath(row.xml_path ?? '')
    setPdfPath(row.pdf_path ?? '')
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <FileText className="w-8 h-8 text-primary" />
            Notas Fiscais
          </h1>
          <p className="text-slate-500">Emissão e consulta de notas fiscais</p>
        </div>

        {!isCreating && canManage && (
          <Button
            onClick={() => {
              setEditingId(null)
              setNumeroNf('')
              setSerie('')
              setSelectedPedido('')
              setValorProdutos(0)
              setValorDesconto(0)
              setChaveAcesso('')
              setXmlPath('')
              setPdfPath('')
              setIsCreating(true)
            }}
            variant="success"
          >
            Emitir Nota Fiscal
          </Button>
        )}
      </div>

      {!isCreating ? (
        <div className="bg-white rounded-lg border shadow-sm">
          <ResponsiveTable
            data={notas}
            rowKey={(row) => row.id}
            emptyText="Nenhuma nota fiscal encontrada."
            mobileTitle={(row) => `NF ${row.numero_nf}`}
            mobileSubtitle={(row) => row.concessionaria?.nome || '-'}
            columns={[
              {
                header: 'Número',
                cell: (row) => <span className="font-medium">{row.numero_nf}</span>,
                hideOnMobile: true,
              },
              {
                header: 'Série',
                cell: (row) => (
                  <span className="text-xs bg-slate-100 px-2 py-1 rounded text-slate-600 font-mono border border-slate-200">
                    {row.serie}
                  </span>
                ),
                mobileLabel: 'Série',
              },
              {
                header: 'Chave de Acesso',
                cell: (row: any) => (
                  <span className="font-mono text-xs text-slate-600">
                    {row.chave_acesso ? String(row.chave_acesso).slice(0, 10) + '…' : '-'}
                  </span>
                ),
                hideOnMobile: true,
              },
              {
                header: 'Concessionária',
                cell: (row) => row.concessionaria?.nome || '-',
                hideOnMobile: true,
              },
              {
                header: 'Data Emissão',
                cell: (row) => new Date(row.data_emissao).toLocaleDateString(),
                mobileLabel: 'Emissão',
              },
              {
                header: 'Emitente',
                cell: (row) => row.emitente?.nome || '-',
                mobileLabel: 'Emitente',
              },
              {
                header: 'Valor Total',
                className: 'text-right',
                cell: (row) => (
                  <span className="font-bold text-slate-700">R$ {Number(row.valor_total).toFixed(2)}</span>
                ),
                mobileLabel: 'Valor',
              },
            ]}
            actions={
              canManage
                ? (row) => (
                    <Button size="sm" variant="outline" onClick={() => startEdit(row)}>
                      <Pencil className="w-4 h-4 mr-2" /> Editar
                    </Button>
                  )
                : undefined
            }
          />
        </div>
      ) : (
        <FormCard
          title={isEditing ? 'Editar Nota Fiscal' : 'Cadastro de Nota Fiscal'}
          description={undefined}
          icon={<Receipt className="w-5 h-5 text-[#036fab]" />}
          iconWrapperClassName="p-0 bg-transparent"
          headerClassName="border-b-0"
          onSubmit={handleSubmit}
          onCancel={() => {
            setIsCreating(false)
            setEditingId(null)
            setNumeroNf('')
            setSerie('')
            setSelectedPedido('')
            setValorProdutos(0)
            setValorDesconto(0)
            setChaveAcesso('')
            setXmlPath('')
            setPdfPath('')
          }}
          submitLabel={isEditing ? 'Salvar' : 'Emitir NF'}
          actionsClassName="justify-start"
          cancelVariant="secondary"
        >
          {!isEditing && (
            <FormSection
              title="Pedido"
              icon={<FileText className="w-5 h-5 text-[#036fab]" />}
              headerClassName={sectionHeaderClass}
              titleClassName={sectionTitleClass}
              contentClassName={sectionContentClass}
              gridClassName="md:grid-cols-2 gap-4"
            >
              <div className="col-span-2 space-y-2">
                <Label>Pedido Aprovado</Label>
                <Select
                  value={selectedPedido}
                  onChange={(e) => setSelectedPedido(e.target.value)}
                  required
                  className={selectClass}
                >
                  <option value="">Selecione...</option>
                  {pedidosAprovados.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.numero_pedido} - {p.concessionaria.nome} (R$ {Number(p.valor_total).toFixed(2)})
                    </option>
                  ))}
                </Select>
              </div>
            </FormSection>
          )}

          <FormSection
            title="Dados da Nota"
            icon={<Calendar className="w-5 h-5 text-[#036fab]" />}
            headerClassName={sectionHeaderClass}
            titleClassName={sectionTitleClass}
            contentClassName={sectionContentClass}
            gridClassName="md:grid-cols-3 gap-4"
          >
            <div className="space-y-2">
              <Label>Número NF</Label>
              <Input value={numeroNf} onChange={e => setNumeroNf(e.target.value)} required={!isEditing} disabled={isEditing} className={fieldClass} />
            </div>
            <div className="space-y-2">
              <Label>Série</Label>
              <Input value={serie} onChange={e => setSerie(e.target.value)} className={fieldClass} />
            </div>
            <div className="space-y-2">
              <Label>Data Emissão</Label>
              <Input type="date" value={dataEmissao} onChange={e => setDataEmissao(e.target.value)} required className={fieldClass} />
            </div>
            <div className="space-y-2">
              <Label>Valor Produtos (R$)</Label>
              <Input
                type="number"
                min="0"
                step="0.01"
                value={valorProdutos}
                onChange={e => setValorProdutos(Number(e.target.value))}
                className={fieldClass}
                disabled={isEditing}
              />
            </div>
            <div className="space-y-2">
              <Label>Desconto (R$)</Label>
              <Input
                type="number"
                min="0"
                step="0.01"
                value={valorDesconto}
                onChange={e => setValorDesconto(Number(e.target.value))}
                className={fieldClass}
                disabled={isEditing}
              />
            </div>

            <div className="space-y-2">
              <Label>Valor Total (R$)</Label>
              <Input value={valorTotalCalculado} disabled className={fieldClass} />
            </div>

            <div className="col-span-2 space-y-2">
              <Label>Chave de Acesso (44 dígitos)</Label>
              <Input
                inputMode="numeric"
                placeholder="Opcional"
                value={chaveAcesso}
                onChange={(e) => setChaveAcesso(e.target.value)}
                className={fieldClass}
              />
            </div>
          </FormSection>

          <FormSection
            title="Arquivos / Links"
            icon={<Paperclip className="w-5 h-5 text-[#036fab]" />}
            headerClassName={sectionHeaderClass}
            titleClassName={sectionTitleClass}
            contentClassName={sectionContentClass}
            gridClassName="md:grid-cols-2 gap-4"
          >
            <div className="col-span-2 space-y-2">
              <Label>XML (caminho ou URL)</Label>
              <Input placeholder="Opcional" value={xmlPath} onChange={(e) => setXmlPath(e.target.value)} className={fieldClass} />
            </div>
            <div className="col-span-2 space-y-2">
              <Label>PDF (caminho ou URL)</Label>
              <Input placeholder="Opcional" value={pdfPath} onChange={(e) => setPdfPath(e.target.value)} className={fieldClass} />
            </div>
          </FormSection>
        </FormCard>
      )}
    </div>
  )
}
