import { BaseSeeder } from '@adonisjs/lucid/seeders'
import db from '@adonisjs/lucid/services/db'
import { randomUUID } from 'node:crypto'
import Supplier from '#models/supplier'

export default class AngolasSuppliersSeeder extends BaseSeeder {
  async run(): Promise<void> {
    await this.createSuppliers()
  }

  async createSuppliers(): Promise<Record<string, string>> {
    const ts = new Date().toISOString()

    const suppliersData = [
      {
        name: 'TAAG Angola Airlines',
        type: 'airline',
        taxId: '5410000001AO',
        email: 'contacto@taag.ao',
        phone: '+244 222 396 510',
        website: 'https://www.taag.ao',
        address: { street: 'Rua da Missão 123', city: 'Luanda', postalCode: '1234', country: 'Angola' },
        contacts: [
          { name: 'Fernando Lopes', role: 'Gestor de Parcerias', email: 'f.lopes@taag.ao', phone: '+244 923 456 789' },
        ],
        bankDetails: { bankName: 'BAI - Banco Angolano de Investimento', iban: 'AO06000600000100037131174', swift: 'BAIAAOLU' },
        rating: 4.2,
        isActive: true,
        notes: 'Companhia aérea nacional de Angola. Parceiro exclusivo para voos domésticos.',
      },
      {
        name: 'Gema Tours Angola',
        type: 'tour_operator',
        taxId: '5410000002AO',
        email: 'info@gematours.ao',
        phone: '+244 222 334 455',
        website: 'https://www.gematours.ao',
        address: { street: 'Avenida 4 de Fevereiro 789', city: 'Luanda', postalCode: '2345', country: 'Angola' },
        contacts: [
          { name: 'Carla Sebastião', role: 'Diretora Comercial', email: 'c.sebastiao@gematours.ao', phone: '+244 912 345 678' },
          { name: 'Manuel Kiala', role: 'Guia Sénior', email: 'm.kiala@gematours.ao', phone: '+244 923 456 789' },
        ],
        bankDetails: { bankName: 'BFA - Banco de Fomento Angola', iban: 'AO06004000600100037131174', swift: 'BFAAAOLUXX' },
        rating: 4.7,
        isActive: true,
        notes: 'Operador turístico especializado em safaris e ecoturismo em Angola. Mais de 15 anos de experiência.',
      },
      {
        name: 'Nascetur Turismo',
        type: 'tour_operator',
        taxId: '5410000003AO',
        email: 'geral@nascetur.ao',
        phone: '+244 222 456 789',
        website: null,
        address: { street: 'Rua dos Combatentes 456', city: 'Luanda', postalCode: '3456', country: 'Angola' },
        contacts: [
          { name: 'Anabela Fonseca', role: 'Responsável de Vendas', email: 'a.fonseca@nascetur.ao', phone: '+244 933 456 789' },
        ],
        bankDetails: { bankName: 'Millennium Atlântico', iban: 'AO06005500600100037131174', swift: 'MILLAOOA' },
        rating: 4.3,
        isActive: true,
        notes: 'Especialista em turismo urbano e cultural em Luanda. Parceiro para city tours.',
      },
      {
        name: 'Angola Travel & Tours',
        type: 'tour_operator',
        taxId: '5410000004AO',
        email: 'bookings@angolatravel.ao',
        phone: '+244 222 567 890',
        website: 'https://www.angolatravel.ao',
        address: { street: 'Rua Rainha Ginga 123', city: 'Luanda', postalCode: '4567', country: 'Angola' },
        contacts: [
          { name: 'Paulo Tchissola', role: 'CEO', email: 'p.tchissola@angolatravel.ao', phone: '+244 912 567 890' },
          { name: 'Isabel Mendonça', role: 'Gestora de Produto', email: 'i.mendonca@angolatravel.ao', phone: '+244 923 567 890' },
        ],
        bankDetails: { bankName: 'BPC - Banco de Poupança e Crédito', iban: 'AO06001100600100037131174', swift: 'BPCAAOLU' },
        rating: 4.5,
        isActive: true,
        notes: 'Especialistas em turismo de aventura no sul de Angola e Namibe.',
      },
      {
        name: 'Epic Sana Hotels Angola',
        type: 'hotel',
        taxId: '5410000005AO',
        email: 'reservas@epicsana.ao',
        phone: '+244 222 678 901',
        website: 'https://www.epicsana.ao',
        address: { street: 'Rua Rainha Ginga 45', city: 'Luanda', postalCode: '5678', country: 'Angola' },
        contacts: [
          { name: 'Sandra Campos', role: 'Revenue Manager', email: 's.campos@epicsana.ao', phone: '+244 912 678 901' },
        ],
        bankDetails: { bankName: 'BAI - Banco Angolano de Investimento', iban: 'AO06000600000200037131174', swift: 'BAIAAOLU' },
        rating: 4.9,
        isActive: true,
        notes: 'Grupo hoteleiro de luxo. Parceiro premium para hospedagem em Luanda.',
      },
      {
        name: 'Hotel Trópico',
        type: 'hotel',
        taxId: '5410000006AO',
        email: 'reservas@hoteltropico.ao',
        phone: '+244 222 789 012',
        website: 'https://www.hoteltropico.ao',
        address: { street: 'Rua da Missão 45', city: 'Luanda', postalCode: '6789', country: 'Angola' },
        contacts: [
          { name: 'Roberto Mateus', role: 'Diretor de Vendas', email: 'r.mateus@tropico.ao', phone: '+244 912 789 012' },
        ],
        bankDetails: { bankName: 'BFA - Banco de Fomento Angola', iban: 'AO06004000600200037131174', swift: 'BFAAAOLUXX' },
        rating: 4.1,
        isActive: true,
        notes: 'Hotel histórico no centro de Luanda. Mais de 40 anos de tradição.',
      },
      {
        name: 'Real Atlantida Hotel',
        type: 'hotel',
        taxId: '5410000007AO',
        email: 'info@realatlantida.ao',
        phone: '+244 272 345 678',
        website: null,
        address: { street: 'Avenida Comandante Valódia 89', city: 'Benguela', postalCode: '7890', country: 'Angola' },
        contacts: [
          { name: 'Alice Ferreira', role: 'Gerente', email: 'a.ferreira@realatlantida.ao', phone: '+244 923 345 678' },
        ],
        bankDetails: null,
        rating: 3.8,
        isActive: true,
        notes: 'Hotel boutique em Benguela com excelente relação qualidade/preço.',
      },
      {
        name: 'Quiçama Park Lodge',
        type: 'hotel',
        taxId: '5410000008AO',
        email: 'lodge@quicama.ao',
        phone: '+244 222 890 123',
        website: 'https://www.quicamalodge.ao',
        address: { street: 'Parque Nacional do Quiçama', city: 'Luanda Sul', postalCode: '8901', country: 'Angola' },
        contacts: [
          { name: 'David Kapila', role: 'Lodge Manager', email: 'd.kapila@quicama.ao', phone: '+244 912 890 123' },
        ],
        bankDetails: { bankName: 'BAI - Banco Angolano de Investimento', iban: 'AO06000600000300037131174', swift: 'BAIAAOLU' },
        rating: 4.6,
        isActive: true,
        notes: 'Lodge ecológico dentro do Parque Nacional do Quiçama. Único alojamento oficial.',
      },
    ]

    const supplierMap: Record<string, string> = {}

    for (const data of suppliersData) {
      const supplier = await Supplier.updateOrCreate(
        { email: data.email },
        {
          name: data.name,
          type: data.type,
          taxId: data.taxId,
          email: data.email,
          phone: data.phone,
          website: data.website ?? null,
          address: data.address,
          contacts: data.contacts,
          bankDetails: data.bankDetails ?? null,
          rating: data.rating,
          isActive: data.isActive,
          notes: data.notes,
        }
      )
      supplierMap[data.name] = supplier.id
    }

    // Contratos e pagamentos a fornecedores
    const contractsData = [
      {
        supplierName: 'TAAG Angola Airlines',
        title: 'Contrato de Parceria TAAG 2025',
        description: 'Acordo de distribuição de bilhetes aéreos domésticos em Angola.',
        startDate: '2025-01-01',
        endDate: '2025-12-31',
        status: 'active',
        terms: 'Comissão de 8% sobre todas as vendas. Pagamento mensal até ao dia 15 do mês seguinte.',
        commissionRate: 0.08,
        negotiatedRates: [
          { service: 'Voo Luanda-Lubango', standardRate: 200, negotiatedRate: 180, discount: 10, validUntil: '2025-12-31' },
          { service: 'Voo Luanda-Cabinda', standardRate: 250, negotiatedRate: 220, discount: 12, validUntil: '2025-12-31' },
        ],
        payments: [
          { amount: 3520, description: 'Comissões referentes a Janeiro 2025', dueDate: '2025-02-15', paidDate: '2025-02-12', status: 'paid', ref: 'TAAG-2025-001' },
          { amount: 4180, description: 'Comissões referentes a Fevereiro 2025', dueDate: '2025-03-15', paidDate: '2025-03-11', status: 'paid', ref: 'TAAG-2025-002' },
          { amount: 3950, description: 'Comissões referentes a Março 2025', dueDate: '2025-04-15', paidDate: null, status: 'pending', ref: null },
        ],
      },
      {
        supplierName: 'Gema Tours Angola',
        title: 'Acordo de Operação Gema Tours 2025',
        description: 'Parceria para oferta de safaris, ecoturismo e tours culturais em Angola.',
        startDate: '2025-01-01',
        endDate: '2025-12-31',
        status: 'active',
        terms: 'Comissão de 15% sobre safaris e 12% sobre city tours. Pagamento quinzenal.',
        commissionRate: 0.15,
        negotiatedRates: null,
        payments: [
          { amount: 5600, description: 'Comissões referentes a Janeiro 2025', dueDate: '2025-02-15', paidDate: '2025-02-14', status: 'paid', ref: 'GEMA-2025-001' },
          { amount: 6250, description: 'Comissões referentes a Fevereiro 2025', dueDate: '2025-03-15', paidDate: '2025-03-09', status: 'paid', ref: 'GEMA-2025-002' },
          { amount: 4900, description: 'Comissões referentes a Março 2025', dueDate: '2025-04-15', paidDate: null, status: 'overdue', ref: null },
        ],
      },
      {
        supplierName: 'Epic Sana Hotels Angola',
        title: 'Contrato de Parceria Epic Sana 2025',
        description: 'Acordo preferencial para reservas de quartos e pacotes hoteleiros.',
        startDate: '2025-01-01',
        endDate: '2025-12-31',
        status: 'active',
        terms: 'Comissão de 12% sobre todas as reservas. Tarifa especial de agência aplicável.',
        commissionRate: 0.12,
        negotiatedRates: [
          { service: 'Standard Room', standardRate: 320, negotiatedRate: 280, discount: 12.5, validUntil: '2025-12-31' },
          { service: 'Suite', standardRate: 500, negotiatedRate: 440, discount: 12.0, validUntil: '2025-12-31' },
        ],
        payments: [
          { amount: 8400, description: 'Comissões referentes a Janeiro 2025', dueDate: '2025-02-15', paidDate: '2025-02-13', status: 'paid', ref: 'EPIC-2025-001' },
          { amount: 9100, description: 'Comissões referentes a Fevereiro 2025', dueDate: '2025-03-15', paidDate: '2025-03-12', status: 'paid', ref: 'EPIC-2025-002' },
          { amount: 7800, description: 'Comissões referentes a Março 2025', dueDate: '2025-04-15', paidDate: null, status: 'pending', ref: null },
        ],
      },
    ]

    for (const contract of contractsData) {
      const supplierId = supplierMap[contract.supplierName]
      if (!supplierId) continue

      const contractId = randomUUID()
      await db.table('supplier_contracts').insert({
        id: contractId,
        supplier_id: supplierId,
        title: contract.title,
        description: contract.description,
        start_date: contract.startDate,
        end_date: contract.endDate,
        status: contract.status,
        terms: contract.terms,
        commission_rate: contract.commissionRate,
        negotiated_rates: contract.negotiatedRates ? JSON.stringify(contract.negotiatedRates) : null,
        document_url: null,
        created_at: ts,
        updated_at: ts,
      })

      for (const p of contract.payments) {
        await db.table('supplier_payments').insert({
          id: randomUUID(),
          supplier_id: supplierId,
          contract_id: contractId,
          amount: p.amount,
          currency: 'EUR',
          description: p.description,
          due_date: p.dueDate,
          paid_date: p.paidDate,
          status: p.status,
          method: p.paidDate ? 'bank_transfer' : null,
          reference: p.ref,
          invoice_number: p.ref ? `FT-${p.ref}` : null,
          notes: null,
        })
      }
    }

    return supplierMap
  }
}
