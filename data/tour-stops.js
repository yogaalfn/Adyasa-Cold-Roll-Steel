/* Mirror of tour-stops.json for offline (file://) use. */
window.ADYASA_TOUR = {
 "version": "1.0-2d",
 "status": "2D tour active; 3D model pending (models/plant-overview.glb)",
 "fields": "id, order, area, equipment_id, tag, node_name, camera_position, look_at, caption, stage_link",
 "stops": [
  {
   "id": "stop.receiving",
   "order": 1,
   "area": "hrc",
   "equipment_id": "hrc.warehouse",
   "tag": "ST-101",
   "node_name": null,
   "camera_position": null,
   "look_at": null,
   "caption": "Coils arrive from the port and wait in the HRC store.",
   "stage_link": "../pages/process.html#hrc"
  },
  {
   "id": "stop.pickling",
   "order": 2,
   "area": "cpl",
   "equipment_id": "cpl.pickling-tank",
   "tag": "T-101",
   "node_name": null,
   "camera_position": null,
   "look_at": null,
   "caption": "Scale is cracked, then dissolved in 18% HCl at 75 °C.",
   "stage_link": "../pages/process.html#cpl"
  },
  {
   "id": "stop.trimming",
   "order": 3,
   "area": "cpl",
   "equipment_id": "cpl.side-trimmer",
   "tag": "ST-101",
   "node_name": null,
   "camera_position": null,
   "look_at": null,
   "caption": "Edges are trimmed; 434 kg of steel per coil becomes saleable scrap.",
   "stage_link": "../pages/process.html#cpl"
  },
  {
   "id": "stop.rolling",
   "order": 4,
   "area": "ctcm",
   "equipment_id": "ctcm.stand-2",
   "tag": "M-202",
   "node_name": null,
   "camera_position": null,
   "look_at": null,
   "caption": "Three stands roll the strip from 2.00 mm to 1.20 mm.",
   "stage_link": "../pages/process.html#ctcm"
  },
  {
   "id": "stop.cleaning",
   "order": 5,
   "area": "ecl",
   "equipment_id": "ecl.electrolytic",
   "tag": "EC-301",
   "node_name": null,
   "camera_position": null,
   "look_at": null,
   "caption": "Alkaline, brush and electrolytic cleaning remove oil and fines.",
   "stage_link": "../pages/process.html#ecl"
  },
  {
   "id": "stop.austenitizing",
   "order": 6,
   "area": "qp",
   "equipment_id": "qp.austenitize",
   "tag": "F-401",
   "node_name": null,
   "camera_position": null,
   "look_at": null,
   "caption": "Electric furnaces heat the strip to 835 °C under N₂/H₂.",
   "stage_link": "../pages/process.html#qp"
  },
  {
   "id": "stop.partial-quench",
   "order": 7,
   "area": "qp",
   "equipment_id": "qp.partial-quench",
   "tag": "Q-401",
   "node_name": null,
   "camera_position": null,
   "look_at": null,
   "caption": "Gas jets quench the strip to 230 °C, forming martensite.",
   "stage_link": "../pages/process.html#qp"
  },
  {
   "id": "stop.partitioning",
   "order": 8,
   "area": "qp",
   "equipment_id": "qp.partition",
   "tag": "F-403",
   "node_name": null,
   "camera_position": null,
   "look_at": null,
   "caption": "Induction reheat to 415 °C lets carbon partition into austenite.",
   "stage_link": "../pages/process.html#qp"
  },
  {
   "id": "stop.finishing",
   "order": 9,
   "area": "fin",
   "equipment_id": "fin.oiler",
   "tag": "OL-501",
   "node_name": null,
   "camera_position": null,
   "look_at": null,
   "caption": "Temper pass, levelling, inspection and protective oiling.",
   "stage_link": "../pages/process.html#fin"
  },
  {
   "id": "stop.dispatch",
   "order": 10,
   "area": "dispatch",
   "equipment_id": "dispatch.truck",
   "tag": "TR-106",
   "node_name": null,
   "camera_position": null,
   "look_at": null,
   "caption": "A 23-tonne QP980 coil leaves for customers.",
   "stage_link": "../pages/process.html#qp980"
  }
 ]
};
