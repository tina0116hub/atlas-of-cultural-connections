from pathlib import Path
import csv
from openpyxl import Workbook
from openpyxl.styles import Font, Alignment, PatternFill

base = Path('data/processed')
fields = list(next(csv.DictReader((base/'artifacts.csv').open(encoding='utf-8-sig'))).keys())
descriptions = {
 'artifact_id':'Stable ATLAS object ID; source-specific ID is preserved.',
 'name':'Official object name as published by the museum; no translation invented.',
 'name_zh':'Chinese title only if the source publishes one; otherwise blank.',
 'museum_id':'ATLAS organization ID for the current holding museum.',
 'museum':'Official museum name.',
 'accession_number':'Official museum accession number.',
 'culture_raw':'Source-stated culture / geography / period; original label retained.',
 'civilization':'Source/editorial core-region value; not a reconstructed historical route.',
 'country_region':'Source-stated country or region; auxiliary metadata.',
 'date_start':'Start date from the source record.',
 'date_end':'End date from the source record.',
 'object_type':'Source classification.',
 'material':'Left blank where the source does not provide a reliable field.',
 'description':'Official object description/citation.',
 'official_url':'Official museum object page or API record URL.',
 'image_url':'Official image URL; image reuse follows the per-record licence.',
 'image_license':'Per-record image licence identifier.',
 'metadata_license':'Per-record metadata licence identifier.',
 'retrieved_at':'Date the source record was retrieved.',
 'source_channel':'Official API/open-access channel.',
 'source_provider':'Formal source provider.',
 'source_tier':'Source tier from the record.',
}
wb = Workbook()
ws = wb.active
ws.title = 'artifact_fields'
ws.append(['field','description','type','source'])
for f in fields:
    ws.append([f, descriptions.get(f,''), 'string', 'data/processed/artifacts.csv'])
ws.freeze_panes = 'A2'
for cell in ws[1]:
    cell.font = Font(bold=True)
    cell.fill = PatternFill('solid', fgColor='E8E1D2')
ws.column_dimensions['A'].width = 22
ws.column_dimensions['B'].width = 70
ws.column_dimensions['C'].width = 14
ws.column_dimensions['D'].width = 40

ws2 = wb.create_sheet('sources')
for row in csv.DictReader((base/'source_manifest.csv').open(encoding='utf-8-sig')):
    if ws2.max_row == 1 and ws2['A1'].value is None:
        ws2.append(list(row.keys()))
    ws2.append(list(row.values()))
for cell in ws2[1]:
    cell.font = Font(bold=True)
for col in 'ABCDEFGH':
    ws2.column_dimensions[col].width = 32 if col in 'BDEF' else 18

ws3 = wb.create_sheet('scope')
ws3.append(['item','value'])
for row in [
    ('project','ATLAS — 全球博物馆文物关系图谱'),
    ('target','145 fully verified artifacts (strict core-field filter; not padded to 1000)'),
    ('sources','The Met 145 retained; Cleveland 0; AIC 0 (strict core fields)'),
    ('relations','SAME_CIVILIZATION; SAME_MUSEUM; SAME_OBJECT_TYPE'),
    ('function_relation','removed entirely; no reliable source field'),
    ('deployment','none in this restore'),
]:
    ws3.append(list(row))
ws3.column_dimensions['A'].width = 24
ws3.column_dimensions['B'].width = 100

wb.save(base/'data_dictionary.xlsx')
# Root copy for the requested project layout.
wb.save('data_dictionary.xlsx')
print('wrote data_dictionary.xlsx')
