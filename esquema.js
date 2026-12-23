// Gerado a partir do esquema do fluxo (nós em % da imagem; fluxos = [origem, destino]).
// Tipos: britador | peneira | comando | juncao | pilha | ponto (invisivel).
const ESQUEMA = {
 "nos": [
  {
   "id": "01",
   "tipo": "britador",
   "rotulo": "C125",
   "x": 12.14,
   "y": 14.16
  },
  {
   "id": "02",
   "tipo": "britador",
   "rotulo": "Faço",
   "x": 15.16,
   "y": 6.19
  },
  {
   "id": "03",
   "tipo": "britador",
   "rotulo": "OC1300 / HP4",
   "x": 22.23,
   "y": 40.16
  },
  {
   "id": "04",
   "tipo": "britador",
   "rotulo": "HP400",
   "x": 37.41,
   "y": 26.89
  },
  {
   "id": "05",
   "tipo": "peneira",
   "rotulo": "OSM 9x36",
   "x": 25.56,
   "y": 56.69
  },
  {
   "id": "06",
   "tipo": "peneira",
   "rotulo": "OSM 9x24",
   "x": 44.68,
   "y": 38.62
  },
  {
   "id": "07",
   "tipo": "peneira",
   "rotulo": "METSO CBS",
   "x": 22.53,
   "y": 80.64
  },
  {
   "id": "08",
   "tipo": "peneira",
   "rotulo": "OSM 9x24",
   "x": 52.22,
   "y": 48.22
  },
  {
   "id": "09",
   "tipo": "britador",
   "rotulo": "REMCO 400",
   "x": 24.06,
   "y": 65.72
  },
  {
   "id": "10",
   "tipo": "peneira",
   "rotulo": "OSM 5x14",
   "x": 62.93,
   "y": 40.74
  },
  {
   "id": "11",
   "tipo": "britador",
   "rotulo": "REMCO 800",
   "x": 37.69,
   "y": 34.25
  },
  {
   "id": "12",
   "tipo": "peneira",
   "rotulo": "OSM 9x24",
   "x": 63.71,
   "y": 55.23
  },
  {
   "id": "13",
   "tipo": "peneira",
   "rotulo": "OSM 9x24",
   "x": 70.03,
   "y": 16.84
  },
  {
   "id": "14",
   "tipo": "peneira",
   "rotulo": "METSO TY HUMMER",
   "x": 79.36,
   "y": 30.54
  },
  {
   "id": "15",
   "tipo": "britador",
   "rotulo": "REMCO 500",
   "x": 61.44,
   "y": 66.85
  },
  {
   "id": "CB1",
   "tipo": "comando",
   "rotulo": "CB1",
   "x": 12.12,
   "y": 40.12
  },
  {
   "id": "CB2",
   "tipo": "comando",
   "rotulo": "CB2",
   "x": 42.47,
   "y": 27.32
  },
  {
   "id": "CBA",
   "tipo": "comando",
   "rotulo": "CBA",
   "x": 59.05,
   "y": 63.1
  },
  {
   "id": "P1",
   "tipo": "pilha",
   "x": 69.53,
   "y": 6.86,
   "placa": 10
  },
  {
   "id": "P3",
   "tipo": "pilha",
   "x": 76.12,
   "y": 10.95,
   "placa": 11
  },
  {
   "id": "P4",
   "tipo": "juncao",
   "x": 50.46,
   "y": 18.4,
   "placa": 7
  },
  {
   "id": "J1",
   "nome": "Pulmão",
   "material": "Rachão",
   "tipo": "juncao",
   "x": 24.24,
   "y": 19.29,
   "placa": 1
  },
  {
   "id": "P7",
   "nome": "Desligado",
   "tipo": "pilha",
   "x": 52.56,
   "y": 27.43,
   "placa": 8
  },
  {
   "id": "P8",
   "tipo": "pilha",
   "x": 85.96,
   "y": 27.9,
   "placa": 18
  },
  {
   "id": "P9",
   "tipo": "pilha",
   "x": 83.6,
   "y": 36.4,
   "placa": 17
  },
  {
   "id": "P10",
   "tipo": "pilha",
   "x": 55.25,
   "y": 37.28,
   "placa": 14
  },
  {
   "id": "J2",
   "tipo": "juncao",
   "x": 36.97,
   "y": 44.17,
   "placa": 13
  },
  {
   "id": "P12",
   "tipo": "pilha",
   "x": 69.59,
   "y": 45.47,
   "placa": 16
  },
  {
   "id": "P14",
   "tipo": "pilha",
   "x": 43.7,
   "y": 60.31,
   "placa": 15
  },
  {
   "id": "P15",
   "tipo": "pilha",
   "x": 71.85,
   "y": 64.63,
   "placa": 20
  },
  {
   "id": "P16",
   "tipo": "pilha",
   "x": 33.2,
   "y": 65.54,
   "placa": 2
  },
  {
   "id": "J3",
   "tipo": "juncao",
   "x": 53.78,
   "y": 65.49,
   "placa": 22
  },
  {
   "id": "P18",
   "tipo": "pilha",
   "x": 67.17,
   "y": 69.29,
   "placa": 21
  },
  {
   "id": "J4",
   "tipo": "juncao",
   "x": 30.84,
   "y": 72.94,
   "placa": 3
  },
  {
   "id": "P20",
   "tipo": "pilha",
   "x": 12.39,
   "y": 74.89,
   "placa": 4
  },
  {
   "id": "P21",
   "tipo": "pilha",
   "x": 13.11,
   "y": 89.95,
   "placa": 5
  },
  {
   "id": "P22",
   "tipo": "pilha",
   "x": 23.97,
   "y": 94.58,
   "placa": 6
  },
  {
   "id": "S2",
   "tipo": "pilha",
   "x": 64.35,
   "y": 33.15,
   "placa": 23
  }
 ],
 "fluxos": [
  [
   "02",
   "J1"
  ],
  [
   "01",
   "J1"
  ],
  [
   "J1",
   "04"
  ],
  [
   "J1",
   "03"
  ],
  [
   "03",
   "05"
  ],
  [
   "05",
   "03"
  ],
  [
   "04",
   "06"
  ],
  [
   "J2",
   "11"
  ],
  [
   "06",
   "J2"
  ],
  [
   "11",
   "08",
   [
    [
     43.3,
     40.7
    ]
   ]
  ],
  [
   "08",
   "J2"
  ],
  [
   "J2",
   "J3",
   null,
   0.8
  ],
  [
   "06",
   "P4"
  ],
  [
   "P4",
   "04"
  ],
  [
   "06",
   "P7"
  ],
  [
   "06",
   "13"
  ],
  [
   "08",
   "P14"
  ],
  [
   "08",
   "P10"
  ],
  [
   "10",
   "14"
  ],
  [
   "10",
   "P12"
  ],
  [
   "12",
   "10"
  ],
  [
   "14",
   "P8"
  ],
  [
   "14",
   "P9"
  ],
  [
   "13",
   "P1"
  ],
  [
   "13",
   "P3"
  ],
  [
   "12",
   "P15"
  ],
  [
   "12",
   "P18"
  ],
  [
   "12",
   "J3"
  ],
  [
   "J3",
   "15"
  ],
  [
   "15",
   "12"
  ],
  [
   "05",
   "P16"
  ],
  [
   "05",
   "J4"
  ],
  [
   "J4",
   "09"
  ],
  [
   "07",
   "J4"
  ],
  [
   "09",
   "07"
  ],
  [
   "07",
   "P20"
  ],
  [
   "07",
   "P21"
  ],
  [
   "07",
   "P22"
  ],
  [
   "05",
   "J2"
  ],
  [
   "08",
   "S2"
  ]
 ]
};

