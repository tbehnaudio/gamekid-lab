/* set_landings.js - STORY (Survivor). WHERE THE BOATS LAND: data only. The host's page (crew.js) reads it.
   THE LANDINGS (Tom, 2026-12-03: "maybe to start, we can have one specific location at each spot the boat arrives at ...
     if there's somewhere inland, the boat can't get there ... they would just walk there"; then "Let's go with it for now"
     for this list). Every place on the set is reached by one landing: a pier where the set has one, otherwise a stretch of
     its beach. A place inland lands at its landing and they walk the trail in (on Cinematic: a few steps, then movie magic,
     they are there). This file is the one place landings are kept; DESIGN.md "Landings" says why each is where it is.
       pier:  which of the set's piers (set_chart.js piers, in order)
       beach: the area whose own shore is the landing (the sandy shore nearest its middle)
       near:  the shore nearest that area's middle
       serves: the places it is the landing for (any place not named goes to the nearest landing) */
(function (root) {
  'use strict';
  const LANDINGS = [
    { id: 'sandbank', name: 'The sandbank', islet: 'sandbank', serves: ['THE SANDBANK'] },   // the journey's islet (challenges.js, ISLETS; Tom, 2026-12-11)
    { id: 'mana-challenge', name: 'Challenge Pier', pier: 1, serves: ['MANA: CHALLENGE BEACH', 'MANA: CHALLENGE PAD A', 'MANA: CHALLENGE PAD C', 'MANA: THE OVAL', 'MANA: CHALLENGE FIELD', 'MANA: CROSS HILL', 'MANA: HELIPAD', 'MANA: CHALLENGE PIER'] },
    { id: 'mana-tribal', name: 'Tribal Council beach', near: 'MANA: TRIBAL COUNCIL', serves: ['MANA: TRIBAL COUNCIL'] },
    { id: 'mana-tribal-east', name: 'Tribal Council East beach', near: 'MANA: TRIBAL COUNCIL EAST', serves: ['MANA: TRIBAL COUNCIL EAST'] },
    { id: 'mana-north', name: 'North Pier', pier: 0, serves: ['MANA: NORTH PIER', 'MANA: NORTH POINT SET'] },
    { id: 'mana-village', name: 'Village cove', beach: 'MANA: THE VILLAGE', serves: ['MANA: THE VILLAGE'] },
    { id: 'mana-northbeach', name: 'North Beach', beach: 'MANA: NORTH BEACH SET', serves: ['MANA: NORTH BEACH SET', 'MANA: THE SANCTUARY', 'MANA: MOUNTAIN VIEW'] },
    { id: 'mana-base', name: 'Base Camp beach', beach: 'MANA: BASE CAMP', serves: ['MANA: BASE CAMP', 'MANA: THE AIRSTRIP', 'MANA: THE CLOSED SIDE'] },
    { id: 'mana-reef', name: 'Butterfly Reef', near: 'MANA: BUTTERFLY REEF', serves: ['MANA: BUTTERFLY REEF'] },
    { id: 'tavua-ne', name: 'Tavua North-East Pier', pier: 2, serves: ['TAVUA: NORTH-EAST CAMP', 'TAVUA: NORTH-EAST PIER', 'TAVUA: THE BUSH'] },
    { id: 'tavua-se', name: 'Tavua South-East Pier', pier: 3, serves: ['TAVUA: SOUTH-EAST CAMP', 'TAVUA: SOUTH-EAST PIER', 'TAVUA: FOREST CLEARING'] },
    { id: 'tavua-s', name: 'Tavua South Camp beach', beach: 'TAVUA: SOUTH CAMP', serves: ['TAVUA: SOUTH CAMP'] },
    { id: 'tavua-village', name: 'Tavua village beach', beach: 'TAVUA: THE VILLAGE', serves: ['TAVUA: THE VILLAGE'] },
    { id: 'monuriki-west', name: 'Monuriki west beach', beach: 'MONURIKI: CAMP', serves: ['MONURIKI: CAMP'] },
    { id: 'monuriki-east', name: 'Monuriki east beach', beach: 'MONURIKI: SAND POINT', serves: ['MONURIKI: SAND POINT'] },
    { id: 'monuriki-landing', name: 'Monuriki Landing', near: 'MONURIKI: LANDING', serves: ['MONURIKI: LANDING', 'MONURIKI: CAMERA CAMP'] },
    { id: 'monu-long', name: 'Monu Long Beach', beach: 'MONU: LONG BEACH', serves: ['MONU: LONG BEACH'] },
    { id: 'monu-sw', name: 'Monu south-west beach', beach: 'MONU: SOUTH-WEST CAMP', serves: ['MONU: SOUTH-WEST CAMP'] },
    { id: 'monu-ne', name: 'Monu north-east beach', beach: 'MONU: NORTH-EAST BEACH', serves: ['MONU: NORTH-EAST BEACH'] },
    { id: 'yanuya', name: 'Exile Beach', beach: 'YANUYA: EXILE BEACH', serves: ['YANUYA: EXILE BEACH'] },
    { id: 'yadua', name: 'Sand Triangle', beach: 'YADUA: SAND TRIANGLE', serves: ['YADUA: SAND TRIANGLE', 'YADUA: THE EDGE'] },
    { id: 'sandbank', name: 'The Sandbank', beach: 'THE SANDBANK', serves: ['THE SANDBANK'] },
    { id: 'ponderosa', name: 'Ponderosa jetty', pier: 4, serves: ['MALOLO: PONDEROSA', 'MALOLO: PONDEROSA JETTY', 'MALOLO: OFF LIMITS'] }   // the jury's resort on Malolo (Tom, 2026-12-03: DESIGN.md, "Where the jury stays")
  ];
  if (typeof module !== 'undefined' && module.exports) module.exports = LANDINGS; else root.SURVIVOR_LANDINGS = LANDINGS;
})(typeof window !== 'undefined' ? window : globalThis);
