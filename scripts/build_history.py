"""Builds public/data/history.json: CO2, global temperature and global mean sea level since 1850.

Inputs (download once, pass the folder as the first argument):
  LLGHG_history_AR6_v9_for_archive.xlsx                 IPCC AR6 WG1 Annex III greenhouse-gas histories (1750, 1850-2019)
  AR6 FGD assessment time series - GMST and GSAT.xlsx   IPCC AR6 WG1 assessed global surface temperature, vs 1850-1900
      both from https://github.com/chrisroadmap/ar6/tree/main/data_input/observations
  annual.csv            NOAA global temperature anomalies, https://github.com/datasets/global-temp
  epa-sea-level.csv     Church & White (CSIRO) tide-gauge reconstruction 1880-2013 + NOAA satellite altimetry,
                        as published by the US EPA, https://github.com/datasets/sea-level-rise
Usage: python build_history.py <input folder> <climate.json> <out history.json>
"""
import csv, glob, json, os, sys
import openpyxl

src, climate_path, out = sys.argv[1], sys.argv[2], sys.argv[3]
climate = json.load(open(climate_path))

# ---- CO2 (ppm): AR6 global mean to 2019, then NOAA Mauna Loa annual means already in climate.json
wb = openpyxl.load_workbook(os.path.join(src, 'LLGHG_history_AR6_v9_for_archive.xlsx'), read_only=True, data_only=True)
co2 = {}
for row in wb['mixing_ratios'].iter_rows(values_only=True):
    if isinstance(row[0], (int, float)) and 1700 < row[0] < 2100 and isinstance(row[1], (int, float)):
        co2[int(row[0])] = round(float(row[1]), 1)
co2_1750 = co2.pop(1750)
last_ar6 = max(co2)
for y, v in climate['co2']['annual'].items():
    if int(y) > last_ar6: co2[int(y)] = round(v, 1)

# ---- Temperature (C vs 1850-1900): AR6 assessed series to 2020, then NOAA shifted onto the same baseline
f = glob.glob(os.path.join(src, 'AR6*GMST*.xlsx'))[0]
wb = openpyxl.load_workbook(f, read_only=True, data_only=True)
temp = {int(r[0]): float(r[1]) for r in wb['Consolidated time series'].iter_rows(values_only=True)
        if isinstance(r[0], (int, float)) and isinstance(r[1], (int, float))}
noaa = {int(r['Year']): float(r['Mean']) for r in csv.DictReader(open(os.path.join(src, 'annual.csv'))) if r['Source'] == 'GCAG'}
last_t = max(temp)
shift = sum(temp[y] - noaa[y] for y in range(last_t - 9, last_t + 1)) / 10
for y in sorted(noaa):
    if y > last_t: temp[y] = noaa[y] + shift
temp = {y: round(v, 2) for y, v in temp.items()}

# ---- Global mean sea level (m vs 1995-2014): Church & White to 2013, NOAA altimetry after
rows = list(csv.DictReader(open(os.path.join(src, 'epa-sea-level.csv'))))
IN = 0.0254
gm = {}
for r in rows:
    y = int(float(r['Year']))
    c, n = r['CSIRO Adjusted Sea Level'], r['NOAA Adjusted Sea Level']
    if c: gm[y] = float(c) * IN
    elif n: gm[y] = float(n) * IN
base = sum(gm[y] for y in range(1995, 2015)) / 20
gmsl = {y: round(v - base, 3) for y, v in gm.items()}

json.dump({
    'start': 1850,
    'co2': {'source': 'IPCC AR6 WG1 Annex III global mean (1850-%d), then NOAA Mauna Loa annual mean' % last_ar6,
            'pre1750': co2_1750, 'years': sorted(co2), 'ppm': [co2[y] for y in sorted(co2)]},
    'temp': {'source': 'IPCC AR6 WG1 assessed global surface temperature (1850-%d), then NOAA shifted to the same baseline' % last_t,
             'baseline': '1850-1900', 'years': sorted(temp), 'c': [temp[y] for y in sorted(temp)]},
    'gmsl': {'source': 'Church & White 2011 tide-gauge reconstruction (1880-2013) and NOAA satellite altimetry, as published by the US EPA',
             'baseline': '1995-2014', 'years': sorted(gmsl), 'm': [gmsl[y] for y in sorted(gmsl)]},
}, open(out, 'w'), separators=(',', ':'))
print('co2', min(co2), max(co2), co2_1750, co2[1850], co2[1900], co2[1950], co2[2000], co2[max(co2)])
print('temp', min(temp), max(temp), temp[1850], temp[1900], temp[1950], temp[2000], temp[2020], temp[max(temp)], 'shift', round(shift, 3))
print('gmsl', min(gmsl), max(gmsl), gmsl[1880], gmsl[1900], gmsl[1950], gmsl[2000], gmsl[2013], gmsl[2014], gmsl[max(gmsl)])