// Posicoes das pilhas na foto aerea (% da imagem; chave = numero da pilha). A pilha 13 tem dois pontos de descarga.
const PILHAS_FOTO = {
 "1": [
  [
   23.91,
   18.25
  ]
 ],
 "2": [
  [
   33.66,
   64.99
  ]
 ],
 "3": [
  [
   31.62,
   73.09
  ]
 ],
 "4": [
  [
   11.54,
   75.02
  ]
 ],
 "5": [
  [
   12.3,
   90.33
  ]
 ],
 "6": [
  [
   24.53,
   95.71
  ]
 ],
 "7": [
  [
   50.54,
   19.04
  ]
 ],
 "8": [
  [
   52.84,
   26.91
  ]
 ],
 "10": [
  [
   69.37,
   6.29
  ]
 ],
 "11": [
  [
   76.45,
   10.2
  ]
 ],
 "14": [
  [
   55.58,
   35.61
  ]
 ],
 "15": [
  [
   42.95,
   60.71
  ]
 ],
 "16": [
  [
   70.2,
   45.48
  ]
 ],
 "17": [
  [
   83.87,
   36.78
  ]
 ],
 "18": [
  [
   86.13,
   27.77
  ]
 ],
 "20": [
  [
   72.33,
   64.83
  ]
 ],
 "21": [
  [
   67.66,
   69.81
  ]
 ],
 "22": [
  [
   53.86,
   66.28
  ]
 ],
 "23": [
  [
   65.71,
   31.53
  ]
 ],
 "13": [
  [
   35.99,
   40.65
  ],
  [
   37.1,
   44.27
  ]
 ]
};

