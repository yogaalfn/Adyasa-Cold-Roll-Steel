#!/usr/bin/env python3
"""
Build process-stage content, the equipment register and the virtual-tour manifest.

Usage:
    python3 tools/build_process_data.py path/to/Adyasa_Engineering_Master.json

Writes data/process.js, data/equipment.json (+ .js), data/tour-stops.json (+ .js).
Stream masses are read from the master register (ENG MB_* sheets). Narrative copy is
written in English for the public site and follows Blueprint pp. 2, 6–7 and 12.
"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def main(master_path):
    d = json.loads(Path(master_path).read_text(encoding="utf-8"))
    idx = {(x["source"], x["sheet"], x["cell"]): x for x in d["metrics"]}
    streams = {s["id"]: s for s in d["streams"]}

    def M(sheet, cell, label, unit=None):
        x = idx[("ENG", sheet, cell)]
        return {"label": label, "v": x["value"], "unit": unit if unit is not None else x["unit"],
                "cls": x["class"], "src": f"ENG · {sheet}!{cell}"}

    def S(sid, name):
        s = streams[sid]
        src = s["source"]
        return {"id": sid, "name": name, "kg_coil": s["kg_per_coil"], "kg_h": s["kg_per_hour"],
                "cls": "model_estimate", "src": f"ENG · {src['sheet']}!{src['mass_cell']}"}

    def L(label, v, unit, cls, src):
        return {"label": label, "v": v, "unit": unit, "cls": cls, "src": src}

    eq = {}  # stable id -> record

    def E(sid, tag, name, area, function):
        eq[sid] = {"id": sid, "tag": tag, "name": name, "area": area, "function": function,
                   "model_node": None, "pfd": "PFD p.1 legend"}
        return sid

    stages = [
        {
            "id": "hrc", "code": "HRC", "name": "Coil receiving", "full": "Hot-rolled coil receiving and storage",
            "summary": "Imported hot-rolled coils arrive through the JIIPE port and are stored, then lifted onto the pickling line.",
            "transformation": "No change to the steel. The coil is received, identified and transferred at ambient temperature.",
            "equipment": [E("hrc.warehouse", "ST-101", "HRC warehouse", "hrc", "Stores incoming hot-rolled coils."),
                          E("hrc.crane", "CR-101", "HRC receiving crane", "hrc", "Lifts coils from storage to the line conveyor."),
                          E("hrc.conveyor", "CV-101", "Coil conveyor", "hrc", "Moves the coil to the CPL uncoiler.")],
            "params": [M("Data Asumsi", "B3", "HRC feed coil mass", "kg/coil"),
                       M("Data Asumsi", "J16", "Entry thickness (calculation basis)", "mm"),
                       M("EB_BASIS", "B41", "Steel temperature at CPL inlet", "°C"),
                       M("Data Asumsi", "J13", "Annual HRC requirement", "t/year")],
            "inputs": [S("S01", "HRC coil")], "outputs": [S("S01", "HRC coil to CPL uncoiler U-101")],
            "eng": "mass",
        },
        {
            "id": "cpl", "code": "CPL", "name": "Continuous Pickling Line", "full": "Continuous Pickling Line (CPL)",
            "summary": "Breaks and dissolves the oxide scale left by hot rolling, rinses and dries the strip, then trims the edges to width.",
            "transformation": "Mill scale (modelled as FeO, Fe₃O₄ and Fe₂O₃) is cracked mechanically, then dissolved in hydrochloric acid. Edge trimming removes 434 kg of steel per coil, which is sold as scrap.",
            "equipment": [E("cpl.uncoiler", "U-101", "Uncoiler", "cpl", "Pays off the HRC strip."),
                          E("cpl.scale-breaker", "SB-101", "Scale breaker", "cpl", "Cracks scale by bending; loose scale drops to bin B-101."),
                          E("cpl.pickling-tank", "T-101", "Pickling tank", "cpl", "18% HCl bath at 75 °C dissolves remaining oxide."),
                          E("cpl.acid-heater", "HE-101", "Pickling heat exchanger", "cpl", "Steam-heats circulating acid."),
                          E("cpl.scrubber", "SC-101", "Pickling scrubber", "cpl", "Captures HCl from the hood exhaust before stack ES-101."),
                          E("cpl.rinse", "T-102", "Rinse tank", "cpl", "Rinses acid and iron salts from the strip."),
                          E("cpl.dryer", "D-101", "Strip dryer", "cpl", "Hot-air drying; air heated by HE-102."),
                          E("cpl.side-trimmer", "ST-101", "Side trimmer", "cpl", "Trims edges to width; scrap to bin B-102. Shares tag ST-101 with the warehouse."),
                          E("cpl.recoiler", "R-101", "Recoiler", "cpl", "Recoils pickled strip for the mill."),
                          E("cpl.boiler", "BLR-101", "CPL boiler", "utilities", "Raises low-pressure steam for HE-101 and HE-102.")],
            "params": [M("Data Asumsi", "B9", "HCl solution concentration", "mass fraction"),
                       M("EB_BASIS", "B42", "Pickling bath temperature", "°C"),
                       M("Data Asumsi", "B10", "HCl excess over stoichiometry", "fraction"),
                       M("EB_BASIS", "B43", "Rinse outlet temperature", "°C"),
                       M("EB_BASIS", "B44", "Dryer outlet temperature", "°C"),
                       M("Data Asumsi", "B13", "Crop/trim scrap", "fraction of steel feed")],
            "inputs": [S("S01", "HRC coil"), S("S05", "Fresh 18% HCl solution"), S("S16", "DI rinse water")],
            "outputs": [S("S27", "Pickled, trimmed coil to CTCM"), S("S04", "Dry scale (sold)"), S("S25", "Edge-trim scrap (sold)"),
                        S("S08", "Spent pickling acid"), S("S17", "Spent rinse water")],
            "eng": "CPL",
        },
        {
            "id": "ctcm", "code": "CTCM", "name": "Continuous Tandem Cold Mill", "full": "Continuous Tandem Cold Mill (CTCM)",
            "summary": "Three mill stands reduce the strip from 2.00 mm to 1.20 mm at room temperature, cooled and lubricated by a recirculating oil emulsion.",
            "transformation": "Cold reduction work-hardens the strip into a full-hard condition with elongated grains. Rolling energy is removed as heat by the emulsion and cooling water.",
            "equipment": [E("ctcm.uncoiler", "U-201", "Uncoiler", "ctcm", "Pays off pickled coil."),
                          E("ctcm.entry-bridle", "EB-201", "Entry bridle", "ctcm", "Sets strip entry tension."),
                          E("ctcm.stand-1", "M-201", "Mill stand 1", "ctcm", "2.00 → 1.65 mm."),
                          E("ctcm.stand-2", "M-202", "Mill stand 2", "ctcm", "1.65 → 1.40 mm."),
                          E("ctcm.stand-3", "M-203", "Mill stand 3", "ctcm", "1.40 → 1.20 mm."),
                          E("ctcm.spray-header", "SP-101", "Emulsion spray header", "ctcm", "Distributes emulsion to the three stands."),
                          E("ctcm.emulsion-filter", "LF-101", "Emulsion filter", "ctcm", "Removes iron fines; produces oily filter cake."),
                          E("ctcm.emulsion-cooler", "HE-103", "Emulsion heat exchanger", "ctcm", "Rejects rolling heat to cooling tower CT-101."),
                          E("ctcm.recoiler", "R-201", "Recoiler", "ctcm", "Recoils full-hard strip.")],
            "params": [M("Data Asumsi", "J16", "Entry thickness", "mm"), M("Data Asumsi", "J17", "After stand 1", "mm"),
                       M("Data Asumsi", "J18", "After stand 2", "mm"), M("Data Asumsi", "J19", "After stand 3 (exit)", "mm"),
                       M("EB_BASIS", "B86", "Specific rolling electricity", "kWh/t steel"),
                       M("EB_BASIS", "B87", "Fraction of rolling energy becoming heat", "–"),
                       M("EB_BASIS", "B45", "Strip temperature (inlet/outlet)", "°C"),
                       L("Total thickness reduction", 0.4, "fraction", "derived_design_estimate", "Derived: 1 − J19/J16 (ENG Data Asumsi)")],
            "inputs": [S("S27", "Pickled coil"), S("S31", "Rolling-oil make-up"), S("S30", "Process water for emulsion")],
            "outputs": [S("S52", "Full-hard coil to ECL (carries rolling oil)"), S("S50", "Spent emulsion to vendor")],
            "eng": "CTCM",
        },
        {
            "id": "ecl", "code": "ECL", "name": "Electrolytic Cleaning Line", "full": "Electrolytic Cleaning Line (ECL)",
            "summary": "Alkaline cleaning, brushing and electrolytic cleaning strip the rolling oil and iron fines, followed by rinsing and drying.",
            "transformation": "Surface preparation only: oil and fines are removed so the strip enters heat treatment clean. The coil leaves at 85 °C; the Q&P model assumes 30 °C at entry after inter-line cooling.",
            "equipment": [E("ecl.uncoiler", "U-301", "Uncoiler", "ecl", "Pays off full-hard coil."),
                          E("ecl.alkaline", "AC-301", "Alkaline cleaning tank", "ecl", "Removes about 60% of surface oil."),
                          E("ecl.brush", "BS-301", "Brush scrubber", "ecl", "Mechanical removal of fines; about 20% of oil."),
                          E("ecl.electrolytic", "EC-301", "Electrolytic cleaning tank", "ecl", "DC cell (8 V) releases remaining contaminants; about 20% of oil."),
                          E("ecl.rinse", "RT-301", "Rinse tank", "ecl", "DI-water rinse."),
                          E("ecl.final-rinse", "FR-301", "Final rinse", "ecl", "Final DI-water rinse."),
                          E("ecl.dryer", "D-301", "Strip dryer", "ecl", "Hot-air drying; air heated by HE-105 (ECL)."),
                          E("ecl.air-heater", "HE-105", "Dryer air heater (ECL)", "ecl", "Steam-heated air for D-301. Shares tag HE-105 with the Q&P gas cooler."),
                          E("ecl.recoiler", "R-301", "Recoiler", "ecl", "Recoils clean strip."),
                          E("ecl.boiler", "BLR-102", "ECL boiler", "utilities", "Raises steam for HE-104 and HE-105 (ECL).")],
            "params": [M("EB_BASIS", "B46", "Cleaning bath temperature", "°C"), M("EB_BASIS", "B47", "Rinse outlet temperature", "°C"),
                       M("EB_BASIS", "B48", "Dryer outlet temperature", "°C"), M("EB_BASIS", "B13", "Alkaline solution", "kg/coil"),
                       M("Data Asumsi", "B85", "EC-301 cell voltage", "V DC"),
                       M("Data Asumsi", "B21", "Oil removed in alkaline cleaning", "%")],
            "inputs": [S("S53", "Full-hard oily strip"), S("S54", "Fresh alkaline solution"), S("S65", "DI water to ECL users")],
            "outputs": [S("S83", "Clean coil to Q&P"), S("S61", "Spent alkaline solution"), S("S63", "Oily brush residue"),
                        S("S72", "Spent rinse water"), S("S75", "Spent final-rinse water")],
            "eng": "ECL",
        },
        {
            "id": "qp", "code": "Q&P", "name": "Quenching & Partitioning Line", "full": "Quenching & Partitioning Line (Q&P)",
            "summary": "The strip is heated and soaked at 835 °C, gas-quenched to 230 °C, reheated by induction to 415 °C for partitioning, then cooled to 40 °C.",
            "transformation": "Partial quenching forms martensite while some austenite remains. During partitioning, carbon moves from martensite into the austenite, helping it stay stable at room temperature. Exact phase fractions are held for team reconciliation.",
            "equipment": [E("qp.uncoiler", "U-401", "Uncoiler", "qp", "Pays off clean coil."),
                          E("qp.entry-looper", "EL-401", "Entry looper", "qp", "Buffers strip for continuous furnace operation."),
                          E("qp.austenitize", "F-401", "Austenitizing furnace", "qp", "Electric radiant heating 30 → 835 °C in 95% N₂ / 5% H₂."),
                          E("qp.soak", "F-402", "Soaking section", "qp", "Holds at 835 °C."),
                          E("qp.partial-quench", "Q-401", "Partial quench", "qp", "Recirculated 50/50 N₂/H₂ gas jets quench to 230 °C."),
                          E("qp.gas-cooler", "HE-105", "Quench-gas cooler (Q&P)", "qp", "Cools recirculated gas against cooling towers CT-102/CT-103."),
                          E("qp.induction-reheat", "IH-401", "Induction reheater", "qp", "Reheats 230 → 415 °C."),
                          E("qp.partition", "F-403", "Partitioning furnace", "qp", "Holds at 415 °C for carbon partitioning."),
                          E("qp.final-cool", "Q-402", "Final cooling", "qp", "Gas cooling 415 → 40 °C."),
                          E("qp.exit-looper", "LP-402", "Exit looper", "qp", "Buffers strip before finishing."),
                          E("qp.n2-tank", "TT-118", "Nitrogen tank", "utilities", "N₂ supply for furnace atmospheres."),
                          E("qp.h2-tank", "TT-117", "Hydrogen tank", "utilities", "H₂ supply for furnace atmospheres.")],
            "params": [M("EB_BASIS", "B50", "Austenitization setpoint", "°C"), M("EB_BASIS", "B51", "Partial-quench temperature", "°C"),
                       M("EB_BASIS", "B52", "Reheat / partitioning target", "°C"), M("EB_BASIS", "B53", "Final cooling outlet", "°C"),
                       M("Data Asumsi", "L7", "Hot-zone protective gas", ""), M("Data Asumsi", "L14", "Fast-cooling gas", ""),
                       M("Data Asumsi", "L16", "Atmosphere recycle fraction", "%"),
                       M("EB_BASIS", "B75", "Electric radiant heating efficiency", "–")],
            "inputs": [S("S83", "Clean coil"), S("S86", "Nitrogen to 95/5 mixing tank"), S("S92", "Hydrogen to 50/50 mixing tank")],
            "outputs": [S("S109", "QP980 strip to finishing")],
            "eng": "Q&P",
        },
        {
            "id": "fin", "code": "Finishing", "name": "Finishing", "full": "Finishing line",
            "summary": "Temper passing, tension levelling, inspection and protective oiling prepare the strip for recoiling and dispatch.",
            "transformation": "Flatness and surface finish are set; a thin protective oil film (0.06% of dry strip mass) is applied against corrosion in transit.",
            "equipment": [E("fin.temper-pass", "TPM-501", "Temper pass mill", "fin", "Light skin pass for flatness and surface."),
                          E("fin.leveller", "TL-501", "Tension leveller", "fin", "Corrects shape."),
                          E("fin.inspection", "INS-501", "Final inspection", "fin", "Surface and dimensional inspection."),
                          E("fin.oiler", "OL-501", "Oiler", "fin", "Applies protective oil from TT-115."),
                          E("fin.recoiler", "R-501", "Final recoiler", "fin", "Forms the product coil.")],
            "params": [M("Data Asumsi", "B18", "Protective oil", "fraction of dry strip"),
                       M("Data Asumsi", "B40", "OL-501 transfer efficiency", "fraction"),
                       M("EB_BASIS", "B54", "Finishing outlet temperature", "°C"),
                       M("EB_BASIS", "B90", "Finishing electricity", "kWh/t product"),
                       M("Data Asumsi", "J12", "Dry-steel yield (on HRC feed)", "fraction"),
                       M("Data Asumsi", "B62", "Oiled-shipment yield (on HRC feed)", "fraction")],
            "inputs": [S("S109", "QP980 strip"), S("S113", "Protective oil supply")],
            "outputs": [S("S116", "QP980 product coil"), S("S114", "Excess oil to vendor")],
            "eng": "Finishing",
        },
        {
            "id": "qp980", "code": "QP980", "name": "QP980 coil", "full": "QP980 product coil and dispatch",
            "summary": "The finished, oiled QP980 coil is stored and dispatched by road or through the JIIPE port.",
            "transformation": "Product: cold-rolled coil targeting a minimum tensile strength of 980 MPa. Mechanical properties remain design targets until tested.",
            "equipment": [E("dispatch.truck", "TR-106", "Product coil truck", "dispatch", "Dispatches product coils.")],
            "params": [M("Data Asumsi", "B26", "Product coil mass", "kg/coil"),
                       M("Data Asumsi", "B19", "Annual design output", "t/year"),
                       M("Data Asumsi", "L5", "Cycle time per coil", "h/coil"),
                       L("Tensile strength target (Rm)", "≥ 980", "MPa", "design_target", "REP · Table 2.3")],
            "inputs": [S("S116", "Product coil")], "outputs": [S("S116", "To dispatch (TR-106)")],
            "eng": "mass",
        },
    ]

    utilities = [E("util.cooling-tower-ctcm", "CT-101", "Cooling tower (CTCM)", "utilities", "Cooling water for HE-103."),
                 E("util.cooling-tower-qp1", "CT-102", "Cooling tower (Q&P partial quench)", "utilities", "Cooling water for quench-gas cooling."),
                 E("util.cooling-tower-qp2", "CT-103", "Cooling tower (Q&P final cooling)", "utilities", "Cooling water for final-cooling gas."),
                 E("util.compressor", "CA-01A/B", "Air compressor package", "utilities", "Instrument and service air; one operating, one standby.")]

    areas = [
        {"id": "hrc", "name": "Coil receiving & HRC store", "stage": "hrc"},
        {"id": "cpl", "name": "Pickling (CPL)", "stage": "cpl"},
        {"id": "ctcm", "name": "Cold rolling (CTCM)", "stage": "ctcm"},
        {"id": "ecl", "name": "Cleaning (ECL)", "stage": "ecl"},
        {"id": "qp", "name": "Heat treatment (Q&P)", "stage": "qp"},
        {"id": "fin", "name": "Finishing", "stage": "fin"},
        {"id": "dispatch", "name": "Product store & dispatch", "stage": "qp980"},
        {"id": "utilities", "name": "Utilities (boilers, cooling towers, gases, air)", "stage": None},
    ]

    tour = {
        "version": "1.0-2d",
        "status": "2D tour active; 3D model pending (models/plant-overview.glb)",
        "fields": "id, order, area, equipment_id, tag, node_name, camera_position, look_at, caption, stage_link",
        "stops": [],
    }
    stop_defs = [
        ("receiving", "hrc", "hrc.warehouse", "Coils arrive from the port and wait in the HRC store."),
        ("pickling", "cpl", "cpl.pickling-tank", "Scale is cracked, then dissolved in 18% HCl at 75 °C."),
        ("trimming", "cpl", "cpl.side-trimmer", "Edges are trimmed; 434 kg of steel per coil becomes saleable scrap."),
        ("rolling", "ctcm", "ctcm.stand-2", "Three stands roll the strip from 2.00 mm to 1.20 mm."),
        ("cleaning", "ecl", "ecl.electrolytic", "Alkaline, brush and electrolytic cleaning remove oil and fines."),
        ("austenitizing", "qp", "qp.austenitize", "Electric furnaces heat the strip to 835 °C under N₂/H₂."),
        ("partial-quench", "qp", "qp.partial-quench", "Gas jets quench the strip to 230 °C, forming martensite."),
        ("partitioning", "qp", "qp.partition", "Induction reheat to 415 °C lets carbon partition into austenite."),
        ("finishing", "fin", "fin.oiler", "Temper pass, levelling, inspection and protective oiling."),
        ("dispatch", "dispatch", "dispatch.truck", "A 23-tonne QP980 coil leaves for customers."),
    ]
    for i, (sid, area, eid, cap) in enumerate(stop_defs, 1):
        stage = next(a["stage"] for a in areas if a["id"] == area)
        tour["stops"].append({
            "id": f"stop.{sid}", "order": i, "area": area, "equipment_id": eid, "tag": eq[eid]["tag"],
            "node_name": None, "camera_position": None, "look_at": None, "caption": cap,
            "stage_link": f"../pages/process.html#{stage}",
        })

    equipment = {"version": "1.0", "note": ("Stable IDs carry area + function because some printed tags repeat "
                                            "(ST-101 warehouse/trimmer; HE-105 ECL air heater/Q&P gas cooler). "
                                            "model_node is filled when the 3D model is exported."),
                 "areas": areas, "equipment": list(eq.values())}

    out = ROOT / "data"
    (out / "process.js").write_text(
        "/* Process stages for pages/process.html and the 2D tour. Generated by tools/build_process_data.py */\n"
        "window.ADYASA_PROCESS = " + json.dumps(stages, ensure_ascii=False, indent=1) + ";\n", encoding="utf-8")
    for name, obj, var in (("equipment", equipment, "ADYASA_EQUIPMENT"), ("tour-stops", tour, "ADYASA_TOUR")):
        body = json.dumps(obj, ensure_ascii=False, indent=1)
        (out / f"{name}.json").write_text(body, encoding="utf-8")
        (out / f"{name}.js").write_text(f"/* Mirror of {name}.json for offline (file://) use. */\nwindow.{var} = {body};\n", encoding="utf-8")
    print("OK", len(stages), "stages,", len(eq), "equipment,", len(tour["stops"]), "tour stops")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "Adyasa_Engineering_Master.json")
