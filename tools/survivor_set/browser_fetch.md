# Reading map data through the browser (how Malolo was fetched, 2026-12-03)

The cloud workspace and the Mac's shell cannot reach map services (their network is fenced), but the built-in browser
on Tom's Mac can. So the browser fetched everything and handed it back as text: a page's script returns a string, and a
string over about 100,000 characters is saved to a file in the cloud workspace, which the tools then read. Long answers
go in parts of 200,000 characters, gzipped and base64'd in the page first.

Run each piece in a browser tab whose page is on the same site as the request (the map pages refuse requests from
other sites), e.g. any page on overpass-api.de.

## 1. OpenStreetMap shapes (overpass-api.de)

    [out:json][timeout:90];
    ( way["natural"="coastline"](-17.80,177.10,-17.70,177.24);
      nwr["tourism"~"hotel|resort"](...); nwr["leisure"="resort"](...); way["man_made"~"pier|breakwater|groyne"](...);
      nwr["natural"~"reef|beach|wood|scrub|grassland|bare_rock|wetland|peak"](...); nwr["landuse"](...);
      nwr["place"~"island|islet|village|hamlet"](...); nwr["aeroway"](...); way["highway"](...); nwr["building"](...);
      nwr["leisure"~"swimming_pool|marina"](...); );
    out geom;

POSTed to /api/interpreter (the server is often busy: retry). The raw answer is in the set archive as
`data/malolo_osm.json`; `osm.py` and `trails.py` hold what the game uses from it.

## 2. The satellite picture (Esri World Imagery)

Tiles at zoom 16 drawn into one canvas, then each row of the picture taken at its own latitude, so the picture runs
evenly in longitude and latitude (the way cover.py reads it), at 3 m a dot. Today's picture of Malolo has cloud over
it, so the picture is from Esri's archive of old pictures (World Imagery Wayback, release 64001, 26 February 2026):

    https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/64001/{z}/{y}/{x}

The list of releases is at https://s3-us-west-2.amazonaws.com/config.maptiles.arcgis.com/waybackconfig.json. The
picture belongs to Esri and its suppliers: it is in the set archive only (`pictures/satellite_esri/malolo.jpg`).

## 3. Heights (Mapzen terrain tiles: SRTM here)

    https://s3.amazonaws.com/elevation-tiles-prod/terrarium/14/{x}/{y}.png      height = R*256 + G + B/256 - 32768

Read straight from the tiles (zoom 14, about 9 m a dot) and sampled on the base map's 12 m grid with bilinear
blending; below sea level is set to 0, as the screenshots of the first six islands gave. As a check, the same reading
of Mana matched the first pass to 0.35 m on average. ASTER and SRTM spot checks (8 points) and the sea floor (GEBCO
2020, ETOPO1, 20 points) came from api.opentopodata.org; they are in `heights.py` and `dem/`.