// Posicao do rotulo de TC na foto aerea, por numero interno da pilha e comando ("*" = qualquer).
// O texto do rotulo (TC n) vem da aba Correias; sem TC na planilha, nao aparece.
const TC_FOTO = {
  "4": {"*": [16.4, 77.74]},
  "5": {"*": [17.31, 86.69]},
  "6": {"*": [23.67, 89.03]},
  "7": {"*": [43.73, 21.16]},
  "10": {"*": [68.81, 12.1]},
  "11": {"*": [74.28, 12.82]},
  "13": {"CB1": [30.51, 50.4], "CB2": [44.05, 46.13]},
  "14": {"*": [53.98, 41.45]},
  "15": {"*": [48.73, 53.87]},
  "16": {"*": [66.3, 43.99]},
  "17": {"*": [80.78, 34.19]},
  "18": {"*": [83.12, 28.71]},
  "20": {"*": [68.58, 61.49]},
  "21": {"*": [65.87, 65.12]},
};

// Rotulos de TC fixos na foto (correias fora da aba Correias): [texto, x%, y%].
const TC_FIXAS = [
  ["TC 12", 46.02, 42.78],
  ["TC 2 Faço", 18.97, 11.04],
  ["TC 2 C125", 17.78, 15.7],
  ["CB2 TC 1", 29.44, 21.84],
  ["CB1 TC 1", 22.06, 28.44],
  ["TC 2", 19.76, 43.12],
  ["TC 3", 20.32, 48.46],
  ["TC 4", 24.92, 46.3],
  ["TC 8", 28.97, 67.35],
  ["TC 9", 26.51, 70.76],
  ["TC 10", 22.62, 73.95],
  ["TC 14", 26.59, 78.73],
  ["TC 6", 46.75, 30.15],
  ["TC 2", 40.63, 32.42],
  ["TC 7", 50.56, 28.67],
  ["TC 14", 51.67, 31.97],
  ["TC 16", 61.67, 23.09],
  ["TC 3", 39.6, 39.02],
  ["TC 11", 67.54, 36.63],
  ["TC 12", 74.92, 31.97],
  ["TC 9", 63.25, 47.33],
  ["TC 5", 56.67, 63.03],
  ["TC 4", 62.78, 63.48],
  ["TC 3", 56.11, 68.71],
  ["TC 1 CBA", 41.51, 51.08],
  ["TC 2 CBA", 49.76, 61.77],
];

// Posicao do nome do material na foto aerea (centro do rotulo), por numero interno da pilha.
const MAT_FOTO = {
  "1": [23.91, 20.15],
  "2": [33.66, 66.89],
  "3": [31.62, 74.99],
  "4": [11.54, 76.92],
  "5": [12.3, 92.23],
  "6": [24.53, 97.61],
  "7": [50.54, 20.94],
  "8": [56.3, 26.91],
  "10": [69.37, 8.19],
  "11": [76.45, 8.3],
  "13": [35.99, 42.55],
  "14": [55.58, 37.51],
  "15": [42.95, 62.61],
  "16": [70.2, 47.38],
  "17": [83.87, 38.68],
  "18": [86.13, 29.67],
  "20": [72.33, 66.73],
  "21": [67.66, 71.71],
  "22": [51.4, 68.0],
  "23": [65.71, 33.43],
};

// Legenda do material no esquema, por numero interno da pilha: [dx, dy, alinhamento] em
// unidades do desenho (3507 x 2480) a partir do centro da pilha. Sem entrada: abaixo.
const ESQ_MAT = {
  "1": [-45, 108, "end"],
  "6": [92, 14, "start"],
  "7": [92, 14, "start"],
  "10": [-92, 14, "end"],
  "14": [92, 14, "start"],
};
