export const buisiaMarkets = [
  {
    id: 1,
    name: 'Busia Border Market',
    location: 'Bunyala Ward',
    region: 'Busia County',
    distance: 'Central',
    operatingDays: 'Daily',
    commodities: [
      {
        name: 'Maize',
        currentPrice: 3500,
        priceUnit: 'per 90kg bag',
        predictedPrice: 3650,
        priceChange: '+4.3%',
        trend: 'up',
      },
      {
        name: 'Beans',
        currentPrice: 8500,
        priceUnit: 'per 50kg bag',
        predictedPrice: 8200,
        priceChange: '-3.5%',
        trend: 'down',
      },
      {
        name: 'Rice',
        currentPrice: 6500,
        priceUnit: 'per 50kg bag',
        predictedPrice: 6750,
        priceChange: '+3.8%',
        trend: 'up',
      },
    ],
  },
  {
    id: 2,
    name: 'Nanguba Market',
    location: 'Nanguba Ward',
    region: 'Busia County',
    distance: '15 km',
    operatingDays: 'Tue, Thu, Sat',
    commodities: [
      {
        name: 'Sugarcane',
        currentPrice: 2500,
        priceUnit: 'per tonne',
        predictedPrice: 2600,
        priceChange: '+4.0%',
        trend: 'up',
      },
      {
        name: 'Maize',
        currentPrice: 3450,
        priceUnit: 'per 90kg bag',
        predictedPrice: 3550,
        priceChange: '+2.9%',
        trend: 'up',
      },
    ],
  },
  {
    id: 3,
    name: 'Teso North Market',
    location: 'Teso North Ward',
    region: 'Busia County',
    distance: '25 km',
    operatingDays: 'Mon, Wed, Fri',
    commodities: [
      {
        name: 'Millet',
        currentPrice: 4200,
        priceUnit: 'per 50kg bag',
        predictedPrice: 4400,
        priceChange: '+4.8%',
        trend: 'up',
      },
      {
        name: 'Sorghum',
        currentPrice: 4000,
        priceUnit: 'per 50kg bag',
        predictedPrice: 3900,
        priceChange: '-2.5%',
        trend: 'down',
      },
      {
        name: 'Groundnuts',
        currentPrice: 7500,
        priceUnit: 'per 50kg bag',
        predictedPrice: 7200,
        priceChange: '-4.0%',
        trend: 'down',
      },
    ],
  },
  {
    id: 4,
    name: 'Teso South Market',
    location: 'Teso South Ward',
    region: 'Busia County',
    distance: '20 km',
    operatingDays: 'Tue, Thu, Sat',
    commodities: [
      {
        name: 'Beans',
        currentPrice: 9000,
        priceUnit: 'per 50kg bag',
        predictedPrice: 8600,
        priceChange: '-4.4%',
        trend: 'down',
      },
      {
        name: 'Groundnuts',
        currentPrice: 7200,
        priceUnit: 'per 50kg bag',
        predictedPrice: 7500,
        priceChange: '+4.2%',
        trend: 'up',
      },
    ],
  },
];

export const weatherData = {
  county: 'Busia',
  current: {
    temperature: 28,
    humidity: 72,
    condition: 'Partly Cloudy',
    windSpeed: 12,
    rainfall: 0,
  },
  forecast: [
    {
      day: 'Today',
      high: 30,
      low: 22,
      condition: 'Partly Cloudy',
      rainChance: 20,
      rainfall: 0,
    },
    {
      day: 'Tomorrow',
      high: 29,
      low: 21,
      condition: 'Rainy',
      rainChance: 75,
      rainfall: 15,
    },
    {
      day: 'Day After',
      high: 26,
      low: 19,
      condition: 'Cloudy',
      rainChance: 45,
      rainfall: 5,
    },
    {
      day: 'Next 4 Days',
      high: 28,
      low: 20,
      condition: 'Fair',
      rainChance: 25,
      rainfall: 2,
    },
  ],
  aiInsights: [
    {
      title: 'Optimal Planting Window',
      description: 'Rainfall expected in next 2 days. Ideal for planting short-cycle crops.',
      priority: 'high',
    },
    {
      title: 'Disease Alert',
      description: 'High humidity (72%) creates favorable conditions for fungal diseases. Monitor crops.',
      priority: 'medium',
    },
    {
      title: 'Water Management',
      description: 'Light rainfall (15mm) expected. Ensure adequate irrigation supplement.',
      priority: 'medium',
    },
  ],
};

export const getMarketById = (id) => {
  return buisiaMarkets.find(m => m.id === id);
};

export const getCommodityPrices = (commodityName) => {
  const prices = [];
  buisiaMarkets.forEach(market => {
    const commodity = market.commodities.find(c => c.name === commodityName);
    if (commodity) {
      prices.push({ market: market.name, ...commodity });
    }
  });
  return prices;
};
