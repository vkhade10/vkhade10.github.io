// A portable, single-sheet XLSX snapshot with literal text cells and numeric quantities.
function inventoryWorkbook(rows) {
  const encoder = new TextEncoder();
  const xml = value => String(value ?? "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const table = rows.map((row, i) => "<row r=\""+(i+1)+"\">"+row.map((value,j) => {
    const cell = String.fromCharCode(65+j)+(i+1);
    return typeof value === "number" && Number.isFinite(value)
      ? '<c r="'+cell+'"><v>'+value+'</v></c>'
      : '<c r="'+cell+'" t="inlineStr"><is><t xml:space="preserve">'+xml(value)+'</t></is></c>';
  }).join("")+"</row>").join("");
  const base = "http://schemas.openxmlformats.org/";
  const rel = base+"officeDocument/2006/relationships";
  const main = base+"spreadsheetml/2006/main";
  const rels = (type,target) => '<Relationships xmlns="'+base+'package/2006/relationships"><Relationship Id="r1" Type="'+rel+'/'+type+'" Target="'+target+'"/></Relationships>';
  const files = {
    "[Content_Types].xml":'<Types xmlns="'+base+'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>',
    "_rels/.rels":rels("officeDocument","xl/workbook.xml"),
    "xl/workbook.xml":'<workbook xmlns="'+main+'" xmlns:r="'+rel+'"><sheets><sheet name="Inventory" sheetId="1" r:id="r1"/></sheets></workbook>',
    "xl/_rels/workbook.xml.rels":rels("worksheet","worksheets/sheet1.xml"),
    "xl/worksheets/sheet1.xml":'<worksheet xmlns="'+main+'"><cols><col min="1" max="16" width="24" customWidth="1"/></cols><sheetData>'+table+'</sheetData></worksheet>'
  };
  // ZIP stored entries. Header numbers are little-endian.
  const le16 = n => [n&255,(n>>>8)&255];
  const le32 = n => [...le16(n),...le16(n>>>16)];
  const local = [], directory = [];
  let offset=0;
  for(const [name,content] of Object.entries(files)){
    const path=encoder.encode(name), body=encoder.encode(content);
    let crc=0xffffffff;
    for(const b of body){crc^=b;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);}
    const meta=[...le16(20),0,0,0,0,0,0,33,0,...le32(~crc),...le32(body.length),...le32(body.length),...le16(path.length),0,0];
    const header=Uint8Array.from([...le32(0x04034b50),...meta,...path]);
    local.push(header,body);
    directory.push(Uint8Array.from([...le32(0x02014b50),...le16(20),...meta,0,0,0,0,0,0,0,0,0,0,...le32(offset),...path]));
    offset+=header.length+body.length;
  }
  const end=Uint8Array.from([...le32(0x06054b50),0,0,0,0,...le16(directory.length),...le16(directory.length),
    ...le32(directory.reduce((n,b)=>n+b.length,0)),...le32(offset),0,0]);
  return new Blob([...local,...directory,end],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"});
}
