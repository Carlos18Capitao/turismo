import { BaseSeeder } from '@adonisjs/lucid/seeders'
import Trip from '#models/trip'
import { DateTime } from 'luxon'

export default class AngolaTripsSeeder extends BaseSeeder {
  async run(): Promise<void> {
    await this.createTrips('', 'Administrador')
  }

  async createTrips(adminId: string, adminName: string): Promise<void> {
    if (!adminId) return

    const tripsData = [
      {
        name: 'Aventura pelo Sul de Angola',
        description: 'Uma viagem de 7 dias pelo sul de Angola, explorando a Serra da Leba, Fenda da Tundavala, Deserto do Namibe e as praias remotas de Tombwa.',
        visibility: 'public',
        status: 'confirmed',
        startDate: '2025-07-14',
        endDate: '2025-07-20',
        totalBudget: 2500,
        estimatedCost: 2200,
        currency: 'EUR',
        travelers: 2,
        tags: ['aventura', 'natureza', 'sul-angola', 'namibe', 'lubango'],
        route: {
          origin: { lat: -8.8383, lng: 13.2344, name: 'Luanda', address: 'Aeroporto Internacional 4 de Fevereiro' },
          destination: { lat: -16.6667, lng: 11.8333, name: 'Tombwa', address: 'Tombwa, Namibe, Angola' },
          waypoints: [
            { lat: -14.9167, lng: 13.5, name: 'Lubango', address: 'Lubango, Huíla' },
            { lat: -15.1833, lng: 12.15, name: 'Namibe', address: 'Namibe, Angola' },
          ],
          totalDistance: 1850,
          estimatedDuration: 7200,
        },
        itinerary: [
          { id: '1', day: 1, order: 1, type: 'destination', title: 'Chegada a Lubango', startDate: '2025-07-14T14:00', endDate: '2025-07-14T20:00', description: 'Voo de Luanda para Lubango. Check-in no Hotel Turismo. Jantar de boas-vindas com pratos típicos da Huíla.', location: { lat: -14.9167, lng: 13.5, name: 'Lubango, Huíla' }, isBooked: true, cost: 350 },
          { id: '2', day: 2, order: 1, type: 'activity', title: 'Serra da Leba e Fenda da Tundavala', startDate: '2025-07-15T09:00', endDate: '2025-07-15T17:00', description: 'Manhã na Serra da Leba com vistas panorâmicas. Tarde na Fenda da Tundavala.', location: { lat: -14.95, lng: 13.5, name: 'Tundavala, Lubango' }, isBooked: false, cost: 130 },
          { id: '3', day: 3, order: 1, type: 'destination', title: 'Viagem para Namibe', startDate: '2025-07-16T09:00', endDate: '2025-07-16T18:00', description: 'Viagem de carro pela Serra da Leba descendo até Namibe. Paragens para fotografia.', location: { lat: -15.1833, lng: 12.15, name: 'Namibe' }, isBooked: false, cost: 80 },
          { id: '4', day: 4, order: 1, type: 'activity', title: 'Praias do Namibe', startDate: '2025-07-17T09:00', endDate: '2025-07-17T18:00', description: 'Exploração de Ponta Albina e Pedras Coloradas.', location: { lat: -15.1833, lng: 12.15, name: 'Namibe, Angola' }, isBooked: false, cost: 60 },
          { id: '5', day: 5, order: 1, type: 'activity', title: 'Deserto do Namibe', startDate: '2025-07-18T07:00', endDate: '2025-07-18T17:00', description: 'Excursão ao deserto com dunas, plantas milenares Welwitschia e observação de aves.', location: { lat: -15.5, lng: 12.5, name: 'Deserto do Namibe' }, isBooked: false, cost: 95 },
          { id: '6', day: 6, order: 1, type: 'destination', title: 'Tombwa', startDate: '2025-07-19T09:00', endDate: '2025-07-19T18:00', description: 'Visita a Tombwa com praias remotas de areia branca e pescadores locais.', location: { lat: -16.6667, lng: 11.8333, name: 'Tombwa' }, isBooked: false, cost: 120 },
          { id: '7', day: 7, order: 1, type: 'destination', title: 'Regresso a Luanda', startDate: '2025-07-20T09:00', endDate: '2025-07-20T20:00', description: 'Voo Namibe → Luanda. Fim da aventura pelo sul de Angola.', location: { lat: -8.8383, lng: 13.2344, name: 'Luanda' }, isBooked: true, cost: 180 },
        ],
      },
      {
        name: 'Descoberta de Luanda',
        description: 'Um city tour de 3 dias pela capital angolana: história, cultura, gastronomia e as melhores vistas da baía de Luanda.',
        visibility: 'public',
        status: 'planning',
        startDate: '2025-10-10',
        endDate: '2025-10-12',
        totalBudget: 600,
        estimatedCost: 480,
        currency: 'EUR',
        travelers: 1,
        tags: ['luanda', 'cultura', 'gastronomia', 'história', 'city-tour'],
        route: {
          origin: { lat: -8.8383, lng: 13.2344, name: 'Luanda' },
          destination: { lat: -8.7833, lng: 13.2333, name: 'Ilha de Luanda' },
          waypoints: [
            { lat: -8.82, lng: 13.23, name: 'Cidade Alta, Luanda' },
          ],
          totalDistance: 45,
          estimatedDuration: 4320,
        },
        itinerary: [
          { id: '1', day: 1, order: 1, type: 'destination', title: 'Cidade Alta e Museus', startDate: '2025-10-10T09:00', endDate: '2025-10-10T17:00', description: 'Visita à Fortaleza de São Miguel, Museu Nacional de Antropologia, Igreja de Nossa Senhora da Nazaré e Palácio dos Congressos.', location: { lat: -8.82, lng: 13.23, name: 'Cidade Alta, Luanda' }, isBooked: false, cost: 50 },
          { id: '2', day: 1, order: 2, type: 'note', title: 'Jantar Angolano', startDate: '2025-10-10T19:00', endDate: '2025-10-10T21:00', description: 'Jantar no restaurante Cais do Tuga com frango grelhado angolano e muamba de galinha.', isBooked: false, cost: 35 },
          { id: '3', day: 2, order: 1, type: 'activity', title: 'Passeio de Barco — Ilha de Luanda', startDate: '2025-10-11T10:00', endDate: '2025-10-11T14:00', description: 'Passeio de barco pela baía de Luanda com almoço de mariscos na Ilha.', location: { lat: -8.7833, lng: 13.2333, name: 'Ilha de Luanda' }, isBooked: true, cost: 45 },
          { id: '4', day: 2, order: 2, type: 'destination', title: 'Marginal e Artesanato', startDate: '2025-10-11T15:00', endDate: '2025-10-11T18:00', description: 'Passeio pela Marginal de Luanda e visita ao Mercado de Artesanato.', location: { lat: -8.82, lng: 13.23, name: 'Marginal de Luanda' }, isBooked: false, cost: 20 },
          { id: '5', day: 3, order: 1, type: 'activity', title: 'Museu Nacional de Antropologia', startDate: '2025-10-12T09:00', endDate: '2025-10-12T12:00', description: 'Visita aprofundada ao Museu Nacional de Antropologia com guia especializado.', location: { lat: -8.8167, lng: 13.2333, name: 'Luanda' }, isBooked: true, cost: 25 },
        ],
      },
      {
        name: 'Safari e Cascatas — Angola Selvagem',
        description: '5 dias de imersão na natureza angolana: safari no Quiçama, cataratas de Kalandula e as místicas Pedras Negras de Pungo Andongo.',
        visibility: 'shared',
        status: 'in_progress',
        startDate: '2025-06-10',
        endDate: '2025-06-14',
        totalBudget: 1200,
        estimatedCost: 1050,
        currency: 'EUR',
        travelers: 4,
        tags: ['safari', 'natureza', 'quiçama', 'kalandula', 'selvagem'],
        route: {
          origin: { lat: -8.8383, lng: 13.2344, name: 'Luanda' },
          destination: { lat: -9.0833, lng: 16.0167, name: 'Kalandula, Malanje' },
          waypoints: [
            { lat: -9.2833, lng: 13.75, name: 'Quiçama' },
            { lat: -9.7, lng: 15.6, name: 'Pungo Andongo, Malanje' },
          ],
          totalDistance: 1200,
          estimatedDuration: 7200,
        },
        itinerary: [
          { id: '1', day: 1, order: 1, type: 'destination', title: 'Chegada ao Quiçama', startDate: '2025-06-10T06:00', endDate: '2025-06-10T18:00', description: 'Partida de Luanda e chegada ao Parque Nacional do Quiçama. Safari de reconhecimento ao final da tarde.', location: { lat: -9.2833, lng: 13.75, name: 'Quiçama' }, isBooked: true, cost: 360 },
          { id: '2', day: 2, order: 1, type: 'activity', title: 'Safari no Quiçama', startDate: '2025-06-11T05:30', endDate: '2025-06-11T18:00', description: 'Safari ao amanhecer para avistamento de elefantes, hipopótamos e avifauna. Tarde livre no lodge.', location: { lat: -9.2833, lng: 13.75, name: 'Parque do Quiçama' }, isBooked: true, cost: 0 },
          { id: '3', day: 3, order: 1, type: 'destination', title: 'Quiçama → Malanje', startDate: '2025-06-12T08:00', endDate: '2025-06-12T18:00', description: 'Viagem até Malanje com paragens de interesse. Check-in no hotel local.', location: { lat: -9.5333, lng: 16.35, name: 'Malanje' }, isBooked: false, cost: 80 },
          { id: '4', day: 4, order: 1, type: 'activity', title: 'Cataratas de Kalandula', startDate: '2025-06-13T07:00', endDate: '2025-06-13T13:00', description: 'Visita às impressionantes cataratas de Kalandula, a maior queda de água de Angola.', location: { lat: -9.0833, lng: 16.0167, name: 'Kalandula, Malanje' }, isBooked: true, cost: 340 },
          { id: '5', day: 4, order: 2, type: 'activity', title: 'Pedras Negras de Pungo Andongo', startDate: '2025-06-13T14:00', endDate: '2025-06-13T18:00', description: 'Exploração das formações rochosas de basalto e sítio histórico Mbundo.', location: { lat: -9.7, lng: 15.6, name: 'Pungo Andongo, Malanje' }, isBooked: false, cost: 300 },
          { id: '6', day: 5, order: 1, type: 'destination', title: 'Regresso a Luanda', startDate: '2025-06-14T07:00', endDate: '2025-06-14T18:00', description: 'Regresso a Luanda com paragens fotográficas no caminho.', location: { lat: -8.8383, lng: 13.2344, name: 'Luanda' }, isBooked: false, cost: 0 },
        ],
      },
      {
        name: 'Angola Cultural — Luanda a Huambo',
        description: 'Viagem cultural de 10 dias cobrindo as principais cidades e regiões de Angola, com foco no património histórico, arte e gastronomia local.',
        visibility: 'private',
        status: 'draft',
        startDate: '2025-11-15',
        endDate: '2025-11-24',
        totalBudget: 3000,
        estimatedCost: 2400,
        currency: 'EUR',
        travelers: 2,
        tags: ['cultura', 'história', 'gastronomia', 'luanda', 'benguela', 'huambo'],
        route: {
          origin: { lat: -8.8383, lng: 13.2344, name: 'Luanda' },
          destination: { lat: -12.7756, lng: 15.7386, name: 'Huambo' },
          waypoints: [
            { lat: -12.578, lng: 13.407, name: 'Benguela' },
            { lat: -12.367, lng: 13.551, name: 'Lobito' },
            { lat: -14.9167, lng: 13.5, name: 'Lubango' },
          ],
          totalDistance: 2200,
          estimatedDuration: 14400,
        },
        itinerary: [
          { id: '1', day: 1, order: 1, type: 'destination', title: 'Chegada a Luanda', startDate: '2025-11-15T14:00', endDate: '2025-11-15T22:00', description: 'Chegada ao aeroporto de Luanda. Transfer e check-in no hotel.', location: { lat: -8.8383, lng: 13.2344, name: 'Luanda' }, isBooked: false, cost: 300 },
          { id: '2', day: 2, order: 1, type: 'activity', title: 'Luanda City Tour', startDate: '2025-11-16T09:00', endDate: '2025-11-16T18:00', description: 'Tour pelos pontos históricos de Luanda.', location: { lat: -8.82, lng: 13.23, name: 'Luanda' }, isBooked: false, cost: 80 },
          { id: '3', day: 3, order: 1, type: 'destination', title: 'Luanda → Benguela', startDate: '2025-11-17T09:00', endDate: '2025-11-17T18:00', description: 'Viagem de carro pela costa. Chegada a Benguela ao fim da tarde.', location: { lat: -12.578, lng: 13.407, name: 'Benguela' }, isBooked: false, cost: 120 },
          { id: '4', day: 5, order: 1, type: 'destination', title: 'Benguela → Lubango', startDate: '2025-11-19T09:00', endDate: '2025-11-19T18:00', description: 'Viagem para Lubango com paragem na Serra da Leba.', location: { lat: -14.9167, lng: 13.5, name: 'Lubango' }, isBooked: false, cost: 150 },
          { id: '5', day: 7, order: 1, type: 'destination', title: 'Lubango → Huambo', startDate: '2025-11-21T09:00', endDate: '2025-11-21T18:00', description: 'Voo ou viagem de carro para Huambo.', location: { lat: -12.7756, lng: 15.7386, name: 'Huambo' }, isBooked: false, cost: 160 },
          { id: '6', day: 10, order: 1, type: 'destination', title: 'Partida de Huambo', startDate: '2025-11-24T09:00', endDate: '2025-11-24T20:00', description: 'Transfer para o aeroporto e voo de regresso.', location: { lat: -12.7756, lng: 15.7386, name: 'Huambo' }, isBooked: false, cost: 160 },
        ],
      },
      {
        name: 'Litoral Angolano — Luanda a Lobito',
        description: 'Uma viagem costeira de 4 dias pelo litoral angolano, de Luanda a Lobito, com praias, pesca artesanal e o charme da costa atlântica de África.',
        visibility: 'public',
        status: 'planning',
        startDate: '2025-09-20',
        endDate: '2025-09-23',
        totalBudget: 800,
        estimatedCost: 650,
        currency: 'EUR',
        travelers: 2,
        tags: ['litoral', 'praias', 'benguela', 'lobito', 'costa-atlântica'],
        route: {
          origin: { lat: -8.8383, lng: 13.2344, name: 'Luanda' },
          destination: { lat: -12.367, lng: 13.551, name: 'Lobito, Benguela' },
          waypoints: [
            { lat: -8.8, lng: 13.2167, name: 'Praia do Bispo, Luanda' },
            { lat: -12.578, lng: 13.407, name: 'Benguela' },
          ],
          totalDistance: 680,
          estimatedDuration: 5760,
        },
        itinerary: [
          { id: '1', day: 1, order: 1, type: 'activity', title: 'Praia do Bispo — Luanda', startDate: '2025-09-20T09:00', endDate: '2025-09-20T14:00', description: 'Manhã de praia na Praia do Bispo com acesso a espreguiçadeiras e serviços de apoio.', location: { lat: -8.8, lng: 13.2167, name: 'Praia do Bispo, Luanda' }, isBooked: true, cost: 60 },
          { id: '2', day: 1, order: 2, type: 'activity', title: 'Passeio de Barco — Ilha de Luanda', startDate: '2025-09-20T15:00', endDate: '2025-09-20T19:00', description: 'Passeio de barco pela baía de Luanda ao entardecer.', location: { lat: -8.7833, lng: 13.2333, name: 'Ilha de Luanda' }, isBooked: false, cost: 90 },
          { id: '3', day: 2, order: 1, type: 'destination', title: 'Luanda → Benguela', startDate: '2025-09-21T08:00', endDate: '2025-09-21T16:00', description: 'Viagem pela Estrada Nacional 100 com paragens nas praias entre Luanda e Benguela.', location: { lat: -12.578, lng: 13.407, name: 'Benguela' }, isBooked: false, cost: 120 },
          { id: '4', day: 3, order: 1, type: 'destination', title: 'Benguela — Centro Histórico', startDate: '2025-09-22T09:00', endDate: '2025-09-22T18:00', description: 'Visita ao centro histórico de Benguela, mercados locais e praias urbanas.', location: { lat: -12.578, lng: 13.407, name: 'Benguela' }, isBooked: false, cost: 40 },
          { id: '5', day: 4, order: 1, type: 'destination', title: 'Lobito — Baía e Restinga', startDate: '2025-09-23T09:00', endDate: '2025-09-23T18:00', description: 'Visita à Restinga de Lobito e à famosa baía. Jantar de mariscos no porto.', location: { lat: -12.367, lng: 13.551, name: 'Lobito' }, isBooked: false, cost: 80 },
        ],
      },
    ]

    for (const data of tripsData) {
      const existing = await Trip.query()
        .where('name', data.name)
        .where('created_by', adminId)
        .first()

      if (existing) continue

      await Trip.create({
        name: data.name,
        description: data.description,
        visibility: data.visibility as 'private' | 'public' | 'shared',
        status: data.status as 'draft' | 'planning' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled',
        createdBy: adminId,
        createdByName: adminName,
        route: data.route as any,
        itinerary: data.itinerary as any,
        startDate: DateTime.fromISO(data.startDate),
        endDate: DateTime.fromISO(data.endDate),
        totalBudget: data.totalBudget,
        estimatedCost: data.estimatedCost,
        currency: data.currency,
        travelers: data.travelers,
        tags: data.tags,
        coverImage: null,
        sharedWithUserIds: [],
        sharedWithSummary: null,
      })
    }
  }
}
