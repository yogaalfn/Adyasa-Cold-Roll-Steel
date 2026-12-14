#!/usr/bin/env python3
"""
Build the PUBLIC website dataset from the internal engineering master.

Usage:
    python3 tools/extract_public_data.py path/to/Adyasa_Engineering_Master.json

Writes:
    data/site-data.js    (window.ADYASA_DATA = {...}; loads offline over file://)
    data/site-data.json  (same content, for tooling / future integrations)

Rules applied here (see README "Data integrity"):
  * Only reviewed, publishable fields are exported. The master JSON, the data
    catalogue and the raw workbooks stay internal and are NOT copied into the repo.
  * Values are exported unrounded; the website rounds only for display.
  * Every value carries a unit, a data-status class and a source locator.
  * Product properties marked "hold for reconciliation" are exported WITHOUT values.
  * Sensitivity is exported as the nine precomputed workbook rows only.
"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def main(master_path):
    d = json.loads(Path(master_path).read_text(encoding="utf-8"))
    metrics = d["metrics"]
    idx = {}
    for x in metrics:
        idx[(x["source"], x["sheet"], x["cell"])] = x

    def M(src, sheet, cell, label=None, unit=None, cls=None):
        x = idx[(src, sheet, cell)]
        return {
            "v": x["value"],
            "unit": unit if unit is not None else x["unit"],
            "cls": cls or x["class"],
            "src": f"{src} · {sheet}!{cell}",
            **({"label": label} if label else {}),
        }

    def V(v, unit, cls, src, label=None):
        o = {"v": v, "unit": unit, "cls": cls, "src": src}
        if label:
            o["label"] = label
        return o

    ENG, ECO = "ENG", "ECO"

    # ------------------------------------------------------------------ meta
    meta = {
        "version": d["version"],
        "company": "PT Adyasa Cold Roll Steel",
        "type": "Academic conceptual industrial plant design",
        "disclaimer": (
            "PT Adyasa Cold Roll Steel is a conceptual industrial plant design prepared for an "
            "academic project at Institut Teknologi Sepuluh Nopember (ITS). It is not an operating "
            "or commercial manufacturing company. All figures are design targets, assumptions or "
            "model estimates; no plant measurements exist."
        ),
        "institution": "Institut Teknologi Sepuluh Nopember (ITS)",
        "department": "Department of Materials and Metallurgical Engineering",
        "course": "Industrial Process Design (Desain Proses Industri)",
        "site": "JIIPE, Manyar, Gresik, East Java, Indonesia",
        "product": "Cold-rolled QP980 coil",
        "sources": {
            "ENG": "Engineering workbook — process, mass, energy, utility and environment sheets (final, Dec 2026)",
            "ECO": "Economic analysis & cost of production workbook (revision 14 Dec 2026)",
            "PFD": "Process flow diagram, one sheet, 4 stream-table blocks",
            "REP": "Group design report (DPI Kelompok 4)",
        },
        "data_classes": {
            "design_target": "Design target — performance or production objective",
            "design_basis": "Design basis — selected engineering calculation basis",
            "design_assumption": "Design assumption — provisional input",
            "model_estimate": "Model estimate — calculated or modelled design value",
            "scenario_assumption": "Scenario assumption — economic reference-case input",
            "benchmark": "Benchmark — reference price or comparable basis recorded by the team",
            "derived_design_estimate": "Derived estimate — computed from stated inputs for this website",
            "planned_test_method": "Planned test method — proposed verification; no measured data",
            "conditional_design_route": "Conditional route — proposed destination pending confirmation",
            "design_proposal": "Design proposal — planned mitigation or monitoring",
            "regional_context": "Regional context — third-party observation with its own date and place",
            "pending": "Pending — awaiting team decision",
        },
        "actual_measurements": None,
    }

    # ------------------------------------------------------------------ KPIs
    kpi = {
        "capacity": M(ENG, "Data Asumsi", "B19", "Design output", "t/year"),
        "hours": M(ENG, "Data Asumsi", "B20", "Operating basis", "h/year"),
        "coil_mass": M(ENG, "Data Asumsi", "B26", "Oiled product coil", "kg/coil"),
        "hrc_mass": M(ENG, "Data Asumsi", "B3", "HRC feed coil", "kg/coil"),
        "cycle": M(ENG, "Data Asumsi", "L5", "Cycle time per coil", "h/coil"),
        "line_rate": M(ENG, "Data Asumsi", "L4", "Line capacity (oiled product)", "kg/h"),
        "uts": V(980, "MPa (minimum)", "design_target", "REP · Table 2.3", "Tensile strength target"),
        "lines": V(5, "process lines", "design_basis", "PFD p.1; ENG EB_ALUR_MB_EB", "Process lines"),
        "hrc_annual": M(ENG, "Data Asumsi", "J13", "HRC requirement", "t/year"),
        "coils_year": M(ECO, "Input_Basis", "C7", "Coils per year", "coil/year"),
    }

    # ------------------------------------------------------------------ mass balance
    mass = {
        "waterfall": [
            dict(M(ENG, "MB_Finishing", "F93"), label="HRC feed (S01)", kind="start"),
            dict(M(ENG, "MB_Finishing", "F94"), label="Initial mill scale", kind="minus"),
            dict(M(ENG, "MB_Finishing", "F95"), label="Edge-trim scrap (S25)", kind="minus"),
            dict(M(ENG, "MB_Finishing", "F96"), label="CTCM fines", kind="minus"),
            dict(M(ENG, "MB_Finishing", "F98"), label="Protective oil", kind="plus"),
            dict(M(ENG, "MB_Finishing", "F99"), label="Oiled coil (S116)", kind="end"),
        ],
        "dry_steel": M(ENG, "MB_Finishing", "F97", "Dry steel (S112)"),
        "closure": M(ENG, "MB_Finishing", "F100", "Closure residual"),
        "dry_yield": M(ENG, "Data Asumsi", "J12", "Dry-steel yield on HRC feed", "fraction"),
        "oiled_yield": M(ENG, "Data Asumsi", "B62", "Oiled-shipment yield on HRC feed", "fraction"),
        "stage_mass": [
            {"line": r["Proses"], "mass_in": r["Massa utama kg/coil"], "t_in": r["Tin °C"],
             "t_out": r["Tout utama °C"],
             "src": f"ENG · EB_ALUR_MB_EB!A{r['source']['row']}:K{r['source']['row']}"}
            for r in d["methods_and_stage_boundaries"]
        ],
        "plant_in": M(ENG, "MB_Finishing", "F105", "External inputs (all materials)"),
        "plant_out": M(ENG, "MB_Finishing", "F106", "External outputs (all materials)"),
        "note": ("Initial scale (94.104 kg/coil) is the total oxide on the HRC; only the 20% released at the "
                 "scale breaker leaves as dry scale (18.82 kg/coil, sold). The rest dissolves in the pickling acid. "
                 "Recycle and internal transfer streams are not summed."),
    }
    thickness = [
        dict(M(ENG, "Data Asumsi", "J16"), label="HRC entry"),
        dict(M(ENG, "Data Asumsi", "J17"), label="After stand 1 (M-201)"),
        dict(M(ENG, "Data Asumsi", "J18"), label="After stand 2 (M-202)"),
        dict(M(ENG, "Data Asumsi", "J19"), label="After stand 3 (M-203)"),
    ]

    # ------------------------------------------------------------------ energy
    eb = []
    for r in d["energy_by_line"]:
        row = r["source"]["row"]
        eb.append({
            "line": r["Proses"],
            "kwh_coil": r["Electricity (kWh/coil)"],
            "kw": r["Electrical Power (kW)"],
            "thermal_kw": r["Thermal Power (kW)"],
            "cooling_kw": r["Cooling Duty (kW)"],
            "thermal_kj_coil": r["Thermal Utility (kJ/coil)"],
            "src_kwh": f"ENG · EB_REKAP!C{row}",
            "src_kw": f"ENG · EB_REKAP!F{row}",
            "src_th": f"ENG · EB_REKAP!E{row}",
            "src_cool": f"ENG · EB_REKAP!G{row}",
        })
    note_en = {
        "CPL": "Pickling heater, rinse and strip dryer",
        "CTCM": "Rolling motors and drives; heat removed by emulsion cooling",
        "ECL": "Cleaning bath, rinse and dryer",
        "Q&P": "Electric heating, induction reheat and gas quench/cooling",
        "Finishing": "Temper pass, leveller, oiler and recoiler",
    }
    for e in eb:
        e["function"] = note_en[e["line"]]
    energy = {
        "by_line": eb,
        "total_kw": M(ENG, "EB_REKAP", "B20", "Total process electrical load"),
        "total_thermal_kw": M(ENG, "EB_REKAP", "B19", "Total thermal power"),
        "total_cooling_kw": M(ENG, "EB_REKAP", "B21", "Total cooling duty"),
        "annual_kwh": M(ENG, "EB_REKAP", "B24", "Annual process electricity"),
        "specific_purchased": M(ENG, "EB_REKAP", "B18", "Specific energy — purchased-steam basis"),
        "specific_boiler": M(ENG, "EB_REKAP", "D53", "Specific final energy — on-site boiler basis"),
        "steam_kg_h": M(ENG, "EB_REKAP", "B23", "Process steam equivalent"),
        "basis_note": ("Purchased-steam basis = process electricity + purchased steam thermal equivalent (excludes "
                       "utility auxiliaries). On-site boiler basis = process + utility electricity + boiler fuel LHV; "
                       "steam is not added a second time. The economic case uses the on-site boiler."),
        "assumption_note": ("Holding losses and phase-transformation enthalpies in Q&P are set to zero as an "
                            "approximation (ENG EB_BASIS!B78:B81). Furnace loads may change once insulation and "
                            "residence-time data are available."),
    }

    # ------------------------------------------------------------------ Q&P thermal profile
    qp = {
        "zones": [
            {"id": "qp.entry", "zone": "Entry (after ECL, ambient)", "tag": "U-401 / EL-401",
             **M(ENG, "EB_BASIS", "B49")},
            {"id": "qp.austenitize", "zone": "Heating & soaking", "tag": "F-401 / F-402",
             **M(ENG, "EB_BASIS", "B50")},
            {"id": "qp.partial-quench", "zone": "Partial quench", "tag": "Q-401",
             **M(ENG, "EB_BASIS", "B51")},
            {"id": "qp.partition", "zone": "Reheat & partitioning", "tag": "IH-401 / F-403",
             **M(ENG, "EB_BASIS", "B52")},
            {"id": "qp.final-cool", "zone": "Final cooling", "tag": "Q-402",
             **M(ENG, "EB_BASIS", "B53")},
        ],
        "loads": [
            dict(M(ENG, "EB_QP", "B18"), label="Heating 30→835 °C (F-401)", kind="electric"),
            dict(M(ENG, "EB_QP", "B29"), label="Soaking (F-402)", kind="electric"),
            dict(M(ENG, "EB_QP", "B54"), label="Induction reheat 230→415 °C (IH-401)", kind="electric"),
            dict(M(ENG, "EB_QP", "B65"), label="Partitioning hold (F-403)", kind="electric"),
            dict(M(ENG, "EB_QP", "B41"), label="Partial quench gas cooling (Q-401)", kind="cooling"),
            dict(M(ENG, "EB_QP", "B75"), label="Final cooling 415→40 °C (Q-402)", kind="cooling"),
        ],
        "total_kw": M(ENG, "EB_QP", "B84", "Total Q&P electrical power"),
        "atmosphere": M(ENG, "Data Asumsi", "L7", "Hot-zone protective gas", ""),
        "quench_gas": M(ENG, "Data Asumsi", "L14", "Fast-cooling gas", ""),
        "note": ("Category axis by zone. No time axis or cooling rate is drawn: line residence times and quench "
                 "rates are not yet fixed. 835 °C is the EB_BASIS setpoint; exact phase fractions are held for "
                 "team reconciliation."),
    }

    # ------------------------------------------------------------------ utilities
    U = lambda c, lab: M(ENG, "UTILITY LIST", c, lab)
    utilities = {
        "electric": [U("D3", "CPL"), U("D4", "CTCM"), U("D5", "ECL"), U("D6", "Q&P"), U("D7", "Finishing"),
                     U("D8", "Utility auxiliaries")],
        "electric_total": U("D9", "Total operating load"),
        "electric_design": U("D10", "Recommended design capacity (+10%)"),
        "steam": [U("D11", "CPL pickling heater"), U("D12", "CPL dryer"), U("D13", "ECL alkali heater HE-104"),
                  U("D14", "ECL dryer HE-105")],
        "steam_total": U("D15", "Total process steam"),
        "steam_design": U("D16", "Boiler design capacity"),
        "cooling": [U("D17", "CPL rinse cooler"), U("D18", "CTCM roll/emulsion cooler"),
                    U("D19", "ECL rinse cooler"), U("D20", "Q&P partial-quench gas cooler"),
                    U("D21", "Q&P final-cooling gas cooler"), U("D22", "Finishing cooling")],
        "cooling_total": U("D23", "Total circulation"),
        "cooling_makeup": U("D24", "Cooling-tower make-up"),
        "water": [U("D25", "Treated water — CPL rinse"), U("D26", "Treated water — ECL rinse/brush"),
                  U("D27", "DI water — ECL final rinse"), U("D28", "DI water — boiler make-up")],
        "fresh_water_total": M(ENG, "DATA UTILITY", "L30", "Total fresh utility water (excl. domestic)"),
        "gases": [U("D35", "Nitrogen make-up (Q&P)"), U("D36", "Hydrogen make-up (Q&P)"),
                  U("D37", "Natural gas — on-site boiler"), U("D30", "Process air — CPL dryer"),
                  U("D31", "Process air — ECL dryer"), U("D33", "Compressed air — instrument + service"),
                  U("D34", "Compressor capacity (recommended)")],
        "note": "Operating loads and design capacities are listed separately. Values in kg/h, m³/h and Nm³/h are never stacked.",
    }
    eq_name = {"Pompa": "Pumps", "Fan dan blower": "Fans and blowers", "Kipas menara": "Cooling-tower fans",
               "Kompresor": "Compressors", "Konveyor": "Conveyors", "Total peralatan ": "Total"}
    equipment_summary = [{
        "group": eq_name.get(r["Kelompok alat"], r["Kelompok alat"]),
        "operating": r["Operasi (unit)"], "standby": r["Siaga (unit)"],
        "kw": r["Listrik operasi (kW)"], "motor_op_kw": r["Motor operasi (kW)"],
        "motor_inst_kw": r["Motor terpasang (kW)"],
        "src": f"ENG · Utility Calculation!A{r['source']['row']}:F{r['source']['row']}",
    } for r in d["utility_equipment_summary"]]

    # ------------------------------------------------------------------ environment
    w = d["waste_and_gas"]
    solid_en = {
        "SB-101 · S04": ("Dry mill scale", "Collect in B-101; characterise before reuse."),
        "Side trimmer · S25": ("Steel edge-trim scrap", "Segregate in B-102 for steel recycling."),
        "CTCM · LF-101": ("Emulsion filter cake", "Store oily residue in closed containers."),
        "ECL · LF-102": ("Alkali filter cake", "Keep apart from clean scrap; manage by characteristics."),
        "ECL · LF-103": ("Electrolyte filter cake", "Store and hand over according to residue classification."),
    }
    liquid_en = {
        "T-101 · S08": ("Spent pickling acid", "TT-102 → TR-101 → licensed vendor; store separately.", "vendor"),
        "T-102 · S17": ("CPL acid rinse water", "TT-104 → TR-101 → vendor; weigh and log per batch.", "vendor"),
        "SC-101": ("Scrubber purge", "Separate bleed storage → vendor*.", "vendor"),
        "CTCM · S50": ("Spent rolling emulsion", "TT-108 → TR-102 → emulsion treatment vendor.", "vendor"),
        "AC-301 · S61": ("Spent alkaline solution", "TT-111 → TR-103 → vendor; keep alkali apart from acid.", "vendor"),
        "BS-301 · S63": ("Brush-scrubber oil residue", "TT-112 → TR-104 → oil-residue vendor.", "vendor"),
        "RT-301 · S72": ("ECL rinse water", "TT-114 → pre-treatment → estate WWTP handover point*.", "estate"),
        "FR-301 · S75": ("ECL final rinse water", "TT-114 → same route as S72 to estate WWTP*.", "estate"),
        "ECL · TT-113": ("Electrolyte purge", "Store electrolyte purge → vendor*.", "vendor"),
        "Oiler · S117": ("Excess protective oil", "TT-116 → TR-105 → oil management vendor.", "vendor"),
        "BLR-101 / BLR-102": ("Boiler blowdown (CPL + ECL)", "Hold; check temperature and quality before treatment.", "hold"),
        "Cooling tower": ("Cooling-water blowdown", "Separate from rainwater; check quality before discharge.", "hold"),
    }
    gas_en = {
        "SC-101 · S07": ("Gas after scrubber", "F-101 → ES-101; contains residual HCl."),
        "D-101 · S23": ("Humid air, CPL dryer", "F-102 → ES-102; mass includes carrier air."),
        "D-301 · S81": ("Humid air, ECL dryer", "F-103 → ES-103; mass includes carrier air."),
        "Q&P · seluruh zona": ("N₂/H₂ purge gas (all zones)", "To purge handling system*; basis before final treatment."),
    }
    solids, liquids, gases = [], [], []
    for r in w:
        k = r["Sumber / stream"]
        row = r["source"]["row"]
        base = {"source_tag": k.replace("seluruh zona", "all zones"), "kg_coil": r["kg/coil"], "kg_h": r["kg/jam"],
                "t_y": r["ton/tahun"], "src": f"ENG · ENVIRONMENT ANALYSIS!A{row}:G{row}", "cls": "model_estimate"}
        if k in solid_en:
            solids.append({**base, "output": solid_en[k][0], "handling": solid_en[k][1]})
        elif k in liquid_en:
            liquids.append({**base, "output": liquid_en[k][0], "handling": liquid_en[k][1], "dest": liquid_en[k][2]})
        elif k in gas_en:
            gases.append({**base, "output": gas_en[k][0], "handling": gas_en[k][1]})
    tot_solid = next(r for r in w if r["Sumber / stream"].startswith("Jumlah padatan"))
    tot_liq = next(r for r in w if r["Sumber / stream"].startswith("Jumlah cairan"))
    hcl = next(r for r in w if r["Sumber / stream"].startswith("ES-101"))
    co2 = next(r for r in w if r["Sumber / stream"].startswith("Boiler"))
    dest_en = ["Chemical + CPL rinse liquids → licensed vendor*", "ECL rinse → estate WWTP handover point*",
               "Boiler + cooling-tower blowdown → hold and characterise*"]
    s2 = d["derived_scope2"]
    environment = {
        "solids": solids,
        "solids_total": {"t_y": tot_solid["ton/tahun"], "kg_h": tot_solid["kg/jam"], "kg_coil": tot_solid["kg/coil"],
                         "src": f"ENG · ENVIRONMENT ANALYSIS!F{tot_solid['source']['row']}", "cls": "model_estimate"},
        "liquids": liquids,
        "liquids_total": {"t_y": tot_liq["ton/tahun"], "kg_h": tot_liq["kg/jam"], "kg_coil": tot_liq["kg/coil"],
                          "src": f"ENG · ENVIRONMENT ANALYSIS!D{tot_liq['source']['row']}", "cls": "model_estimate"},
        "destinations": [{"route": dest_en[i], "kg_h": r["kg_h"], "cls": r["class"],
                          "src": r["source"].replace(" / ", " · ", 1).replace(" / ", "!")}
                         for i, r in enumerate(d["liquid_destinations"])],
        "gases": gases,
        "hcl": {"v": hcl["ton/tahun"], "kg_h": hcl["kg/jam"], "unit": "t/year", "cls": "model_estimate",
                "src": f"ENG · ENVIRONMENT ANALYSIS!F{hcl['source']['row']}",
                "basis": "0.2% of HCl feed to hood (Data Asumsi!B28) and 99% scrubber capture (B29). Local pollutant, not a GHG."},
        "scope1": {"v": co2["ton/tahun"], "unit": "t CO₂/year", "cls": "model_estimate",
                   "src": f"ENG · ENVIRONMENT ANALYSIS!F{co2['source']['row']}",
                   "basis": "Boiler natural-gas combustion, emission factor 56.1 t CO₂/TJ (IPCC 2006, Vol. 2, Ch. 2). Factor-based method; differs from the ideal-CH₄ species balance in EB_CPL/EB_ECL."},
        "scope2": {"v": s2["value"], "unit": "t CO₂e/year", "cls": "derived_design_estimate",
                   "src": "Derived: ENG UTILITY LIST!D9 × Data Asumsi!B20 × ENVIRONMENT ANALYSIS!A75",
                   "inputs": {"kw": s2["inputs"][0][3], "hours": s2["inputs"][1][3], "factor": s2["inputs"][2][3]},
                   "basis": "Purchased electricity at full design output (process + utility auxiliaries) × grid factor 0.87 kg CO₂e/kWh as cited in the workbook. Excludes upstream HRC, transport and Scope 3."},
    }
    mitigation_en = [
        ("Plant construction", "Land clearing, erosion, sedimentation, dust, construction noise",
         "Temporary drainage, sediment traps, dust suppression, restricted working hours, housekeeping",
         "Runoff TSS, PM₁₀/PM₂.₅, dBA, drainage inspection"),
        ("CPL pickling", "HCl acid mist, acid spills, spent pickling liquor",
         "Enclosed hood, scrubber, secondary containment, segregation and licensed handling of spent liquor",
         "Stack HCl (mg/Nm³), scrubber pH, scrubber blowdown flow, leak inspection"),
        ("Tandem cold rolling (CTCM)", "Spent emulsion, oily sludge, oil mist, noise",
         "Emulsion circulation and filtration, bunding, oil separation, enclosures and machine maintenance",
         "Oil & grease, COD, TSS in wastewater; dBA at work area and boundary"),
        ("Electrolytic cleaning (ECL)", "Alkali/electrolyte waste, rinse water, H₂ and O₂ generation",
         "Alkali/electrolyte segregation, neutralisation by characteristics, forced ventilation, gas detectors",
         "pH, COD, TSS, oil & grease; H₂/LEL and ventilation status"),
        ("Q&P line", "N₂/H₂ purge gas, process heat, flammable/asphyxiant atmosphere risk, noise",
         "Purge/vent stack per vendor design, gas detection, interlocks, ventilation, hot-area isolation",
         "Purge rate, H₂ (%vol/LEL), workplace O₂, surface temperature, dBA"),
        ("Boiler", "Combustion emissions and Scope 1 greenhouse gas",
         "Air-fuel ratio optimisation, burner tuning, maintenance, stack to technical standard",
         "NOx, CO, particulates, SO₂ as fuel requires; gas consumption and CO₂ inventory"),
        ("Cooling tower and blowdown", "Higher TDS, temperature, cooling chemicals, blowdown flow",
         "Cycles-of-concentration control, stream segregation, characterisation and treatment before discharge",
         "pH, TSS, TDS, temperature, residual chlorine (if used), flow"),
        ("Waste storage and handling", "Spills, leaks, soil/water contamination, mixing of incompatible wastes",
         "Impermeable floors, secondary containment, labelling and segregation, tank inspection, spill kits, manifests",
         "Leak inspection, tank/bund condition, waste volume and manifests, incident log"),
        ("Estate WWTP handover point", "Pollutant load to the estate WWTP and receiving water",
         "Pre-treatment to estate operator requirements; separate acid, alkali, oil and blowdown streams",
         "pH, COD, BOD (if required), TSS, oil & grease, flow and temperature"),
        ("Plant operation and workforce", "Employment, noise, chemical exposure, community complaints",
         "Local recruitment priority, OHS training, PPE, exposure monitoring, grievance mechanism",
         "Local workforce count, OHS training hours, exposure/dBA results, complaint log"),
        ("Electricity use (Scope 2)", "Indirect GHG emissions from purchased electricity",
         "Efficient motors/drives, furnace optimisation, specific-energy tracking, low-carbon power evaluation",
         "kWh/t product, MWh/year, t CO₂e/year (East Java–Jamali grid factor)"),
    ]
    assert len(mitigation_en) == len(d["mitigation_and_monitoring"])
    environment["mitigation"] = [
        {"activity": a, "impact": b, "mitigation": c, "monitoring": e, "cls": "design_proposal",
         "src": f"ENG · ENVIRONMENT ANALYSIS!A{r['source']['row']}" if isinstance(r.get("source"), dict) and "row" in r["source"] else "ENG · ENVIRONMENT ANALYSIS!A63:F75"}
        for (a, b, c, e), r in zip(mitigation_en, d["mitigation_and_monitoring"])]
    environment["context"] = [
        {"topic": "Industrial estate and port", "context": "JIIPE industrial and port estate, Manyar, Gresik.",
         "design": "Separate waste loading from coil traffic; monitor gate, site boundary and nearest sensitive receptors on the actual route."},
        {"topic": "Regional wind", "context": "BMKG Tanjung Perak, September 2025: winds over East Java waters predominantly from the south-east.",
         "design": "Test HCl at ES-101; pair background and downwind boundary monitoring by wind direction at sampling; use multi-season data for dispersion studies."},
        {"topic": "Rainfall and runoff", "context": "Low-lying Manyar; regional rainfall reached 732.7 mm/month in January 2021 (wet-season indicator).",
         "design": "Keep filter cake in closed containers and scrap on paved areas; separate clean drainage; inspect bins, floors and drains after rain."},
        {"topic": "Manyar River", "context": "Regional sample, 10 Dec 2025: BOD 6.6, COD 60, DO 2.0 mg/L — baseline already affected by regional activity.",
         "design": "Focus control on loading floors, spill containment and site drainage outlets; define downstream point from the estate drainage map."},
        {"topic": "Coast and fish ponds", "context": "Kali Mireng coast and Manyar tambak: five-station study, Apr–May 2021, turbidity 3.37–5.17 NTU.",
         "design": "Where connected, pair upstream–downstream points and record tide state; log water-user complaints during incidents."},
        {"topic": "Chemical liquid handover", "context": "Chemical liquids are stored and handed over to licensed vendors*.",
         "design": "Segregate by compatibility on impermeable, bunded floors; reconcile outgoing mass with receipts, vendor licences and transport documents."},
    ]
    for c in environment["context"]:
        c["cls"] = "regional_context"
        c["src"] = "ENG · ENVIRONMENT ANALYSIS!A41:F46"

    # ------------------------------------------------------------------ economics
    E = lambda sheet, cell, lab=None, unit=None: M(ECO, sheet, cell, lab, unit)
    economics = {
        "scenario_key": d["scenario_basis"]["key"],
        "scenario_label": "Optimistic reference case, workbook revision 14 Dec 2026",
        "price_basis": [
            E("Input_Basis", "C28", "HRC benchmark, FOB China", "USD/t"),
            E("Input_Basis", "C29", "Freight, insurance & port handling (assumed)", "USD/t"),
            E("Input_Basis", "C30", "HRC delivered to plant", "USD/t"),
            E("Input_Basis", "C31", "Regional CRC DC01 CFR Thailand (comparator)", "USD/t"),
            E("Input_Basis", "C32", "QP980 premium (upper-bound assumption)", "USD/t"),
            E("Input_Basis", "C33", "QP980 selling price (model)", "USD/t"),
        ],
        "price_note": "The QP980 price is not a quotation. The HRC comparator (SAE1006) is not chemistry-matched to QP980 feed.",
        "capex": [
            E("Capital_Cost", "C20", "ISBL"), E("Capital_Cost", "C21", "OSBL"),
            E("Capital_Cost", "C22", "Engineering"), E("Capital_Cost", "C23", "Contingency"),
            E("Capital_Cost", "C24", "Fixed capital"), E("Capital_Cost", "C25", "Working capital"),
            E("Capital_Cost", "C26", "Fixed + working capital"),
            E("Input_Basis", "C74", "Q&P technology licence (lump sum, year 2)", "USD million"),
            E("Economic Analysis", "C71", "Total project investment incl. licence"),
        ],
        "capex_note": ("Economic Analysis!C71 adds the USD 5 m licence although its row label reads FC + WC. "
                       "ISBL by step count escalated to 2026; OSBL 0.4×ISBL; engineering and contingency 0.1×(ISBL+OSBL) each; "
                       "working capital 0.15×(ISBL+OSBL)."),
        "isbl_by_line": [E("Capital_Cost", c, lab) for c, lab in
                         [("D30", "CPL"), ("D31", "CTCM"), ("D32", "ECL"), ("D33", "Q&P line"), ("D34", "Finishing")]],
        "specific_capex": E("Capital_Cost", "C27", "Specific fixed capital"),
        "cop": {
            "rows": [
                E("Cost of Production", "N44", "Raw material — HRC"),
                E("Cost of Production", "N69", "Consumables"),
                E("Cost of Production", "N83", "Utilities"),
                {"v": -(idx[(ECO, "Cost of Production", "N32")]["value"] + idx[(ECO, "Cost of Production", "N33")]["value"]),
                 "unit": "USD/t product", "cls": "model_estimate", "label": "By-product credit (scrap + scale)",
                 "src": "ECO · Cost of Production!N32+N33"},
                E("Cost of Production", "N104", "Fixed cost of production (FCOP)"),
                E("Cost of Production", "N118", "Annualised capital charges"),
            ],
            "vcop": E("Cost of Production", "N122", "VCOP"),
            "fcop": E("Cost of Production", "N123", "FCOP"),
            "ccop": E("Cost of Production", "N124", "Cash cost of production (CCOP)"),
            "tcop": E("Cost of Production", "N128", "Total cost of production (TCOP)"),
            "gross_profit": E("Cost of Production", "N126", "Gross profit"),
            "vcop_y": E("Cost of Production", "L122", "VCOP"),
            "fcop_y": E("Cost of Production", "L123", "FCOP"),
            "ccop_y": E("Cost of Production", "L124", "CCOP"),
            "tcop_y": E("Cost of Production", "L128", "TCOP"),
            "acc_y": E("Cost of Production", "L118", "Annualised capital charges"),
            "gp_y": E("Cost of Production", "L126", "Gross profit"),
            "utilities_detail": [E("Cost of Production", c, lab) for c, lab in [
                ("N74", "Electricity (PLN I-4/TT)"), ("N80", "N₂ + H₂ make-up for Q&P"),
                ("N82", "Boiler natural gas"), ("N79", "Raw/make-up water")]],
            "note": ("Costing-template view: CCOP = VCOP + FCOP and includes working-capital interest (memo) per the "
                     "template; TCOP adds annualised capital charges (15% interest, 15-year ACCR). These are NOT the "
                     "project cash-flow OPEX below."),
        },
        "opex": {
            "rows": [E("Economic Analysis", c, lab) for c, lab in [
                ("C14", "Main product revenue"), ("C15", "By-product revenue"), ("C16", "Raw materials"),
                ("C17", "Utilities"), ("C18", "Consumables"), ("C19", "VCOP (net of by-product credit)"),
                ("C20", "Salaries and overheads"), ("C21", "Maintenance"), ("C24", "FCOP")]],
            "cash_opex": {"v": idx[(ECO, "Economic Analysis", "C19")]["value"] + idx[(ECO, "Economic Analysis", "C24")]["value"],
                          "unit": "USD million/year", "cls": "model_estimate", "label": "Project cash OPEX",
                          "src": "ECO · Economic Analysis!C19+C24"},
            "note": ("Project FCFF view at full capacity: interest is excluded (reflected in WACC), licence amortisation "
                     "is non-cash, and by-product credits reduce variable cost."),
        },
        "assumptions": [E("Input_Basis", c, lab) for c, lab in [
            ("C97", "Corporate income tax"), ("C98", "Debt ratio"), ("C99", "Cost of debt"),
            ("C100", "Cost of equity"), ("C101", "Straight-line depreciation period"),
            ("C102", "First production year")]] + [
            V("30% / 70%", "", "scenario_assumption", "ECO · Economic Analysis!J14:M21", "Construction spend, years 1 / 2"),
            V("60% / 90% / 100%", "", "scenario_assumption", "ECO · Economic Analysis!J14:M21", "Utilisation, years 3 / 4 / 5+"),
            V("Recovered in year 20", "", "scenario_assumption", "ECO · Economic Analysis!C55", "Working capital"),
        ],
        "indicators": {
            "npv20": E("Economic Analysis", "C82", "NPV, 20 years @ WACC"),
            "irr20": E("Economic Analysis", "C83", "IRR, 20 years (project)"),
            "wacc": E("Economic Analysis", "C84", "Discount rate (WACC)"),
            "npv10": E("Economic Analysis", "H59", "NPV, 10 years"),
            "npv15": E("Economic Analysis", "H60", "NPV, 15 years"),
            "irr10": E("Economic Analysis", "M59", "IRR, 10 years"),
            "irr15": E("Economic Analysis", "M60", "IRR, 15 years"),
            "roi10": E("Economic Analysis", "C61", "ROI, 10 years"),
            "roi15": E("Economic Analysis", "C62", "ROI, 15 years"),
            "roe": E("Economic Analysis", "C81", "ROE (indicative, constant-debt assumption)"),
            "bep_cap": E("Economic Analysis", "C75", "Cash break-even capacity"),
            "bep_price": E("Economic Analysis", "C76", "Cash break-even price"),
            "bep_price_dep": E("Economic Analysis", "C77", "Break-even price incl. depreciation"),
            "pb_simple": E("Economic Analysis", "C72", "Simple payback (steady-state equivalent)"),
            "pb_cum": E("Economic Analysis", "C73", "Payback, cumulative cash (project year)"),
            "pb_disc": E("Economic Analysis", "C74", "Payback, discounted (project year)"),
            "ebitda_margin": E("Economic Analysis", "C78", "EBITDA margin"),
        },
        "indicator_notes": [
            "NPV and IRR describe the optimistic reference case only. They are not a guarantee of investment feasibility.",
            "Economic Analysis!C59 is captioned years 5–20, but its formula averages years 5–19 (J40:J54). The original result is kept.",
            "Break-even prices are not the same quantity as the total cost of production.",
            "Payback is reported three ways: simple (steady-state equivalent), cumulative cash (project year), discounted (project year). Project year 3 is the first production year.",
        ],
        "cash_flow": [{
            "year": int(r["Project year"]), "capex": r["Cap Ex"], "revenue": r["Revenue"], "ccop": r["CCOP"],
            "gross_profit": r["Gr. Profit"], "depreciation": r["Deprcn"], "taxable": r["Taxbl Inc"],
            "tax": r["Tax Paid"], "cf": r["Cash Flow"], "pv": r["PV of CF"], "npv_cum": r["NPV"],
        } for r in d["cash_flow"]],
        "cash_flow_cum": [c["Kumulatif CF ($MM)"] for c in d["cash_flow_chart"]],
        "cash_flow_src": "ECO · Economic Analysis!B36:L55; NPV calc!B6:F25",
        "discount_curve": [{"rate": r["Discount rate"], "npv": r["NPV 20 th ($MM)"]} for r in d["discount_curve"]],
        "discount_src": "ECO · NPV calc!H6:I17",
        "sensitivity": [],
        "sensitivity_src": "ECO · Sensitivity!B4:J12",
        "sensitivity_note": d["scenario_note"],
    }
    sc_en = {
        "Optimistic base case (QP premium USD260/t)": "Optimistic reference case (QP premium USD 260/t)",
        "Harga QP980 −10 %": "QP980 price −10%",
        "Harga QP980 +10 %": "QP980 price +10%",
        "Harga HRC +10 %": "HRC price +10%",
        "Harga HRC −10 %": "HRC price −10%",
        "Modal tetap +30 %": "Fixed capital +30%",
        "Modal tetap −30 %": "Fixed capital −30%",
        "Harga jual QP980 USD950/t (upside; bukan quotation)": "QP980 at USD 950/t (upside; not a quotation)",
        "Tax holiday KEK (PPh 0 %)": "SEZ tax holiday (income tax 0%)",
    }
    for i, r in enumerate(d["sensitivity"]):
        economics["sensitivity"].append({
            "id": f"s{i}", "name": sc_en[r["Skenario"]], "f_price": r["f harga"], "f_hrc": r["f HRC"],
            "f_fc": r["f FC"], "f_tax": r["f pajak"], "npv": r["NPV 20th ($MM)"], "irr": r["IRR 20th"],
            "payback": r["Payback (th)"], "dnpv": r["Δ NPV vs base"],
            "src": f"ECO · Sensitivity!B{r['source']['row']}:J{r['source']['row']}"})

    # ------------------------------------------------------------------ product
    held_names = {"Yield Strength (YS)", "Elongasi total (A50)", "Retained austenite", "Batas luluh Rp0,2",
                  "Total elongasi A80", "Retained austenite at room temperature"}
    chem_en = {"Karbon (C)": ("Carbon (C)", "Sets martensite fraction and the carbon source for partitioning into austenite"),
               "Mangan (Mn)": ("Manganese (Mn)", "Austenite stabiliser; lowers Ms/Mf; raises hardenability"),
               "Silikon (Si)": ("Silicon (Si)", "Suppresses cementite precipitation during partitioning"),
               "Aluminium (Al)": ("Aluminium (Al)", "Optional alternative/additional carbide suppressor"),
               "Chromium (Cr)": ("Chromium (Cr)", "Raises hardenability and helps stabilise retained austenite"),
               "Fosfor (P) maks.": ("Phosphorus (P), max.", "Residual; limited to avoid grain-boundary segregation"),
               "Sulfur (S) maks.": ("Sulphur (S), max.", "Residual; limited to avoid excess MnS inclusions")}
    dims_en = {"Tebal strip": "Strip thickness", "Lebar strip": "Strip width", "Diameter dalam (ID) coil": "Coil inner diameter (ID)",
               "Diameter luar (OD) coil maksimum": "Coil outer diameter (OD), max.", "Berat coil maksimum": "Coil mass, max."}
    tests_en = {"XRD (Rietveld)": ("XRD (Rietveld)", "Retained-austenite volume fraction and its carbon content"),
                "EBSD / FE-SEM": ("EBSD / FE-SEM", "Phase distribution maps, grain morphology, tempered structure"),
                "Uji tarik ISO 6892-1": ("Tensile test, ISO 6892-1", "Validate TRIP effect and n-value")}

    def en_num(s):
        return s.replace(".", ",").replace(",", "§").replace("§", ".") if False else s

    def fix(s):  # Indonesian decimal comma → point; thousands point → comma
        import re
        s = re.sub(r"(\d)\.(\d{3})", r"\1,\2", s)
        s = re.sub(r"\b0,(\d+)", r"0.\1", s)
        s = re.sub(r"(\d),(\d{1,2})(?!\d)", r"\1.\2", s)
        return s.replace(" - ", "–").replace("(opsional)", "(optional)").replace("ton", "t")

    chem, dims, tests, held = [], [], [], []
    for r in d["product_specification"]:
        p = r["parameter"]
        rs = r.get("source") or {}
        if "table_or_section" in rs:
            ts = str(rs["table_or_section"])
            src = "REP · " + (ts if ts.startswith("§") else "Table " + ts)
        else:
            src = "REP · §" + str(rs.get("section", "7.5–7.6")).split(",")[0]
        if p in held_names:
            held.append(p)
        elif p in chem_en:
            chem.append({"element": chem_en[p][0], "range": fix(r["specification_as_written"]), "unit": "wt%",
                         "role": chem_en[p][1], "cls": "design_target", "src": src})
        elif p in dims_en:
            dims.append({"param": dims_en[p], "value": fix(r["specification_as_written"]), "cls": "design_target", "src": src})
        elif p in tests_en:
            tests.append({"method": tests_en[p][0], "purpose": tests_en[p][1], "cls": "planned_test_method", "src": src})
    product = {
        "uts": {"v": "≥ 980", "unit": "MPa", "cls": "design_target", "src": "REP · Table 2.3; §7.6 (Rm)",
                "label": "Ultimate tensile strength (Rm), minimum"},
        "chemistry": chem, "dimensions": dims, "tests": tests,
        "held": [
            {"param": "Yield strength", "status": "Held — two report values disagree (YS vs Rp0.2 definitions)"},
            {"param": "Total elongation", "status": "Held — gauge length differs between report sections (A50 vs A80)"},
            {"param": "Retained austenite fraction", "status": "Held — two target ranges in the report"},
            {"param": "Exact phase fractions and line quench rate", "status": "Held — inconsistent with 835 °C setpoint; coupon simulation only"},
        ],
        "held_count_check": len(held),
        "microstructure": ("Tempered martensite carries strength. Carbon-enriched, metastable retained austenite can "
                           "transform during deformation (TRIP effect) and supports formability. Phase proportions are under review."),
        "applications": ["A/B-pillar reinforcement", "Side-impact door beams", "Bumper reinforcement",
                         "EV battery enclosure structures"],
        "application_basis": "Candidate applications (REP §2.1, §2.5). Component-level qualification is not yet available.",
        "comparison": d["product_comparison"]["copy"],
        "standards": "Design references named in the report: VDA 239-100, SAE J2340, JIS G 3141, ASTM A1008/A1008M, EN 10130/10131, SNI 07-3567 (REP §2.4). Conformity has not been tested.",
    }

    # ------------------------------------------------------------------ source reconciliation notes
    conflicts_en = [
        ("HRC mass and annual output",
         "Report §4 block table: 24.5 t/coil; §5.1.2: 23,527.5 kg; ENG Rill Mass Balance!B3: 24,500 kg; Report Table 6.16: 400,240 t/year.",
         "Use 23,526 kg/coil, 0.46 h/coil and 400,000 t/year from the linked MB_* sheets (ENG Data Asumsi!B3, L5; EB_REKAP!B25)."),
        ("Rolling configuration",
         "Report Ch. 4 block table: 5-stand mill, HRC 2.70 mm. Ch. 3 and the PFD show three stands.",
         "Three stands, 2.00 mm entry basis (ENG Data Asumsi!J16:J19). Roll-stack type awaits equipment specification."),
        ("Finishing stream numbering",
         "PFD block 4: S115 fresh oil, S117/S119 drains, S118 oiled strip, S120 product coil. ENVIRONMENT ANALYSIS!A24 also uses S117.",
         "Register follows ENG MB_Finishing!A133:H136 (S113 supply, S114 excess oil, S115 oiled strip, S116 coil). Printed aliases and routes are kept."),
        ("Product properties",
         "Report Table 2.3: YS ≥550 MPa, A50 ≥14%, RA ≈8–12 vol%. Report §7.5–7.6: Rp0.2 ≥600 MPa, A80 ≥14%, RA 10–15 vol%.",
         "Show UTS ≥980 MPa as the shared target. Hold yield strength, gauge length and RA until one datasheet is approved; state the test method."),
        ("Phase fractions and quench rate",
         "Report §7.4.1 estimates Ac3 ≈ 826 °C; the α/γ target at soaking is not consistent with 835 °C. §7.3.1: ≈820 °C/s initial rate in a coupon simulation.",
         "Keep 835 °C as the EB_BASIS!B50 setpoint. Hold exact phase fractions and line quench rate."),
        ("Steam and energy",
         "Report Table 6.16: 1,734.82 kg steam/h; 366.029 kWh/t. Report §8.4: N₂/H₂ make-up 104.5/32.5 Nm³/h.",
         "Use ENG EB_REKAP!B23, B18: 2,801.76 kg/h; 378.538 kWh/t (purchased-steam basis). UTILITY LIST!D35:D36: 3,946.62 / 2,028.93 Nm³/h."),
        ("Waste and combustion",
         "Report Table 9.2: spent acid 59,124.8 t/year; HCl 0.76 t/year; furnace CO₂ 23,854.8 t/year; includes a treated-water reuse scenario.",
         "Use ENG ENVIRONMENT ANALYSIS!F15, F35:F36: 10,058.28; 0.03151; 3,106.59 t/year. The modelled CO₂ source is the boiler; liquid routes follow D48:D50."),
        ("Location and identity",
         "Report §1.4.4 names Cilegon port for export. The cover reads “Desain Produk Industri”; displayed member names need checking against the cover.",
         "Use JIIPE, Manyar, Gresik (REP §1.6; ECO Economic Analysis!C9) and the course name in the brief. Credits to be confirmed by the team."),
    ]
    assert len(conflicts_en) == len(d["editorial_conflicts"])
    reconciliation = [{"topic": a, "evidence": b, "decision": c} for a, b, c in conflicts_en]

    data = {
        "meta": meta, "kpi": kpi, "mass": mass, "thickness": thickness, "energy": energy, "qp": qp,
        "utilities": utilities, "equipment_summary": equipment_summary, "environment": environment,
        "economics": economics, "product": product, "reconciliation": reconciliation,
    }

    # ------------------------------------------------------------------ checks (blueprint p.11)
    ch = d["checks"]
    wf = mass["waterfall"]
    coil = wf[0]["v"] - wf[1]["v"] - wf[2]["v"] - wf[3]["v"] + wf[4]["v"]
    assert abs(coil - 23000) < 1e-3, coil
    assert abs(sum(e["kw"] for e in eb) - energy["total_kw"]["v"]) < 1e-3
    assert abs(sum(x["kg_h"] for x in environment["destinations"]) - ch["liquid destinations"]["reference"]) < 1e-3
    assert abs(economics["sensitivity"][0]["npv"] - economics["indicators"]["npv20"]["v"]) < 1e-6
    assert abs(economics["cash_flow"][-1]["npv_cum"] - economics["indicators"]["npv20"]["v"]) < 1e-6
    assert abs(kpi["capacity"]["v"] - 400000) < 1e-6
    assert len(economics["sensitivity"]) == 9
    assert len(held) == 6, held
    s2v = s2["inputs"][0][3] * s2["inputs"][1][3] * s2["inputs"][2][3] / 1000
    assert abs(s2v - environment["scope2"]["v"]) < 1e-6
    # NPV re-discount check
    w_ = economics["indicators"]["wacc"]["v"]
    npv = sum(c["cf"] / (1 + w_) ** c["year"] for c in economics["cash_flow"])
    assert abs(npv - economics["indicators"]["npv20"]["v"]) < 1e-4, npv

    out_js = ROOT / "data" / "site-data.js"
    out_json = ROOT / "data" / "site-data.json"
    body = json.dumps(data, ensure_ascii=False, indent=1)
    out_json.write_text(body, encoding="utf-8")
    out_js.write_text(
        "/* PT Adyasa Cold Roll Steel — PUBLIC website dataset.\n"
        "   Generated by tools/extract_public_data.py from the internal engineering master "
        f"(version {d['version']}).\n   Do not edit by hand; re-run the extractor. */\n"
        "window.ADYASA_DATA = " + body + ";\n", encoding="utf-8")
    print("OK", out_js, len(body), "bytes; checks passed")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "Adyasa_Engineering_Master.json")
