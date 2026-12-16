/* Mirror of equipment.json for offline (file://) use. */
window.ADYASA_EQUIPMENT = {
 "version": "1.1",
 "note": "Stable IDs carry area + function because some printed tags repeat (ST-101 warehouse/trimmer; TT-108 feedwater/dirty emulsion; HE-105 ECL air heater/Q&P gas cooler). Version 1.1 adds every remaining item of the latest PFD legend (REP Tabel 4.4). model_node is filled when the 3D model is exported.",
 "areas": [
  {
   "id": "hrc",
   "name": "Coil receiving & HRC store",
   "stage": "hrc"
  },
  {
   "id": "cpl",
   "name": "Pickling (CPL)",
   "stage": "cpl"
  },
  {
   "id": "ctcm",
   "name": "Cold rolling (CTCM)",
   "stage": "ctcm"
  },
  {
   "id": "ecl",
   "name": "Cleaning (ECL)",
   "stage": "ecl"
  },
  {
   "id": "qp",
   "name": "Heat treatment (Q&P)",
   "stage": "qp"
  },
  {
   "id": "fin",
   "name": "Finishing",
   "stage": "fin"
  },
  {
   "id": "dispatch",
   "name": "Product store & dispatch",
   "stage": "qp980"
  },
  {
   "id": "utilities",
   "name": "Utilities (boilers, cooling towers, gases, air)",
   "stage": null
  }
 ],
 "equipment": [
  {
   "id": "hrc.warehouse",
   "tag": "ST-101",
   "name": "HRC warehouse",
   "area": "hrc",
   "function": "Stores incoming hot-rolled coils.",
   "model_node": null,
   "pfd": "PFD p.1 legend"
  },
  {
   "id": "hrc.crane",
   "tag": "CR-101",
   "name": "HRC receiving crane",
   "area": "hrc",
   "function": "Lifts coils from storage to the line conveyor.",
   "model_node": null,
   "pfd": "PFD p.1 legend"
  },
  {
   "id": "hrc.conveyor",
   "tag": "CV-101",
   "name": "Coil conveyor (CV-101 to CV-135: 35 transfer conveyors, roller tables and coil saddles)",
   "area": "hrc",
   "function": "Moves the coil to the CPL uncoiler.",
   "model_node": null,
   "pfd": "PFD p.1 legend"
  },
  {
   "id": "cpl.uncoiler",
   "tag": "U-101",
   "name": "Uncoiler",
   "area": "cpl",
   "function": "Pays off the HRC strip.",
   "model_node": null,
   "pfd": "PFD p.1 legend"
  },
  {
   "id": "cpl.scale-breaker",
   "tag": "SB-101",
   "name": "Scale breaker",
   "area": "cpl",
   "function": "Cracks scale by bending; loose scale drops to bin B-101.",
   "model_node": null,
   "pfd": "PFD p.1 legend"
  },
  {
   "id": "cpl.pickling-tank",
   "tag": "T-101",
   "name": "Pickling tank",
   "area": "cpl",
   "function": "18% HCl bath at 75 °C dissolves remaining oxide.",
   "model_node": null,
   "pfd": "PFD p.1 legend"
  },
  {
   "id": "cpl.acid-heater",
   "tag": "HE-101",
   "name": "Pickling heat exchanger",
   "area": "cpl",
   "function": "Steam-heats circulating acid.",
   "model_node": null,
   "pfd": "PFD p.1 legend"
  },
  {
   "id": "cpl.scrubber",
   "tag": "SC-101",
   "name": "Pickling scrubber",
   "area": "cpl",
   "function": "Captures HCl from the hood exhaust before stack ES-101.",
   "model_node": null,
   "pfd": "PFD p.1 legend"
  },
  {
   "id": "cpl.rinse",
   "tag": "T-102",
   "name": "Rinse tank",
   "area": "cpl",
   "function": "Rinses acid and iron salts from the strip.",
   "model_node": null,
   "pfd": "PFD p.1 legend"
  },
  {
   "id": "cpl.dryer",
   "tag": "D-101",
   "name": "Strip dryer",
   "area": "cpl",
   "function": "Hot-air drying; air heated by HE-102.",
   "model_node": null,
   "pfd": "PFD p.1 legend"
  },
  {
   "id": "cpl.side-trimmer",
   "tag": "ST-101",
   "name": "Side trimmer",
   "area": "cpl",
   "function": "Trims edges to width; scrap to bin B-102. Shares tag ST-101 with the warehouse.",
   "model_node": null,
   "pfd": "PFD p.1 legend"
  },
  {
   "id": "cpl.recoiler",
   "tag": "R-101",
   "name": "Recoiler",
   "area": "cpl",
   "function": "Recoils pickled strip for the mill.",
   "model_node": null,
   "pfd": "PFD p.1 legend"
  },
  {
   "id": "cpl.b-101-bin-dry-scale",
   "tag": "B-101",
   "name": "Bin Dry Scale",
   "area": "cpl",
   "function": "Listed in the PFD legend (REP Tabel 4.4). Specification in REP Bab VIII.",
   "model_node": null,
   "pfd": "PFD legend · REP Tabel 4.4 No. 5"
  },
  {
   "id": "cpl.tt-101-hcl-storage-tank",
   "tag": "TT-101",
   "name": "HCl storage tank",
   "area": "cpl",
   "function": "Listed in the PFD legend (REP Tabel 4.4). Specification in REP Bab VIII.",
   "model_node": null,
   "pfd": "PFD legend · REP Tabel 4.4 No. 7"
  },
  {
   "id": "cpl.p-101-pump",
   "tag": "P-101",
   "name": "Pump",
   "area": "cpl",
   "function": "Listed in the PFD legend (REP Tabel 4.4). Specification in REP Bab VIII.",
   "model_node": null,
   "pfd": "PFD legend · REP Tabel 4.4 No. 8"
  },
  {
   "id": "cpl.p-102-pump",
   "tag": "P-102",
   "name": "Pump",
   "area": "cpl",
   "function": "Listed in the PFD legend (REP Tabel 4.4). Specification in REP Bab VIII.",
   "model_node": null,
   "pfd": "PFD legend · REP Tabel 4.4 No. 9"
  },
  {
   "id": "cpl.tt-108-feedwater-tank",
   "tag": "TT-108",
   "name": "Feedwater Tank",
   "area": "cpl",
   "function": "Listed in the PFD legend (REP Tabel 4.4). Specification in REP Bab VIII.",
   "model_node": null,
   "pfd": "PFD legend · REP Tabel 4.4 No. 11"
  },
  {
   "id": "cpl.p-104-pump",
   "tag": "P-104",
   "name": "Pump",
   "area": "cpl",
   "function": "Listed in the PFD legend (REP Tabel 4.4). Specification in REP Bab VIII.",
   "model_node": null,
   "pfd": "PFD legend · REP Tabel 4.4 No. 12"
  },
  {
   "id": "cpl.f-101-fan",
   "tag": "F-101",
   "name": "Fan",
   "area": "cpl",
   "function": "Listed in the PFD legend (REP Tabel 4.4). Specification in REP Bab VIII.",
   "model_node": null,
   "pfd": "PFD legend · REP Tabel 4.4 No. 15"
  },
  {
   "id": "cpl.es-101-pickling-exhaust-stack",
   "tag": "ES-101",
   "name": "Pickling exhaust stack",
   "area": "cpl",
   "function": "Listed in the PFD legend (REP Tabel 4.4). Specification in REP Bab VIII.",
   "model_node": null,
   "pfd": "PFD legend · REP Tabel 4.4 No. 16"
  },
  {
   "id": "cpl.tt-102-spent-pickle-liquor-tank",
   "tag": "TT-102",
   "name": "Spent pickle liquor tank",
   "area": "cpl",
   "function": "Listed in the PFD legend (REP Tabel 4.4). Specification in REP Bab VIII.",
   "model_node": null,
   "pfd": "PFD legend · REP Tabel 4.4 No. 17"
  },
  {
   "id": "cpl.tr-101-truk-tangki-limbah-cpl",
   "tag": "TR-101",
   "name": "CPL waste tanker truck",
   "area": "cpl",
   "function": "Listed in the PFD legend (REP Tabel 4.4). Specification in REP Bab VIII.",
   "model_node": null,
   "pfd": "PFD legend · REP Tabel 4.4 No. 18"
  },
  {
   "id": "cpl.tt-103-deionisasi-water-tank",
   "tag": "TT-103",
   "name": "Deionised water tank",
   "area": "cpl",
   "function": "Listed in the PFD legend (REP Tabel 4.4). Specification in REP Bab VIII.",
   "model_node": null,
   "pfd": "PFD legend · REP Tabel 4.4 No. 20"
  },
  {
   "id": "cpl.p-105-pump",
   "tag": "P-105",
   "name": "Pump",
   "area": "cpl",
   "function": "Listed in the PFD legend (REP Tabel 4.4). Specification in REP Bab VIII.",
   "model_node": null,
   "pfd": "PFD legend · REP Tabel 4.4 No. 21"
  },
  {
   "id": "cpl.tt-104-tangki-air-bilas-bekas-cpl",
   "tag": "TT-104",
   "name": "Spent CPL rinse-water tank",
   "area": "cpl",
   "function": "Listed in the PFD legend (REP Tabel 4.4). Specification in REP Bab VIII.",
   "model_node": null,
   "pfd": "PFD legend · REP Tabel 4.4 No. 22"
  },
  {
   "id": "cpl.af-101-air-filter-strip-dryer",
   "tag": "AF-101",
   "name": "Air Filter Strip Dryer",
   "area": "cpl",
   "function": "Listed in the PFD legend (REP Tabel 4.4). Specification in REP Bab VIII.",
   "model_node": null,
   "pfd": "PFD legend · REP Tabel 4.4 No. 24"
  },
  {
   "id": "cpl.bl-101-blower-strip-dryer",
   "tag": "BL-101",
   "name": "Blower Strip Dryer",
   "area": "cpl",
   "function": "Listed in the PFD legend (REP Tabel 4.4). Specification in REP Bab VIII.",
   "model_node": null,
   "pfd": "PFD legend · REP Tabel 4.4 No. 25"
  },
  {
   "id": "cpl.he-102-heat-exchanger-strip-dryer",
   "tag": "HE-102",
   "name": "Heat Exchanger Strip Dryer",
   "area": "cpl",
   "function": "Listed in the PFD legend (REP Tabel 4.4). Specification in REP Bab VIII.",
   "model_node": null,
   "pfd": "PFD legend · REP Tabel 4.4 No. 26"
  },
  {
   "id": "cpl.f-102-fan",
   "tag": "F-102",
   "name": "Fan",
   "area": "cpl",
   "function": "Listed in the PFD legend (REP Tabel 4.4). Specification in REP Bab VIII.",
   "model_node": null,
   "pfd": "PFD legend · REP Tabel 4.4 No. 27"
  },
  {
   "id": "cpl.es-102-dryer-exhaust-stack",
   "tag": "ES-102",
   "name": "Dryer exhaust stack",
   "area": "cpl",
   "function": "Listed in the PFD legend (REP Tabel 4.4). Specification in REP Bab VIII.",
   "model_node": null,
   "pfd": "PFD legend · REP Tabel 4.4 No. 28"
  },
  {
   "id": "cpl.b-102-bin-edge-trim-scrap",
   "tag": "B-102",
   "name": "Bin Edge Trim Scrap",
   "area": "cpl",
   "function": "Listed in the PFD legend (REP Tabel 4.4). Specification in REP Bab VIII.",
   "model_node": null,
   "pfd": "PFD legend · REP Tabel 4.4 No. 30"
  },
  {
   "id": "ctcm.uncoiler",
   "tag": "U-201",
   "name": "Uncoiler",
   "area": "ctcm",
   "function": "Pays off pickled coil.",
   "model_node": null,
   "pfd": "PFD p.1 legend"
  },
  {
   "id": "ctcm.entry-bridle",
   "tag": "EB-201",
   "name": "Entry bridle",
   "area": "ctcm",
   "function": "Sets strip entry tension.",
   "model_node": null,
   "pfd": "PFD p.1 legend"
  },
  {
   "id": "ctcm.stand-1",
   "tag": "M-201",
   "name": "Mill stand 1",
   "area": "ctcm",
   "function": "2.00 → 1.65 mm.",
   "model_node": null,
   "pfd": "PFD p.1 legend"
  },
  {
   "id": "ctcm.stand-2",
   "tag": "M-202",
   "name": "Mill stand 2",
   "area": "ctcm",
   "function": "1.65 → 1.40 mm.",
   "model_node": null,
   "pfd": "PFD p.1 legend"
  },
  {
   "id": "ctcm.stand-3",
   "tag": "M-203",
   "name": "Mill stand 3",
   "area": "ctcm",
   "function": "1.40 → 1.20 mm.",
   "model_node": null,
   "pfd": "PFD p.1 legend"
  },
  {
   "id": "ctcm.spray-header",
   "tag": "SP-101",
   "name": "Emulsion spray header",
   "area": "ctcm",
   "function": "Distributes emulsion to the three stands.",
   "model_node": null,
   "pfd": "PFD p.1 legend"
  },
  {
   "id": "ctcm.emulsion-filter",
   "tag": "LF-101",
   "name": "Emulsion filter",
   "area": "ctcm",
   "function": "Removes iron fines; produces oily filter cake.",
   "model_node": null,
   "pfd": "PFD p.1 legend"
  },
  {
   "id": "ctcm.emulsion-cooler",
   "tag": "HE-103",
   "name": "Emulsion heat exchanger",
   "area": "ctcm",
   "function": "Rejects rolling heat to cooling tower CT-101.",
   "model_node": null,
   "pfd": "PFD p.1 legend"
  },
  {
   "id": "ctcm.recoiler",
   "tag": "R-201",
   "name": "Recoiler",
   "area": "ctcm",
   "function": "Recoils full-hard strip.",
   "model_node": null,
   "pfd": "PFD p.1 legend"
  },
  {
   "id": "ctcm.tt-105-process-water-storage",
   "tag": "TT-105",
   "name": "Process Water Storage",
   "area": "ctcm",
   "function": "Listed in the PFD legend (REP Tabel 4.4). Specification in REP Bab VIII.",
   "model_node": null,
   "pfd": "PFD legend · REP Tabel 4.4 No. 35"
  },
  {
   "id": "ctcm.tt-106-rolling-oil-storage",
   "tag": "TT-106",
   "name": "Rolling Oil Storage",
   "area": "ctcm",
   "function": "Listed in the PFD legend (REP Tabel 4.4). Specification in REP Bab VIII.",
   "model_node": null,
   "pfd": "PFD legend · REP Tabel 4.4 No. 36"
  },
  {
   "id": "ctcm.mt-101-mixing-tank-ctcm",
   "tag": "MT-101",
   "name": "Mixing tank CTCM",
   "area": "ctcm",
   "function": "Listed in the PFD legend (REP Tabel 4.4). Specification in REP Bab VIII.",
   "model_node": null,
   "pfd": "PFD legend · REP Tabel 4.4 No. 37"
  },
  {
   "id": "ctcm.tt-108-dirty-emulsion-tank",
   "tag": "TT-108",
   "name": "Dirty Emulsion Tank",
   "area": "ctcm",
   "function": "Listed in the PFD legend (REP Tabel 4.4). Specification in REP Bab VIII.",
   "model_node": null,
   "pfd": "PFD legend · REP Tabel 4.4 No. 38"
  },
  {
   "id": "ctcm.p-106-pump",
   "tag": "P-106",
   "name": "Pump",
   "area": "ctcm",
   "function": "Listed in the PFD legend (REP Tabel 4.4). Specification in REP Bab VIII.",
   "model_node": null,
   "pfd": "PFD legend · REP Tabel 4.4 No. 39"
  },
  {
   "id": "ctcm.tr-102-tanker-truck",
   "tag": "TR-102",
   "name": "Tanker Truck",
   "area": "ctcm",
   "function": "Listed in the PFD legend (REP Tabel 4.4). Specification in REP Bab VIII.",
   "model_node": null,
   "pfd": "PFD legend · REP Tabel 4.4 No. 43"
  },
  {
   "id": "ctcm.tt-107-clean-emulsion-tank",
   "tag": "TT-107",
   "name": "Clean Emulsion Tank",
   "area": "ctcm",
   "function": "Listed in the PFD legend (REP Tabel 4.4). Specification in REP Bab VIII.",
   "model_node": null,
   "pfd": "PFD legend · REP Tabel 4.4 No. 54"
  },
  {
   "id": "ctcm.p-103-pump",
   "tag": "P-103",
   "name": "Pump",
   "area": "ctcm",
   "function": "Listed in the PFD legend (REP Tabel 4.4). Specification in REP Bab VIII.",
   "model_node": null,
   "pfd": "PFD legend · REP Tabel 4.4 No. 55"
  },
  {
   "id": "ecl.uncoiler",
   "tag": "U-301",
   "name": "Uncoiler",
   "area": "ecl",
   "function": "Pays off full-hard coil.",
   "model_node": null,
   "pfd": "PFD p.1 legend"
  },
  {
   "id": "ecl.alkaline",
   "tag": "AC-301",
   "name": "Alkaline cleaning tank",
   "area": "ecl",
   "function": "Removes about 60% of surface oil.",
   "model_node": null,
   "pfd": "PFD p.1 legend"
  },
  {
   "id": "ecl.brush",
   "tag": "BS-301",
   "name": "Brush scrubber",
   "area": "ecl",
   "function": "Mechanical removal of fines; about 20% of oil.",
   "model_node": null,
   "pfd": "PFD p.1 legend"
  },
  {
   "id": "ecl.electrolytic",
   "tag": "EC-301",
   "name": "Electrolytic cleaning tank",
   "area": "ecl",
   "function": "DC cell (8 V) releases remaining contaminants; about 20% of oil.",
   "model_node": null,
   "pfd": "PFD p.1 legend"
  },
  {
   "id": "ecl.rinse",
   "tag": "RT-301",
   "name": "Rinse tank",
   "area": "ecl",
   "function": "DI-water rinse.",
   "model_node": null,
   "pfd": "PFD p.1 legend"
  },
  {
   "id": "ecl.final-rinse",
   "tag": "FR-301",
   "name": "Final rinse",
   "area": "ecl",
   "function": "Final DI-water rinse.",
   "model_node": null,
   "pfd": "PFD p.1 legend"
  },
  {
   "id": "ecl.dryer",
   "tag": "D-301",
   "name": "Strip dryer",
   "area": "ecl",
   "function": "Hot-air drying; air heated by HE-105 (ECL).",
   "model_node": null,
   "pfd": "PFD p.1 legend"
  },
  {
   "id": "ecl.air-heater",
   "tag": "HE-105",
   "name": "Dryer air heater (ECL)",
   "area": "ecl",
   "function": "Steam-heated air for D-301. Shares tag HE-105 with the Q&P gas cooler.",
   "model_node": null,
   "pfd": "PFD p.1 legend"
  },
  {
   "id": "ecl.recoiler",
   "tag": "R-301",
   "name": "Recoiler",
   "area": "ecl",
   "function": "Recoils clean strip.",
   "model_node": null,
   "pfd": "PFD p.1 legend"
  },
  {
   "id": "ecl.tt-109-alkaline-tank",
   "tag": "TT-109",
   "name": "Alkaline Tank",
   "area": "ecl",
   "function": "Listed in the PFD legend (REP Tabel 4.4). Specification in REP Bab VIII.",
   "model_node": null,
   "pfd": "PFD legend · REP Tabel 4.4 No. 47"
  },
  {
   "id": "ecl.p-107-pump",
   "tag": "P-107",
   "name": "Pump",
   "area": "ecl",
   "function": "Listed in the PFD legend (REP Tabel 4.4). Specification in REP Bab VIII.",
   "model_node": null,
   "pfd": "PFD legend · REP Tabel 4.4 No. 48"
  },
  {
   "id": "ecl.p-108-pump",
   "tag": "P-108",
   "name": "Pump",
   "area": "ecl",
   "function": "Listed in the PFD legend (REP Tabel 4.4). Specification in REP Bab VIII.",
   "model_node": null,
   "pfd": "PFD legend · REP Tabel 4.4 No. 49"
  },
  {
   "id": "ecl.lf-102-liquid-filter-alkaline-cleaning",
   "tag": "LF-102",
   "name": "Liquid Filter Alkaline Cleaning",
   "area": "ecl",
   "function": "Listed in the PFD legend (REP Tabel 4.4). Specification in REP Bab VIII.",
   "model_node": null,
   "pfd": "PFD legend · REP Tabel 4.4 No. 50"
  },
  {
   "id": "ecl.he-104-heat-exchanger-alkaline-cleaning",
   "tag": "HE-104",
   "name": "Heat Exchanger Alkaline Cleaning",
   "area": "ecl",
   "function": "Listed in the PFD legend (REP Tabel 4.4). Specification in REP Bab VIII.",
   "model_node": null,
   "pfd": "PFD legend · REP Tabel 4.4 No. 51"
  },
  {
   "id": "ecl.tt-110-feedwater-tank",
   "tag": "TT-110",
   "name": "Feedwater Tank",
   "area": "ecl",
   "function": "Listed in the PFD legend (REP Tabel 4.4). Specification in REP Bab VIII.",
   "model_node": null,
   "pfd": "PFD legend · REP Tabel 4.4 No. 52"
  },
  {
   "id": "ecl.p-109-pump",
   "tag": "P-109",
   "name": "Pump",
   "area": "ecl",
   "function": "Listed in the PFD legend (REP Tabel 4.4). Specification in REP Bab VIII.",
   "model_node": null,
   "pfd": "PFD legend · REP Tabel 4.4 No. 53"
  },
  {
   "id": "ecl.tt-111-spent-alkaline-tank",
   "tag": "TT-111",
   "name": "Spent Alkaline Tank",
   "area": "ecl",
   "function": "Listed in the PFD legend (REP Tabel 4.4). Specification in REP Bab VIII.",
   "model_node": null,
   "pfd": "PFD legend · REP Tabel 4.4 No. 60"
  },
  {
   "id": "ecl.tr-103-tanker-truck",
   "tag": "TR-103",
   "name": "Tanker Truck",
   "area": "ecl",
   "function": "Listed in the PFD legend (REP Tabel 4.4). Specification in REP Bab VIII.",
   "model_node": null,
   "pfd": "PFD legend · REP Tabel 4.4 No. 61"
  },
  {
   "id": "ecl.tt-112-spent-oil-tank-brush-scrubber",
   "tag": "TT-112",
   "name": "Spent Oil Tank Brush Scrubber",
   "area": "ecl",
   "function": "Listed in the PFD legend (REP Tabel 4.4). Specification in REP Bab VIII.",
   "model_node": null,
   "pfd": "PFD legend · REP Tabel 4.4 No. 63"
  },
  {
   "id": "ecl.tr-104-tanker-truck",
   "tag": "TR-104",
   "name": "Tanker Truck",
   "area": "ecl",
   "function": "Listed in the PFD legend (REP Tabel 4.4). Specification in REP Bab VIII.",
   "model_node": null,
   "pfd": "PFD legend · REP Tabel 4.4 No. 64"
  },
  {
   "id": "ecl.tt-113-spent-electrolyte-tank",
   "tag": "TT-113",
   "name": "Spent Electrolyte Tank",
   "area": "ecl",
   "function": "Listed in the PFD legend (REP Tabel 4.4). Specification in REP Bab VIII.",
   "model_node": null,
   "pfd": "PFD legend · REP Tabel 4.4 No. 66"
  },
  {
   "id": "ecl.p-110-pump",
   "tag": "P-110",
   "name": "Pump",
   "area": "ecl",
   "function": "Listed in the PFD legend (REP Tabel 4.4). Specification in REP Bab VIII.",
   "model_node": null,
   "pfd": "PFD legend · REP Tabel 4.4 No. 67"
  },
  {
   "id": "ecl.lf-103-liquid-filter-electrolyte-cleaning",
   "tag": "LF-103",
   "name": "Liquid Filter Electrolyte Cleaning",
   "area": "ecl",
   "function": "Listed in the PFD legend (REP Tabel 4.4). Specification in REP Bab VIII.",
   "model_node": null,
   "pfd": "PFD legend · REP Tabel 4.4 No. 68"
  },
  {
   "id": "ecl.tt-114-rinse-waste-water-collection",
   "tag": "TT-114",
   "name": "Rinse Waste Water Collection",
   "area": "ecl",
   "function": "Listed in the PFD legend (REP Tabel 4.4). Specification in REP Bab VIII.",
   "model_node": null,
   "pfd": "PFD legend · REP Tabel 4.4 No. 70"
  },
  {
   "id": "ecl.af-103-air-filter-dryer-ecl",
   "tag": "AF-103",
   "name": "Air filter dryer ECL",
   "area": "ecl",
   "function": "Listed in the PFD legend (REP Tabel 4.4). Specification in REP Bab VIII.",
   "model_node": null,
   "pfd": "PFD legend · REP Tabel 4.4 No. 73"
  },
  {
   "id": "ecl.bl-102-blower-dryer-ecl",
   "tag": "BL-102",
   "name": "Blower dryer ECL",
   "area": "ecl",
   "function": "Listed in the PFD legend (REP Tabel 4.4). Specification in REP Bab VIII.",
   "model_node": null,
   "pfd": "PFD legend · REP Tabel 4.4 No. 74"
  },
  {
   "id": "ecl.f-103-fan",
   "tag": "F-103",
   "name": "Fan",
   "area": "ecl",
   "function": "Listed in the PFD legend (REP Tabel 4.4). Specification in REP Bab VIII.",
   "model_node": null,
   "pfd": "PFD legend · REP Tabel 4.4 No. 76"
  },
  {
   "id": "ecl.es-103-exhaust-stack-dryer-ecl",
   "tag": "ES-103",
   "name": "Exhaust stack dryer ECL",
   "area": "ecl",
   "function": "Listed in the PFD legend (REP Tabel 4.4). Specification in REP Bab VIII.",
   "model_node": null,
   "pfd": "PFD legend · REP Tabel 4.4 No. 77"
  },
  {
   "id": "qp.uncoiler",
   "tag": "U-401",
   "name": "Uncoiler",
   "area": "qp",
   "function": "Pays off clean coil.",
   "model_node": null,
   "pfd": "PFD p.1 legend"
  },
  {
   "id": "qp.entry-looper",
   "tag": "EL-401",
   "name": "Entry looper",
   "area": "qp",
   "function": "Buffers strip for continuous furnace operation.",
   "model_node": null,
   "pfd": "PFD p.1 legend"
  },
  {
   "id": "qp.austenitize",
   "tag": "F-401",
   "name": "Austenitizing furnace",
   "area": "qp",
   "function": "Electric radiant heating 30 → 835 °C in 95% N₂ / 5% H₂.",
   "model_node": null,
   "pfd": "PFD p.1 legend"
  },
  {
   "id": "qp.soak",
   "tag": "F-402",
   "name": "Soaking section",
   "area": "qp",
   "function": "Holds at 835 °C.",
   "model_node": null,
   "pfd": "PFD p.1 legend"
  },
  {
   "id": "qp.partial-quench",
   "tag": "Q-401",
   "name": "Partial quench",
   "area": "qp",
   "function": "Recirculated 50/50 N₂/H₂ gas jets quench to 230 °C.",
   "model_node": null,
   "pfd": "PFD p.1 legend"
  },
  {
   "id": "qp.gas-cooler",
   "tag": "HE-105",
   "name": "Quench-gas cooler (Q&P)",
   "area": "qp",
   "function": "Cools recirculated gas against cooling towers CT-102/CT-103.",
   "model_node": null,
   "pfd": "PFD p.1 legend"
  },
  {
   "id": "qp.induction-reheat",
   "tag": "IH-401",
   "name": "Induction reheater",
   "area": "qp",
   "function": "Reheats 230 → 415 °C.",
   "model_node": null,
   "pfd": "PFD p.1 legend"
  },
  {
   "id": "qp.partition",
   "tag": "F-403",
   "name": "Partitioning furnace",
   "area": "qp",
   "function": "Holds at 415 °C for carbon partitioning.",
   "model_node": null,
   "pfd": "PFD p.1 legend"
  },
  {
   "id": "qp.final-cool",
   "tag": "Q-402",
   "name": "Final cooling",
   "area": "qp",
   "function": "Gas cooling 415 → 40 °C.",
   "model_node": null,
   "pfd": "PFD p.1 legend"
  },
  {
   "id": "qp.exit-looper",
   "tag": "LP-402",
   "name": "Exit looper",
   "area": "qp",
   "function": "Buffers strip before finishing.",
   "model_node": null,
   "pfd": "PFD p.1 legend"
  },
  {
   "id": "qp.tt-119-mixing-gas-95-5-n2-h2-tank",
   "tag": "TT-119",
   "name": "Mixed gas tank, 95/5 N₂/H₂",
   "area": "qp",
   "function": "Listed in the PFD legend (REP Tabel 4.4). Specification in REP Bab VIII.",
   "model_node": null,
   "pfd": "PFD legend · REP Tabel 4.4 No. 84"
  },
  {
   "id": "qp.f-106-fan-resirkulasi-gas-atmosfer",
   "tag": "F-106",
   "name": "Atmosphere-gas recirculation fan",
   "area": "qp",
   "function": "Listed in the PFD legend (REP Tabel 4.4). Specification in REP Bab VIII.",
   "model_node": null,
   "pfd": "PFD legend · REP Tabel 4.4 No. 85"
  },
  {
   "id": "qp.tt-120-mixing-gas-50-50-n2-h2-tank",
   "tag": "TT-120",
   "name": "Mixed gas tank, 50/50 N₂/H₂",
   "area": "qp",
   "function": "Listed in the PFD legend (REP Tabel 4.4). Specification in REP Bab VIII.",
   "model_node": null,
   "pfd": "PFD legend · REP Tabel 4.4 No. 88"
  },
  {
   "id": "qp.f-104-fan",
   "tag": "F-104",
   "name": "Fan",
   "area": "qp",
   "function": "Listed in the PFD legend (REP Tabel 4.4). Specification in REP Bab VIII.",
   "model_node": null,
   "pfd": "PFD legend · REP Tabel 4.4 No. 89"
  },
  {
   "id": "qp.p-111-pump",
   "tag": "P-111",
   "name": "Pump",
   "area": "qp",
   "function": "Listed in the PFD legend (REP Tabel 4.4). Specification in REP Bab VIII.",
   "model_node": null,
   "pfd": "PFD legend · REP Tabel 4.4 No. 92"
  },
  {
   "id": "qp.f-105-fan",
   "tag": "F-105",
   "name": "Fan",
   "area": "qp",
   "function": "Listed in the PFD legend (REP Tabel 4.4). Specification in REP Bab VIII.",
   "model_node": null,
   "pfd": "PFD legend · REP Tabel 4.4 No. 96"
  },
  {
   "id": "qp.p-112-pump",
   "tag": "P-112",
   "name": "Pump",
   "area": "qp",
   "function": "Listed in the PFD legend (REP Tabel 4.4). Specification in REP Bab VIII.",
   "model_node": null,
   "pfd": "PFD legend · REP Tabel 4.4 No. 98"
  },
  {
   "id": "fin.temper-pass",
   "tag": "TPM-501",
   "name": "Temper pass mill",
   "area": "fin",
   "function": "Light skin pass for flatness and surface.",
   "model_node": null,
   "pfd": "PFD p.1 legend"
  },
  {
   "id": "fin.leveller",
   "tag": "TL-501",
   "name": "Tension leveller",
   "area": "fin",
   "function": "Corrects shape.",
   "model_node": null,
   "pfd": "PFD p.1 legend"
  },
  {
   "id": "fin.inspection",
   "tag": "INS-501",
   "name": "Final inspection",
   "area": "fin",
   "function": "Surface and dimensional inspection.",
   "model_node": null,
   "pfd": "PFD p.1 legend"
  },
  {
   "id": "fin.oiler",
   "tag": "OL-501",
   "name": "Oiler",
   "area": "fin",
   "function": "Applies protective oil from TT-115.",
   "model_node": null,
   "pfd": "PFD p.1 legend"
  },
  {
   "id": "fin.recoiler",
   "tag": "R-501",
   "name": "Final recoiler",
   "area": "fin",
   "function": "Forms the product coil.",
   "model_node": null,
   "pfd": "PFD p.1 legend"
  },
  {
   "id": "fin.tt-115-oil-storage-finishing",
   "tag": "TT-115",
   "name": "Oil Storage Finishing",
   "area": "fin",
   "function": "Listed in the PFD legend (REP Tabel 4.4). Specification in REP Bab VIII.",
   "model_node": null,
   "pfd": "PFD legend · REP Tabel 4.4 No. 104"
  },
  {
   "id": "fin.p-113-pump",
   "tag": "P-113",
   "name": "Pump",
   "area": "fin",
   "function": "Listed in the PFD legend (REP Tabel 4.4). Specification in REP Bab VIII.",
   "model_node": null,
   "pfd": "PFD legend · REP Tabel 4.4 No. 105"
  },
  {
   "id": "fin.tt-116-oil-waste-storage",
   "tag": "TT-116",
   "name": "Oil Waste Storage",
   "area": "fin",
   "function": "Listed in the PFD legend (REP Tabel 4.4). Specification in REP Bab VIII.",
   "model_node": null,
   "pfd": "PFD legend · REP Tabel 4.4 No. 106"
  },
  {
   "id": "fin.tr-105-truk-pengangkut-oli-drain",
   "tag": "TR-105",
   "name": "Drain-oil truck",
   "area": "fin",
   "function": "Listed in the PFD legend (REP Tabel 4.4). Specification in REP Bab VIII.",
   "model_node": null,
   "pfd": "PFD legend · REP Tabel 4.4 No. 107"
  },
  {
   "id": "dispatch.truck",
   "tag": "TR-106",
   "name": "Product coil truck",
   "area": "dispatch",
   "function": "Dispatches product coils.",
   "model_node": null,
   "pfd": "PFD p.1 legend"
  },
  {
   "id": "cpl.boiler",
   "tag": "BLR-101",
   "name": "CPL boiler",
   "area": "utilities",
   "function": "Raises low-pressure steam for HE-101 and HE-102.",
   "model_node": null,
   "pfd": "PFD p.1 legend"
  },
  {
   "id": "ecl.boiler",
   "tag": "BLR-102",
   "name": "ECL boiler",
   "area": "utilities",
   "function": "Raises steam for HE-104 and HE-105 (ECL).",
   "model_node": null,
   "pfd": "PFD p.1 legend"
  },
  {
   "id": "qp.n2-tank",
   "tag": "TT-118",
   "name": "Nitrogen tank",
   "area": "utilities",
   "function": "N₂ supply for furnace atmospheres.",
   "model_node": null,
   "pfd": "PFD p.1 legend"
  },
  {
   "id": "qp.h2-tank",
   "tag": "TT-117",
   "name": "Hydrogen tank",
   "area": "utilities",
   "function": "H₂ supply for furnace atmospheres.",
   "model_node": null,
   "pfd": "PFD p.1 legend"
  },
  {
   "id": "util.cooling-tower-ctcm",
   "tag": "CT-101",
   "name": "Cooling tower (CTCM)",
   "area": "utilities",
   "function": "Cooling water for HE-103.",
   "model_node": null,
   "pfd": "PFD p.1 legend"
  },
  {
   "id": "util.cooling-tower-qp1",
   "tag": "CT-102",
   "name": "Cooling tower (Q&P partial quench)",
   "area": "utilities",
   "function": "Cooling water for quench-gas cooling.",
   "model_node": null,
   "pfd": "PFD p.1 legend"
  },
  {
   "id": "util.cooling-tower-qp2",
   "tag": "CT-103",
   "name": "Cooling tower (Q&P final cooling)",
   "area": "utilities",
   "function": "Cooling water for final-cooling gas.",
   "model_node": null,
   "pfd": "PFD p.1 legend"
  },
  {
   "id": "util.compressor",
   "tag": "CA-01A/B",
   "name": "Air compressor package",
   "area": "utilities",
   "function": "Instrument and service air; one operating, one standby.",
   "model_node": null,
   "pfd": "PFD p.1 legend"
  }
 ]
};
