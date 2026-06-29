export const counties = [
  {
    id: 1,
    name: 'Busia',
    wards: [
      {
        id: 101,
        name: 'Bunyala',
        valueChains: ['Maize', 'Beans', 'Rice', 'Cotton'],
      },
      {
        id: 102,
        name: 'Nanguba',
        valueChains: ['Maize', 'Sugarcane', 'Rice'],
      },
      {
        id: 103,
        name: 'Teso North',
        valueChains: ['Maize', 'Millet', 'Sorghum', 'Beans'],
      },
      {
        id: 104,
        name: 'Teso South',
        valueChains: ['Maize', 'Beans', 'Groundnuts'],
      },
    ],
  },
  {
    id: 2,
    name: 'Kisumu',
    wards: [
      {
        id: 201,
        name: 'Kisumu East',
        valueChains: ['Rice', 'Fish', 'Vegetables'],
      },
      {
        id: 202,
        name: 'Kisumu West',
        valueChains: ['Rice', 'Vegetables', 'Maize'],
      },
      {
        id: 203,
        name: 'Kisumu Central',
        valueChains: ['Vegetables', 'Fish', 'Maize'],
      },
    ],
  },
  {
    id: 3,
    name: 'Siaya',
    wards: [
      {
        id: 301,
        name: 'Alego Usonga',
        valueChains: ['Maize', 'Fish', 'Sugarcane'],
      },
      {
        id: 302,
        name: 'Rarieda',
        valueChains: ['Fish', 'Rice', 'Vegetables'],
      },
      {
        id: 303,
        name: 'Ugenya',
        valueChains: ['Maize', 'Beans', 'Groundnuts'],
      },
    ],
  },
  {
    id: 4,
    name: 'Kakamega',
    wards: [
      {
        id: 401,
        name: 'Lugari',
        valueChains: ['Maize', 'Beans', 'Vegetables'],
      },
      {
        id: 402,
        name: 'Malava',
        valueChains: ['Maize', 'Sugarcane', 'Beans'],
      },
      {
        id: 403,
        name: 'Mumias',
        valueChains: ['Sugarcane', 'Maize', 'Dairy'],
      },
    ],
  },
  {
    id: 5,
    name: 'Trans Nzoia',
    wards: [
      {
        id: 501,
        name: 'Endebess',
        valueChains: ['Maize', 'Wheat', 'Beans'],
      },
      {
        id: 502,
        name: 'Kwanza',
        valueChains: ['Maize', 'Beans', 'Dairy'],
      },
      {
        id: 503,
        name: 'Saboti',
        valueChains: ['Maize', 'Wheat', 'Vegetables'],
      },
    ],
  },
];

// Get wards by county ID
export const getWardsByCountyId = (countyId) => {
  const county = counties.find(c => c.id === countyId);
  return county ? county.wards : [];
};

// Get value chains by ward ID
export const getValueChainsByWardId = (wardId) => {
  for (const county of counties) {
    const ward = county.wards.find(w => w.id === wardId);
    if (ward) return ward.valueChains;
  }
  return [];
};

// Get county by ID
export const getCountyById = (countyId) => {
  return counties.find(c => c.id === countyId);
};
