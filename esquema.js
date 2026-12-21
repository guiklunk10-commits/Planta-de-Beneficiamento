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
   "x": 59.53,
   "y": 60.27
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
   "tipo": "juncao",
   "x": 24.24,
   "y": 19.29,
   "placa": 1
  },
  {
   "id": "P7",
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
   "id": "P13",
   "tipo": "pilha",
   "x": 59.45,
   "y": 55.35,
   "placa": 19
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
   "id": "S1",
   "tipo": "ponto",
   "x": 63.88,
   "y": 37.98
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
   "J3"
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
   "06",
   "08"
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
   "08",
   "10"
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
   "10",
   "12"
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
   "P13"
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
   "S1",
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
 "19": [
  [
   58.43,
   55.81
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
   75.82,
   27.06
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
